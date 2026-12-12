import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DashboardHomePage from '@/routes/DashboardHomePage.jsx';
import DashboardNotFoundPage from '@/routes/DashboardNotFoundPage.jsx';

vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal()),
  useOutletContext: () => ({ menuItems: [{ id: 'Inventario', children: [] }] }),
}));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key, options) => options?.defaultValue || key }),
}));

describe('dashboard without available menu destinations', () => {
  it('shows a message instead of an empty dashboard', () => {
    render(<MemoryRouter><DashboardHomePage /></MemoryRouter>);
    expect(screen.getByText(/no hay módulos disponibles/i)).toBeInTheDocument();
  });

  it('shows the invalid route without redirecting an authenticated user to login', () => {
    render(<MemoryRouter><DashboardNotFoundPage /></MemoryRouter>);
    expect(screen.getByText(/ruta no encontrada/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /ruta válida/i })).not.toBeInTheDocument();
  });
});
