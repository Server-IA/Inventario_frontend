import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@playwright/test', () => ({
  expect: (value) => ({
    toBeVisible: async () => {},
    toBeTruthy: () => {
      if (!value) throw new Error('Expected a successful menu response');
    },
  }),
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('E2E public login navigation', () => {
  it('resolves the first nonempty menu section as the start route', async () => {
    const { resolveDashboardStartRoute } = await import('../../tests/e2e/helpers/e2e.shared.utils.js');
    const request = {
      get: vi.fn().mockResolvedValue({
        ok: () => true,
        status: () => 200,
        json: async () => [
          { nombre: 'Inventario', modulos: [] },
          { nombre: 'Ventas', modulos: [{ id: 'pedido', nombre: 'Pedido' }] },
        ],
      }),
    };

    const result = await resolveDashboardStartRoute(request, 'test-token');
    expect(result.path).toBe('/inventario/Ventas');
  });

  it('matches production menu adaptation when Parametrización has no backend modules', async () => {
    const { resolveDashboardStartRoute } = await import('../../tests/e2e/helpers/e2e.shared.utils.js');
    const request = {
      get: vi.fn().mockResolvedValue({
        ok: () => true,
        status: () => 200,
        json: async () => [
          { nombre: 'Parametrización', modulos: [] },
          { nombre: 'Ventas', modulos: [{ id: 'pedido', nombre: 'Pedido' }] },
        ],
      }),
    };
    const result = await resolveDashboardStartRoute(request, 'test-token');
    expect(result.path).toBe('/inventario/Parametrizaci%C3%B3n');
  });

  it.each([
    ['http://localhost:5173', 'http://localhost:5173/inventario/login'],
    ['http://localhost:5173/inventario/', 'http://localhost:5173/inventario/login'],
  ])('opens the login under the app base with E2E_BASE_URL=%s', async (base, expected) => {
    vi.stubEnv('E2E_BASE_URL', base);
    const { goToLoginFromHome } = await import('../../tests/e2e/helpers/e2e.shared.utils.js');
    const page = {
      goto: vi.fn().mockResolvedValue(undefined),
      locator: vi.fn(() => ({ first: () => ({}) })),
    };

    await goToLoginFromHome(page);

    expect(page.goto).toHaveBeenCalledWith(expected, { waitUntil: 'domcontentloaded' });
  });
});
