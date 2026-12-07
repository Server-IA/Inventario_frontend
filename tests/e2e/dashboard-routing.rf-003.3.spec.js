/*=============================================================================
 Nombre del archivo : dashboard-routing.rf-003.3.spec.js
 Descripcion        : Cobertura E2E del dashboard con rutas reales.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Agrega pruebas E2E para     |
 |            |         |                      | destino post-login, rutas   |
 |            |         |                      | válidas, recarga y 404.     |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import { test, expect } from '@playwright/test';
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  authenticateByApi,
  expectBaseMenuVisible,
  expectDashboardRouteNotFound,
  fillLoginForm,
  goToLoginFromHome,
  loginByApi,
  openDashboardStart,
  requireEnv,
  resolveDashboardModuleRoute,
  resolveDashboardSectionRoute,
  resolveDashboardStartRoute,
  submitLogin,
} from './helpers/e2e.shared.utils';

function pathRegex(path) {
  return new RegExp(`${String(path).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
}

test.describe('HU-RNF-003.3 - Dashboard con rutas reales', () => {
  test('redirige al primer destino disponible después del login', async ({ page, request }) => {
    requireEnv('E2E_ADMIN_EMAIL', ADMIN_EMAIL);
    requireEnv('E2E_ADMIN_PASSWORD', ADMIN_PASSWORD);

    const loginData = await loginByApi(request, ADMIN_EMAIL, ADMIN_PASSWORD);
    const startRoute = await resolveDashboardStartRoute(request, loginData.token);

    await goToLoginFromHome(page);
    await fillLoginForm(page, ADMIN_EMAIL, ADMIN_PASSWORD);
    await submitLogin(page);

    await expectBaseMenuVisible(page);
    await expect(page).toHaveURL(pathRegex(startRoute.path), { timeout: 20000 });
  });

  test('abre una sección válida por enlace directo', async ({ page, request }) => {
    const loginData = await authenticateByApi(page, request, ADMIN_EMAIL, ADMIN_PASSWORD);
    const sectionRoute = await resolveDashboardSectionRoute(request, loginData.token, 'Inventario');

    expect(sectionRoute, 'No se pudo resolver la sección Inventario desde el menú real.').toBeTruthy();

    await page.goto(sectionRoute.path);

    await expectBaseMenuVisible(page);
    await expect(page).toHaveURL(pathRegex(sectionRoute.path));
    await expect(page.getByText(sectionRoute.section.children[0].text, { exact: true }).first()).toBeVisible({
      timeout: 20000,
    });
  });

  test('abre un módulo válido por enlace directo y conserva la vista al recargar', async ({
    page,
    request,
  }) => {
    const loginData = await authenticateByApi(page, request, ADMIN_EMAIL, ADMIN_PASSWORD);
    const moduleRoute = await resolveDashboardModuleRoute(request, loginData.token, 'Usuario');

    expect(moduleRoute, 'No se pudo resolver la ruta del módulo Usuario desde el menú real.').toBeTruthy();

    await page.goto(moduleRoute.path);

    await expectBaseMenuVisible(page);
    await expect(page).toHaveURL(pathRegex(moduleRoute.path));
    await expect(page.getByRole('heading', { name: /[Uu]suarios/i })).toBeVisible({ timeout: 20000 });

    await page.reload();

    await expectBaseMenuVisible(page);
    await expect(page).toHaveURL(pathRegex(moduleRoute.path));
    await expect(page.getByRole('heading', { name: /[Uu]suarios/i })).toBeVisible({ timeout: 20000 });
  });

  test('muestra no encontrado para una combinación sección/módulo inválida', async ({ page, request }) => {
    await authenticateByApi(page, request, ADMIN_EMAIL, ADMIN_PASSWORD);

    await page.goto('/inventario/Inventario/Usuario');

    await expectBaseMenuVisible(page);
    await expectDashboardRouteNotFound(page);
  });

  test('muestra no encontrado para un enlace directo incompleto a módulo', async ({ page, request }) => {
    await authenticateByApi(page, request, ADMIN_EMAIL, ADMIN_PASSWORD);

    await page.goto('/inventario/Usuario');

    await expectBaseMenuVisible(page);
    await expectDashboardRouteNotFound(page);
  });

  test('muestra no encontrado para una ruta inexistente del dashboard', async ({ page, request }) => {
    await authenticateByApi(page, request, ADMIN_EMAIL, ADMIN_PASSWORD);

    await page.goto('/inventario/ajskdkajwd');

    await expectBaseMenuVisible(page);
    await expectDashboardRouteNotFound(page);
  });

  test('resuelve la entrada autenticada al primer destino válido desde la raíz protegida', async ({
    page,
    request,
  }) => {
    await authenticateByApi(page, request, ADMIN_EMAIL, ADMIN_PASSWORD);

    const startRoute = await openDashboardStart(page, request);

    await expect(page).toHaveURL(pathRegex(startRoute.path));
  });
});
