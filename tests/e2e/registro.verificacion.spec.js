import { test, expect } from '@playwright/test';
import {
  ADMIN_EMAIL,
  AUTOREGISTER_PASSWORD,
  E2E_BASE_URL,
  ONBOARDING_STATE2_EMAIL,
  goToRegisterFromHome,
  fillFieldByName,
} from './helpers/e2e.shared.utils';

const env = globalThis.process?.env ?? {};
const PENDING_EMAIL = env.E2E_REGISTRO_PENDIENTE_EMAIL;
const EMAIL = 'registro.simulado@example.com';
const PASSWORD = 'Prueba#2026';
const TOKEN = 'token-de-prueba-0000';
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Expose-Headers': 'Retry-After',
};

function appUrl(path) {
  const base = (E2E_BASE_URL || '').replace(/\/+$/, '');
  const root = /\/inventario$/.test(base) ? base : `${base}/inventario`;
  return `${root}/${path.replace(/^\/+/, '')}`;
}

/**
 * Intercepta solo llamadas al backend; la ruta /inventario/auth/verify del front queda libre.
 */
async function mockBackend(page, pathPattern, handler) {
  const frontOrigin = new URL(E2E_BASE_URL).origin;
  await page.route(
    (url) => url.origin !== frontOrigin && pathPattern.test(url.pathname),
    (route) => {
      if (route.request().method() === 'OPTIONS') {
        return route.fulfill({ status: 204, headers: CORS_HEADERS });
      }
      return handler(route);
    }
  );
}

function reply(route, body, { status = 200, headers = {} } = {}) {
  return route.fulfill({
    status,
    headers: { ...CORS_HEADERS, ...headers },
    contentType: 'application/json',
    body: JSON.stringify(body),
  });
}

async function submitRegister(page, email = EMAIL, password = PASSWORD) {
  await goToRegisterFromHome(page);
  await fillFieldByName(page, 'email', email);
  await fillFieldByName(page, 'password', password);
  await page.locator('form').getByRole('button', { name: /^Registrarse$/i }).click();
}

const registerOutcome = (page) => page.getByTestId('register-outcome');

async function skipIfRateLimited(page) {
  const outcome = registerOutcome(page);
  await expect(outcome).toBeVisible({ timeout: 15000 });
  const text = await outcome.innerText();
  test.skip(/Intenta de nuevo en/i.test(text), `El back limitó los intentos: ${text}`);
}

const resendOutcome = (page) => page.getByTestId('resend-outcome');

test.describe('Registro con backend simulado: mensaje y acción según el código', () => {
  test.skip(!E2E_BASE_URL, 'Configura E2E_BASE_URL para pruebas UI de registro.');

  test('REG-01: cuenta activa existente ofrece iniciar sesión o recuperar contraseña', async ({ page }) => {
    await mockBackend(page, /\/auth\/register$/, (route) =>
      reply(route, { success: false, code: 'ACCOUNT_EXISTS', message: 'Ya existe una cuenta activa con este correo.' })
    );

    await submitRegister(page);

    await expect(registerOutcome(page)).toContainText(/ya tiene una cuenta/i);
    await expect(registerOutcome(page)).not.toContainText(/te enviamos|reenviamos/i);
    await expect(page.getByRole('button', { name: /Iniciar sesión/i }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /Recuperar contraseña/i })).toBeVisible();
  });

  test('REG-02: el formato anterior (400 con detail) también se muestra como cuenta existente', async ({ page }) => {
    await mockBackend(page, /\/auth\/register$/, (route) =>
      reply(route, { detail: 'The email address is already in use.' }, { status: 400 })
    );

    await submitRegister(page);

    await expect(registerOutcome(page)).toContainText(/ya tiene una cuenta/i);
    await expect(registerOutcome(page)).not.toContainText(/verificaci/i);
  });

  test('REG-03: cuenta pendiente confirma el reenvío y el botón Registrarse muestra la espera', async ({ page }) => {
    await mockBackend(page, /\/auth\/register$/, (route) =>
      reply(route, { success: true, code: 'VERIFICATION_RESSENT', message: 'Se reenvió el enlace.' })
    );

    await submitRegister(page);

    await expect(registerOutcome(page)).toContainText(/te reenviamos el correo/i);
    await expect(page.locator('form').getByRole('button', { name: /Intenta de nuevo en \d/i })).toBeDisabled();
    await expect(page.getByRole('button', { name: /Enviar otro correo|Puedes pedir otro/i })).toHaveCount(0);
  });

  test('REG-04: cuenta verificada con onboarding incompleto manda a iniciar sesión y no ofrece reenvío', async ({ page }) => {
    await mockBackend(page, /\/auth\/register$/, (route) =>
      reply(route, { success: false, code: 'ACCOUNT_VERIFIED_INCOMPLETE', message: 'La cuenta ya está verificada.' })
    );

    await submitRegister(page);

    await expect(registerOutcome(page)).toContainText(/ya está verificada/i);
    await expect(page.getByRole('button', { name: /Iniciar sesión/i }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /Enviar otro correo|Puedes pedir otro/i })).toHaveCount(0);
  });

  test('REG-05: el límite 429 muestra la espera y bloquea el botón de registro', async ({ page }) => {
    await mockBackend(page, /\/auth\/register$/, (route) =>
      reply(
        route,
        { code: 'RATE_LIMIT_EXCEEDED', detail: 'Demasiadas solicitudes.', retryAfterSeconds: 45 },
        { status: 429, headers: { 'Retry-After': '45' } }
      )
    );

    await submitRegister(page);

    await expect(registerOutcome(page)).toContainText(/Intenta de nuevo en \d/i);
    await expect(page.locator('form').getByRole('button', { name: /Intenta de nuevo en \d/i })).toBeDisabled();
  });

  test('REG-06: al terminar la espera el botón Registrarse se habilita para reintentar', async ({ page }) => {
    let calls = 0;
    await mockBackend(page, /\/auth\/register$/, (route) => {
      calls += 1;
      return reply(
        route,
        { code: 'RATE_LIMIT_EXCEEDED', detail: 'Demasiadas solicitudes.', retryAfterSeconds: 2 },
        { status: 429, headers: { 'Retry-After': '2' } }
      );
    });

    await submitRegister(page);

    const submit = page.locator('form').getByRole('button', { name: /^Registrarse$/i });
    await expect(submit).toBeEnabled({ timeout: 5000 });
    await submit.click();
    await expect.poll(() => calls).toBe(2);
  });

  test('REG-07: ante un error de red se puede reintentar desde el mismo botón', async ({ page }) => {
    let calls = 0;
    await mockBackend(page, /\/auth\/register$/, (route) => {
      calls += 1;
      return route.abort('failed');
    });

    await submitRegister(page);

    await expect(registerOutcome(page)).toContainText(/No pudimos conectar/i);
    const submit = page.locator('form').getByRole('button', { name: /^Registrarse$/i });
    await expect(submit).toBeEnabled();
    await submit.click();
    await expect.poll(() => calls).toBe(2);
  });
});

test.describe('Verificación con backend simulado: enlace inválido y reenvío', () => {
  test.skip(!E2E_BASE_URL, 'Configura E2E_BASE_URL para pruebas UI de verificación.');

  test.beforeEach(async ({ page }) => {
    await mockBackend(page, /\/auth\/verify$/, (route) =>
      reply(route, { success: false, code: 'VERIFICATION_INVALID_OR_EXPIRED', message: 'Enlace inválido.' })
    );
  });

  async function openInvalidLink(page) {
    await page.goto(appUrl(`auth/verify?token=${TOKEN}`));
    await expect(page.getByText(/no es válido, ya venció o ya se usó/i)).toBeVisible({ timeout: 20000 });
  }

  async function requestResend(page) {
    await page.getByLabel(/Correo electrónico/i).fill(EMAIL);
    await page.getByRole('button', { name: /Enviar otro correo/i }).click();
  }

  test('VER-01: enlace vencido permite pedir otro correo y luego espera', async ({ page }) => {
    let resendBody = null;
    await mockBackend(page, /\/auth\/resend-verification$/, (route) => {
      resendBody = route.request().postDataJSON();
      return reply(route, { success: true, code: 'VERIFICATION_RESSENT', message: 'Se reenvió el enlace.' });
    });

    await openInvalidLink(page);
    await requestResend(page);

    await expect(resendOutcome(page)).toContainText(/Te enviamos un enlace nuevo/i);
    expect(resendBody?.email).toBe(EMAIL);
    await expect(page.getByRole('button', { name: /Puedes pedir otro en \d/i })).toBeDisabled();
  });

  test('VER-02: el límite 429 al reenviar muestra la espera sin permitir reintentos', async ({ page }) => {
    await mockBackend(page, /\/auth\/resend-verification$/, (route) =>
      reply(
        route,
        { code: 'RATE_LIMIT_EXCEEDED', detail: 'Demasiadas solicitudes.', retryAfterSeconds: 30 },
        { status: 429, headers: { 'Retry-After': '30' } }
      )
    );

    await openInvalidLink(page);
    await requestResend(page);

    await expect(resendOutcome(page)).toContainText(/Intenta de nuevo en \d/i);
    await expect(page.getByRole('button', { name: /Puedes pedir otro en \d/i })).toBeDisabled();
  });

  test('VER-03: sin conexión al reenviar se avisa del error de red', async ({ page }) => {
    await mockBackend(page, /\/auth\/resend-verification$/, (route) => route.abort('failed'));

    await openInvalidLink(page);
    await requestResend(page);

    await expect(resendOutcome(page)).toContainText(/No pudimos conectar con el servidor/i);
    await expect(page.getByRole('button', { name: /Enviar otro correo/i })).toBeEnabled();
  });

  test('VER-04: el token de verificación no aparece en la consola', async ({ page }) => {
    const consoleMessages = [];
    page.on('console', (message) => consoleMessages.push(message.text()));

    await openInvalidLink(page);

    expect(consoleMessages.filter((text) => text.includes(TOKEN))).toEqual([]);
  });
});

test.describe('Registro contra el backend real', () => {
  test.skip(!E2E_BASE_URL, 'Configura E2E_BASE_URL para pruebas UI de registro.');

  test('REG-R1: una cuenta activa existente no recibe el mensaje de correo enviado', async ({ page }) => {
    test.skip(!ADMIN_EMAIL, 'Configura E2E_ADMIN_EMAIL con una cuenta activa.');

    await submitRegister(page, ADMIN_EMAIL, AUTOREGISTER_PASSWORD);
    await skipIfRateLimited(page);

    await expect(registerOutcome(page)).toContainText(/ya tiene una cuenta/i, { timeout: 15000 });
  });

  test('REG-R2: una cuenta en estado 2 indica iniciar sesión para continuar', async ({ page }) => {
    test.skip(!ONBOARDING_STATE2_EMAIL, 'Configura E2E_ONBOARDING_STATE2_EMAIL.');

    await submitRegister(page, ONBOARDING_STATE2_EMAIL, AUTOREGISTER_PASSWORD);
    await skipIfRateLimited(page);

    await expect(registerOutcome(page)).toContainText(/ya está verificada/i, { timeout: 15000 });
  });

  test('REG-R3: una cuenta pendiente recibe el reenvío o el aviso de espera', async ({ page }) => {
    test.skip(!PENDING_EMAIL, 'Configura E2E_REGISTRO_PENDIENTE_EMAIL con una cuenta sin verificar.');

    await submitRegister(page, PENDING_EMAIL, AUTOREGISTER_PASSWORD);

    await expect(registerOutcome(page)).toContainText(/te reenviamos el correo|Intenta de nuevo en/i, {
      timeout: 15000,
    });
  });
});
