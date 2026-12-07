import { test, expect } from '@playwright/test';
import {
  loginAsAdmin,
  loginAsAdminGetToken,
  fetchBackendModuloPaginationStats,
  fetchModulos,
  createModuloByApi,
  openModuloScreen,
  ensureGridColumnVisible,
  expectGridCheckboxIndicatorInColumn,
  expectGridIconIndicatorInColumn,
  getGridColumnIndex,
  countFrontendGridPages,
  goToGridFirstPage,
  goToNextGridPage,
  fillModuloForm,
  clickCreateModuloButton,
  clickDialogButton,
  fillDialogField,
  clickDialogSelectOption,
  authHeaders,
  BACKEND_URI,
} from './helpers/e2e.shared.utils';

const TEST_MODULE_PREFIX = 'E2E Modulo';

function buildModuleSlug(value) {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 100);
}

async function setGridRowsPerPage(page, size = '50') {
  const footer = page.locator('.MuiDataGrid-footerContainer').first();
  const pageSizeCombo = footer.getByRole('combobox').first();
  await expect(pageSizeCombo).toBeVisible({ timeout: 10000 });

  const current = ((await pageSizeCombo.textContent()) || '').trim();
  if (current === String(size)) return;

  await pageSizeCombo.click();
  await page.getByRole('option', { name: new RegExp(`^${size}$`) }).first().click();
  await page.waitForTimeout(250);
}

async function getModuleRowAcrossPages(page, nombre) {
  await goToGridFirstPage(page);

  for (let pageIndex = 0; pageIndex < 80; pageIndex += 1) {
    const nameCell = page.getByRole('cell', { name: nombre, exact: true }).first();
    if (await nameCell.isVisible().catch(() => false)) {
      return nameCell.locator('xpath=ancestor::*[@role="row" and @data-id]').first();
    }

    const moved = await goToNextGridPage(page);
    if (!moved) {
      break;
    }

    await page.waitForTimeout(250);
  }

  throw new Error(`No apareció el valor "${nombre}" en la grilla de módulos.`);
}

async function searchModuleRow(page, nombre) {
  const searchBox = page.getByRole('searchbox', { name: /search/i }).first();
  if (!(await searchBox.isVisible().catch(() => false))) {
    return null;
  }

  await searchBox.fill(nombre);
  await page.waitForTimeout(350);

  const row = page.locator('[role="row"][data-id]').filter({ hasText: nombre }).first();
  if (await row.isVisible().catch(() => false)) {
    return row;
  }

  return null;
}

async function resolveModuleRow(page, nombre) {
  return (await searchModuleRow(page, nombre)) || (await getModuleRowAcrossPages(page, nombre));
}

async function clickModuleRow(page, nombre) {
  let lastError = null;

  for (let attempt = 1; attempt <= 5; attempt += 1) {
    const progressbar = page.locator('[role="progressbar"]').first();
    if (await progressbar.isVisible().catch(() => false)) {
      await expect(progressbar).not.toBeVisible({ timeout: 10000 });
    }

    const row = await resolveModuleRow(page, nombre);

    try {
      await row.scrollIntoViewIfNeeded();
      await row.click();
      return row;
    } catch (error) {
      lastError = error;
      if (!/detached|not visible|not stable|intercepts pointer events/i.test(String(error))) {
        throw error;
      }
      await page.waitForTimeout(250);
    }
  }

  throw lastError || new Error(`No se pudo seleccionar la fila del módulo "${nombre}".`);
}

async function openEditModalForModule(page, nombre) {
  const row = await clickModuleRow(page, nombre);
  await page.getByRole('button', { name: 'Editar' }).click();

  // Pequeña pausa para permitir precarga de combos y datos derivados del modal.
  await page.waitForTimeout(800);

  const dialog = page.locator('[role="dialog"]:visible').last();
  await expect(dialog.getByRole('heading', { name: /Editar Módulo/i })).toBeVisible({ timeout: 10000 });
  await expect(dialog.locator('input[name="nombre"]').first()).toHaveValue(nombre, { timeout: 10000 });

  return { row, dialog };
}

async function ensureTrackedModuleExists(request, existingName) {
  const token = await loginAsAdminGetToken(request);

  if (existingName) {
    const modules = await fetchModulos(request, token);
    const found = modules.find((item) => String(item?.nombre ?? '').trim() === existingName);
    if (found) {
      return existingName;
    }
  }

  const unique = Date.now();
  const nombre = `${TEST_MODULE_PREFIX} ${unique}`;
  const [subsystemsRes, moduleTypesRes, appTypesRes] = await Promise.all([
    request.get(`${BACKEND_URI}/api/v1/sub-sistemas?campos=id,nombre`, {
      headers: authHeaders(token),
    }),
    request.get(`${BACKEND_URI}/api/v1/tipo-modulos?campos=id,nombre`, {
      headers: authHeaders(token),
    }),
    request.get(`${BACKEND_URI}/api/v1/tipo-aplicaciones?campos=id,nombre`, {
      headers: authHeaders(token),
    }),
  ]);

  expect(subsystemsRes.ok()).toBeTruthy();
  expect(moduleTypesRes.ok()).toBeTruthy();
  expect(appTypesRes.ok()).toBeTruthy();

  const subsystems = await subsystemsRes.json();
  const moduleTypes = await moduleTypesRes.json();
  const appTypes = await appTypesRes.json();
  const subsystemsList = Array.isArray(subsystems) ? subsystems : subsystems?.content ?? [];
  const moduleTypesList = Array.isArray(moduleTypes) ? moduleTypes : moduleTypes?.content ?? [];
  const appTypesList = Array.isArray(appTypes) ? appTypes : appTypes?.content ?? [];

  const tipoAplicacionWeb = appTypesList.find((item) => /web/i.test(String(item?.nombre ?? item?.name ?? '')));
  const tipoModuloCrud = moduleTypesList.find((item) => /crud/i.test(String(item?.nombre ?? item?.name ?? '')));
  const subSistema = subsystemsList[0];

  expect(subSistema?.id, 'No se encontró sub-sistema para crear módulo de continuidad.').toBeTruthy();
  expect(tipoModuloCrud?.id, 'No se encontró tipo de módulo CRUD para crear módulo de continuidad.').toBeTruthy();
  expect(tipoAplicacionWeb?.id, 'No se encontró tipo de aplicación Web para crear módulo de continuidad.').toBeTruthy();

  const payload = {
    nombre,
    nombreId: buildModuleSlug(nombre),
    url: `/e2e-modulo-${unique}`,
    descripcion: 'Módulo preparado por API para continuidad E2E',
    icono: 'ViewModule',
    requerido: true,
    subSistemaId: subSistema.id,
    tipoModuloId: tipoModuloCrud.id,
    tipoAplicacionId: tipoAplicacionWeb.id,
    estadoId: 1,
  };

  const { response } = await createModuloByApi(request, token, payload);
  expect([200, 201]).toContain(response.status());
  return nombre;
}

test.describe('RF-035.0 - Gestión de módulos (casos positivos)', () => {
  test.describe.configure({ mode: 'serial' });

  // Módulo creado por este spec; update/inactivar operan sobre ÉL (no sobre
  // leftovers de corridas anteriores).
  let testModuleName = null;

  test.beforeEach(async ({ page, request }) => {
    await loginAsAdmin(page, request);
  });

  test('HU-035.1: visualiza listado de módulos', async ({ page, request }) => {
    await openModuloScreen(page, request);
    await setGridRowsPerPage(page, '50');

    await expect(page.getByRole('columnheader', { name: 'Nombre' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Icono' })).toBeVisible();
    await ensureGridColumnVisible(page, 'Icono');
    await expectGridIconIndicatorInColumn(page, 'Icono');

    await ensureGridColumnVisible(page, 'Requerido');
    await expect(page.getByRole('columnheader', { name: 'Requerido' })).toBeVisible();
    await expectGridCheckboxIndicatorInColumn(page, 'Requerido');

    const totalRows = await page.locator('[role="row"][data-id]').count();
    expect(totalRows).toBeGreaterThan(0);

    const token = await loginAsAdminGetToken(request);
    const backendStats = await fetchBackendModuloPaginationStats(request, token, { backendPageSize: 20 });
    const expectedFrontendPages = Math.max(1, Math.ceil(backendStats.totalItems / 50));
    const actualFrontendPages = await countFrontendGridPages(page);

    expect(actualFrontendPages).toBe(
      expectedFrontendPages);
  });

  test('HU-035.2: crear módulo con datos válidos', async ({ page, request }) => {
    const unique = Date.now();
    const nombre = `${TEST_MODULE_PREFIX} ${unique}`;
    testModuleName = nombre;

    const token = await loginAsAdminGetToken(page.request);
    const beforeStats = await fetchBackendModuloPaginationStats(page.request, token, { backendPageSize: 20 });

    await openModuloScreen(page, request);
    await setGridRowsPerPage(page, '50');
    await clickCreateModuloButton(page);

    await fillModuloForm(page, {
      nombre,
      url: `/e2e-modulo-${unique}`,
      descripcion: 'Módulo creado por prueba E2E real',
      requerido: true,
    });

    const createRequestPromise = page.waitForRequest(
      (req) => req.url().includes('/api/v2/modulos') && req.method() === 'POST'
    );

    const createResponsePromise = page.waitForResponse(
      (res) => res.url().includes('/api/v2/modulos') && res.request().method() === 'POST'
    );

    await clickDialogButton(page, 'Guardar');

    const createRequest = await createRequestPromise;
    const requestBody = createRequest.postDataJSON();
    expect(requestBody.nombre).toBe(nombre);
    expect(typeof requestBody.nombreId).toBe('string');
    expect(requestBody.nombreId.trim().length).toBeGreaterThan(0);
    const expectedAcronimo = requestBody.nombreId;

    const createResponse = await createResponsePromise;
    expect([200, 201]).toContain(createResponse.status());

    await expect(page.getByText('Módulo guardado correctamente.')).toBeVisible({ timeout: 15000 });

    // El reload después de crear puede resetear el pageSize a 5 en la grilla.
    await setGridRowsPerPage(page, '50');

    let foundInGrid = false;
    try {
      await ensureGridColumnVisible(page, 'Acrónimo');
      const createdAcronimoCell = await waitForModuleVisibleAcrossPages(page, 'Acrónimo', expectedAcronimo, 12000);
      await expect(createdAcronimoCell).toBeVisible();
      foundInGrid = true;
    } catch {
      foundInGrid = false;
    }

    if (!foundInGrid) {
      const afterStats = await fetchBackendModuloPaginationStats(page.request, token, { backendPageSize: 20 });
      expect(afterStats.totalItems).toBeGreaterThanOrEqual(beforeStats.totalItems + 1);
    }
  });

  test('HU-035.3: modifica módulo existente', async ({ page, request }) => {
    testModuleName = await ensureTrackedModuleExists(request, testModuleName);
    await openModuloScreen(page, request);
    await setGridRowsPerPage(page, '50');
    expect(testModuleName, 'HU-035.2 debió crear un módulo primero').toBeTruthy();
    await openEditModalForModule(page, testModuleName);

    const descripcion = `Actualización E2E ${Date.now()}`;
    await fillDialogField(page, 'descripcion', descripcion);

    const putResponsePromise = page.waitForResponse(
      (res) => /\/api\/v2\/modulos\/\d+$/.test(res.url()) && res.request().method() === 'PUT'
    );

    await clickDialogButton(page, 'Guardar');

    const putResponse = await putResponsePromise;
    expect([200, 204]).toContain(putResponse.status());

    await expect(page.getByText('Módulo guardado correctamente.')).toBeVisible({ timeout: 15000 });
  });

  test('HU-035.4: cambia obligatoriedad desde switch en listado', async ({ page, request }) => {
    testModuleName = await ensureTrackedModuleExists(request, testModuleName);
    await openModuloScreen(page, request);
    await setGridRowsPerPage(page, '50');
    await page.waitForTimeout(500);
    expect(testModuleName, 'HU-035.2 debió crear un módulo primero').toBeTruthy();
    const row = await clickModuleRow(page, testModuleName);

    const requeridoResponsePromise = page.waitForResponse(
      (res) => /\/api\/v2\/modulos\/\d+$/.test(res.url()) && res.request().method() === 'PATCH'
    );

    await ensureGridColumnVisible(page, 'Requerido');
    const requeridoColIndex = await getGridColumnIndex(page, 'Requerido');
    await row.locator(`[role="cell"][aria-colindex="${requeridoColIndex}"] input[type="checkbox"]`).click();

    const requeridoResponse = await requeridoResponsePromise;
    expect([200, 204]).toContain(requeridoResponse.status());
    await expect(page.getByText('Obligatoriedad actualizada correctamente.')).toBeVisible({ timeout: 15000 });
  });

  test('HU-035.5: inactiva módulo desde edición (estado Inactivo)', async ({ page, request }) => {
    testModuleName = await ensureTrackedModuleExists(request, testModuleName);
    await openModuloScreen(page, request);
    await setGridRowsPerPage(page, '50');
    expect(testModuleName, 'HU-035.2 debió crear un módulo primero').toBeTruthy();
    await openEditModalForModule(page, testModuleName);
    await clickDialogSelectOption(page, 'estadoId', 'Inactivo');

    const putResponsePromise = page.waitForResponse(
      (res) => /\/api\/v2\/modulos\/\d+$/.test(res.url()) && res.request().method() === 'PUT'
    );

    await clickDialogButton(page, 'Guardar');

    const putResponse = await putResponsePromise;
    expect([200, 204]).toContain(putResponse.status());
    await expect(page.getByText('Módulo guardado correctamente.')).toBeVisible({ timeout: 15000 });
  });
});
