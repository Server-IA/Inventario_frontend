import { test, expect } from '@playwright/test';
import {
  E2E_BASE_URL,
  goToLoginFromHome,
  fillLoginForm,
  submitLogin,
  fillFieldByName,
  clickPrimaryButton,
} from './helpers/e2e.shared.utils';

const PASSWORD = 'Prueba#2026';
const EMAIL = 'onboarding.simulado@example.com';
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
};

function fakeJwt(claims) {
  const encode = (value) =>
    btoa(JSON.stringify(value)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  const exp = Math.floor(Date.now() / 1000) + 3600;
  return `${encode({ alg: 'HS256' })}.${encode({ exp, ...claims })}.firma-simulada`;
}

const TOKENS = {
  persona: fakeJwt({ estado: 2, onboardingStep: 'PERSONA', tver: 1 }),
  empresa: fakeJwt({ estado: 3, onboardingStep: 'EMPRESA', tver: 2 }),
  final: fakeJwt({ estado: 4, empresaId: 501, rolId: 2, rolName: 'ROLE_ADMINISTRADOR_EMPRESA', tver: 3 }),
};

function appUrl(path) {
  const base = (E2E_BASE_URL || '').replace(/\/+$/, '');
  const root = /\/inventario$/.test(base) ? base : `${base}/inventario`;
  return `${root}/${path.replace(/^\/+/, '')}`;
}

function json(route, body, status = 200) {
  if (route.request().method() === 'OPTIONS') {
    return route.fulfill({ status: 204, headers: CORS_HEADERS });
  }
  return route.fulfill({ status, headers: CORS_HEADERS, contentType: 'application/json', body: JSON.stringify(body) });
}

/**
 * Simula el backend del autorregistro para probar solo el comportamiento del front.
 * Devuelve las peticiones de Persona y Empresa para revisar qué token se envió.
 */
async function mockOnboardingApi(page, { loginEstado }) {
  const calls = { persona: [], empresa: [] };
  const loginByEstado = {
    2: { token: TOKENS.persona, estado: 2, onboardingStep: 'PERSONA', rolesByCompany: [] },
    3: { token: TOKENS.empresa, estado: 3, onboardingStep: 'EMPRESA', rolesByCompany: [] },
  };

  const frontOrigin = new URL(E2E_BASE_URL).origin;
  await page.route(
    (url) => url.origin !== frontOrigin && /\/(api|auth)\//.test(url.pathname),
    (route) => json(route, [])
  );
  await page.route('**/api/v1/items/tipo_identificacion/0', (route) =>
    json(route, [
      { id: 1, nombre: 'Cédula de ciudadanía' },
      { id: 2, nombre: 'NIT' },
    ])
  );
  await page.route('**/auth/v2/login', (route) => json(route, loginByEstado[loginEstado]));
  await page.route('**/api/v1/personas/persona-usuario', (route) => {
    calls.persona.push(route.request().headers().authorization);
    return json(route, {
      token: TOKENS.empresa,
      estado: 3,
      onboardingStep: 'EMPRESA',
      rolesByCompany: [],
      usuarioEstado: 3,
    });
  });
  await page.route('**/api/v1/empresas/empresa-usuario', (route) => {
    calls.empresa.push(route.request().headers().authorization);
    return json(route, {
      token: TOKENS.final,
      estado: 4,
      usuarioEstado: 4,
      empresaId: 501,
      rolId: 2,
      rolesByCompany: [{ empresaId: 501, empresaNombre: 'Finca Simulada', rolId: 2, rolNombre: 'ROLE_ADMINISTRADOR_EMPRESA' }],
      nombrePersona: 'Maria Prueba',
    });
  });

  return calls;
}

/**
 * Elige una opción de un Select de MUI. El input con `name` está oculto, así que
 * se abre el combobox que comparte el id con el campo.
 */
async function selectMuiOption(page, name, optionText) {
  const combobox = page.locator(`[role="combobox"]#${name}`).first();
  await expect(combobox).toBeVisible({ timeout: 10000 });
  await combobox.click();
  await page.getByRole('option', { name: optionText }).first().click();
}

const readStorage = (page, key) => page.evaluate((name) => localStorage.getItem(name), key);

async function loginAs(page, loginEstado) {
  const calls = await mockOnboardingApi(page, { loginEstado });
  await goToLoginFromHome(page);
  await fillLoginForm(page, EMAIL, PASSWORD);
  await submitLogin(page);
  return calls;
}

async function completarPersona(page) {
  const stamp = `${Date.now()}`;
  await fillFieldByName(page, 'nombre', 'Maria');
  await fillFieldByName(page, 'apellido', 'Prueba');
  await fillFieldByName(page, 'email', `persona.${stamp}@example.com`);
  await selectMuiOption(page, 'tipoIdentificacion', /C[eé]dula/i);
  await fillFieldByName(page, 'identificacion', `10${stamp.slice(-8)}`);
  await selectMuiOption(page, 'genero', /Femenino|Masculino/i);
  await fillFieldByName(page, 'fechaNacimiento', '1998-05-20');
  await selectMuiOption(page, 'estrato', /^3$/);
  await fillFieldByName(page, 'direccion', 'Calle 1c #23-60');
  await fillFieldByName(page, 'celular', `3${stamp.slice(-9)}`);
  await clickPrimaryButton(page, /guardar/i);
}

async function completarEmpresa(page) {
  const stamp = `${Date.now()}`;
  await fillFieldByName(page, 'nombre', 'Finca Simulada');
  await fillFieldByName(page, 'contacto', 'Carlos Perez');
  await fillFieldByName(page, 'correo', `empresa.${stamp}@example.com`);
  await fillFieldByName(page, 'celular', `3${stamp.slice(-9)}`);
  await fillFieldByName(page, 'descripcion', 'Empresa creada por la prueba simulada de onboarding');
  await selectMuiOption(page, 'tipoIdentificacionId', /NIT/i);
  await fillFieldByName(page, 'identificacion', '900123456');
  await clickPrimaryButton(page, /Guardar Empresa/i);
}

const personaHeading = (page) => page.getByRole('heading', { name: /Formulario Persona/i });
const empresaHeading = (page) => page.getByRole('heading', { name: /Formulario Empresa/i });

test.describe('Onboarding con backend simulado: rutas y sesión entre pasos', () => {
  test.skip(!E2E_BASE_URL, 'Configura E2E_BASE_URL para pruebas UI de onboarding.');

  test('ONBS-01: estado 2 guarda la sesión, muestra Persona y no deja entrar al dashboard', async ({ page }) => {
    await loginAs(page, 2);

    await expect(page).toHaveURL(/\/onboarding\/persona$/);
    await expect(personaHeading(page)).toBeVisible({ timeout: 20000 });
    expect(await readStorage(page, 'token')).toBe(TOKENS.persona);
    expect(await readStorage(page, 'onboardingStep')).toBe('PERSONA');
    expect(await readStorage(page, 'empresaId')).toBeNull();

    await page.goto(appUrl('dashboard'));
    await expect(page).toHaveURL(/\/onboarding\/persona$/);
    await expect(page.getByText(/^Menú$/)).toHaveCount(0);

    await page.goto(appUrl('onboarding/empresa'));
    await expect(page).toHaveURL(/\/onboarding\/persona$/);

    await page.reload();
    await expect(personaHeading(page)).toBeVisible({ timeout: 20000 });
  });

  test('ONBS-02: al guardar Persona usa el token nuevo y una recarga sigue en Empresa', async ({ page }) => {
    await loginAs(page, 2);
    await expect(personaHeading(page)).toBeVisible({ timeout: 20000 });

    await completarPersona(page);

    await expect(page).toHaveURL(/\/onboarding\/empresa$/, { timeout: 20000 });
    await expect(empresaHeading(page)).toBeVisible();
    expect(await readStorage(page, 'token')).toBe(TOKENS.empresa);
    expect(await readStorage(page, 'onboardingStep')).toBe('EMPRESA');

    await page.reload();
    await expect(page).toHaveURL(/\/onboarding\/empresa$/);
    await expect(empresaHeading(page)).toBeVisible({ timeout: 20000 });

    await page.goto(appUrl('onboarding/persona'));
    await expect(page).toHaveURL(/\/onboarding\/empresa$/);

    await page.goto(appUrl('dashboard'));
    await expect(page).toHaveURL(/\/onboarding\/empresa$/);
  });

  test('ONBS-03: estado 3 va directo a Empresa y al terminar entra al dashboard sin segundo login', async ({ page }) => {
    const calls = await loginAs(page, 3);

    await expect(page).toHaveURL(/\/onboarding\/empresa$/);
    await expect(empresaHeading(page)).toBeVisible({ timeout: 20000 });

    await completarEmpresa(page);

    await expect(page).toHaveURL(/\/dashboard$/, { timeout: 20000 });
    expect(calls.empresa).toEqual([`Bearer ${TOKENS.empresa}`]);
    expect(await readStorage(page, 'token')).toBe(TOKENS.final);
    expect(await readStorage(page, 'onboardingStep')).toBeNull();
    expect(await readStorage(page, 'empresaId')).toBe('501');
    expect(await readStorage(page, 'nombrePersona')).toBe('Maria Prueba');

    await page.goto(appUrl('onboarding/empresa'));
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page).not.toHaveURL(/\/login/);
  });

  test('ONBS-04: flujo completo desde estado 2 hasta el dashboard', async ({ page }) => {
    const calls = await loginAs(page, 2);
    await expect(personaHeading(page)).toBeVisible({ timeout: 20000 });

    await completarPersona(page);
    await expect(empresaHeading(page)).toBeVisible({ timeout: 20000 });
    await completarEmpresa(page);

    await expect(page).toHaveURL(/\/dashboard$/, { timeout: 20000 });
    expect(calls.persona).toEqual([`Bearer ${TOKENS.persona}`]);
    expect(calls.empresa).toEqual([`Bearer ${TOKENS.empresa}`]);
  });
});
