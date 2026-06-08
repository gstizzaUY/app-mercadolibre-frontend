/**
 * TESTS: Sistema de planes de suscripción — frontend
 *
 * Cobertura:
 *  1. planUtils — funciones puras (sin render)
 *     - getEffectivePlan: TRIAL→MAX, ACTIVE→plan_name, otro→null
 *     - hasAccess: acceso por nivel de plan para cada combinación
 *     - getUserPlanName: devuelve plan_name o 'TRIAL' por defecto
 *
 *  2. PlanGuard — componente de gating
 *     - TRIAL      → muestra children para STARTER, PLUS, MAX
 *     - STARTER    → muestra children para STARTER; bloquea PLUS y MAX
 *     - PLUS       → muestra children para STARTER, PLUS; bloquea MAX
 *     - MAX        → muestra children para STARTER, PLUS, MAX
 *     - Sin acceso → muestra candado con nombre de plan y botón "Ver planes"
 *     - Sin suscripción activa → bloquea todo
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { MemoryRouter } from 'react-router-dom';

import {
  getEffectivePlan,
  hasAccess,
  getUserPlanName,
} from '../src/utils/planUtils';
import PlanGuard from '../src/components/PlanGuard';
import UsuarioContext from '../src/context/UsuarioProvider';

// ── Mock de react-router-dom useNavigate ────────────────────────────────────
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

// ── Factories ────────────────────────────────────────────────────────────────

const makeUsuario = (status, plan_name = undefined) => ({
  _id: 'u1',
  nombre: 'Test',
  paypal: { suscription: { status, ...(plan_name !== undefined ? { plan_name } : {}) } },
});

const theme = createTheme();

/** Envuelve el componente con los providers mínimos necesarios */
const renderWithProviders = (ui, usuario) =>
  render(
    <MemoryRouter>
      <ThemeProvider theme={theme}>
        <UsuarioContext.Provider value={{ usuario, setUsuario: vi.fn() }}>
          {ui}
        </UsuarioContext.Provider>
      </ThemeProvider>
    </MemoryRouter>
  );

// ─────────────────────────────────────────────────────────────────────────────
// 1. planUtils — funciones puras
// ─────────────────────────────────────────────────────────────────────────────

describe('planUtils — getEffectivePlan', () => {
  it('TRIAL devuelve MAX (acceso completo)', () => {
    expect(getEffectivePlan(makeUsuario('TRIAL'))).toBe('MAX');
  });

  it('ACTIVE + STARTER devuelve STARTER', () => {
    expect(getEffectivePlan(makeUsuario('ACTIVE', 'STARTER'))).toBe('STARTER');
  });

  it('ACTIVE + PLUS devuelve PLUS', () => {
    expect(getEffectivePlan(makeUsuario('ACTIVE', 'PLUS'))).toBe('PLUS');
  });

  it('ACTIVE + MAX devuelve MAX', () => {
    expect(getEffectivePlan(makeUsuario('ACTIVE', 'MAX'))).toBe('MAX');
  });

  it('SUSPENDED devuelve null', () => {
    expect(getEffectivePlan(makeUsuario('SUSPENDED', 'MAX'))).toBeNull();
  });

  it('usuario sin paypal devuelve null', () => {
    expect(getEffectivePlan({})).toBeNull();
  });

  it('null devuelve null', () => {
    expect(getEffectivePlan(null)).toBeNull();
  });
});

describe('planUtils — hasAccess', () => {
  // TRIAL
  it('TRIAL tiene acceso a STARTER', () => {
    expect(hasAccess(makeUsuario('TRIAL'), 'STARTER')).toBe(true);
  });
  it('TRIAL tiene acceso a PLUS', () => {
    expect(hasAccess(makeUsuario('TRIAL'), 'PLUS')).toBe(true);
  });
  it('TRIAL tiene acceso a MAX', () => {
    expect(hasAccess(makeUsuario('TRIAL'), 'MAX')).toBe(true);
  });

  // STARTER
  it('STARTER tiene acceso a STARTER', () => {
    expect(hasAccess(makeUsuario('ACTIVE', 'STARTER'), 'STARTER')).toBe(true);
  });
  it('STARTER NO tiene acceso a PLUS', () => {
    expect(hasAccess(makeUsuario('ACTIVE', 'STARTER'), 'PLUS')).toBe(false);
  });
  it('STARTER NO tiene acceso a MAX', () => {
    expect(hasAccess(makeUsuario('ACTIVE', 'STARTER'), 'MAX')).toBe(false);
  });

  // PLUS
  it('PLUS tiene acceso a STARTER', () => {
    expect(hasAccess(makeUsuario('ACTIVE', 'PLUS'), 'STARTER')).toBe(true);
  });
  it('PLUS tiene acceso a PLUS', () => {
    expect(hasAccess(makeUsuario('ACTIVE', 'PLUS'), 'PLUS')).toBe(true);
  });
  it('PLUS NO tiene acceso a MAX', () => {
    expect(hasAccess(makeUsuario('ACTIVE', 'PLUS'), 'MAX')).toBe(false);
  });

  // MAX
  it('MAX tiene acceso a STARTER', () => {
    expect(hasAccess(makeUsuario('ACTIVE', 'MAX'), 'STARTER')).toBe(true);
  });
  it('MAX tiene acceso a PLUS', () => {
    expect(hasAccess(makeUsuario('ACTIVE', 'MAX'), 'PLUS')).toBe(true);
  });
  it('MAX tiene acceso a MAX', () => {
    expect(hasAccess(makeUsuario('ACTIVE', 'MAX'), 'MAX')).toBe(true);
  });

  // Sin acceso
  it('SUSPENDED no tiene acceso a STARTER', () => {
    expect(hasAccess(makeUsuario('SUSPENDED', 'MAX'), 'STARTER')).toBe(false);
  });
  it('usuario sin suscripción no tiene acceso', () => {
    expect(hasAccess({}, 'STARTER')).toBe(false);
  });
});

describe('planUtils — getUserPlanName', () => {
  it('devuelve STARTER cuando el plan es STARTER', () => {
    expect(getUserPlanName(makeUsuario('ACTIVE', 'STARTER'))).toBe('STARTER');
  });
  it('devuelve PLUS cuando el plan es PLUS', () => {
    expect(getUserPlanName(makeUsuario('ACTIVE', 'PLUS'))).toBe('PLUS');
  });
  it('devuelve MAX cuando el plan es MAX', () => {
    expect(getUserPlanName(makeUsuario('ACTIVE', 'MAX'))).toBe('MAX');
  });
  it('devuelve TRIAL por defecto si no hay plan_name', () => {
    expect(getUserPlanName(makeUsuario('TRIAL'))).toBe('TRIAL');
  });
  it('devuelve TRIAL para usuario vacío', () => {
    expect(getUserPlanName({})).toBe('TRIAL');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. PlanGuard — gating de secciones
// ─────────────────────────────────────────────────────────────────────────────

describe('PlanGuard — usuario TRIAL (acceso completo)', () => {
  const usuario = makeUsuario('TRIAL');

  it('muestra children para sección STARTER', () => {
    renderWithProviders(
      <PlanGuard requiredPlan="STARTER"><span>Contenido Starter</span></PlanGuard>,
      usuario
    );
    expect(screen.getByText('Contenido Starter')).toBeInTheDocument();
    expect(screen.queryByText(/Ver planes/i)).not.toBeInTheDocument();
  });

  it('muestra children para sección PLUS', () => {
    renderWithProviders(
      <PlanGuard requiredPlan="PLUS"><span>Contenido Plus</span></PlanGuard>,
      usuario
    );
    expect(screen.getByText('Contenido Plus')).toBeInTheDocument();
  });

  it('muestra children para sección MAX', () => {
    renderWithProviders(
      <PlanGuard requiredPlan="MAX"><span>Contenido Max</span></PlanGuard>,
      usuario
    );
    expect(screen.getByText('Contenido Max')).toBeInTheDocument();
  });
});

describe('PlanGuard — usuario ACTIVE con plan STARTER', () => {
  const usuario = makeUsuario('ACTIVE', 'STARTER');

  it('muestra children para sección STARTER', () => {
    renderWithProviders(
      <PlanGuard requiredPlan="STARTER"><span>Contenido Starter</span></PlanGuard>,
      usuario
    );
    expect(screen.getByText('Contenido Starter')).toBeInTheDocument();
    expect(screen.queryByText(/Ver planes/i)).not.toBeInTheDocument();
  });

  it('bloquea sección PLUS — muestra lock y nombre de plan', () => {
    renderWithProviders(
      <PlanGuard requiredPlan="PLUS"><span>Contenido Plus</span></PlanGuard>,
      usuario
    );
    expect(screen.queryByText('Contenido Plus')).not.toBeInTheDocument();
    expect(screen.getByText(/Plus/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ver planes/i })).toBeInTheDocument();
  });

  it('bloquea sección MAX — muestra lock y nombre de plan', () => {
    renderWithProviders(
      <PlanGuard requiredPlan="MAX"><span>Contenido Max</span></PlanGuard>,
      usuario
    );
    expect(screen.queryByText('Contenido Max')).not.toBeInTheDocument();
    expect(screen.getByText(/Max/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ver planes/i })).toBeInTheDocument();
  });
});

describe('PlanGuard — usuario ACTIVE con plan PLUS', () => {
  const usuario = makeUsuario('ACTIVE', 'PLUS');

  it('muestra children para sección STARTER', () => {
    renderWithProviders(
      <PlanGuard requiredPlan="STARTER"><span>Contenido Starter</span></PlanGuard>,
      usuario
    );
    expect(screen.getByText('Contenido Starter')).toBeInTheDocument();
  });

  it('muestra children para sección PLUS', () => {
    renderWithProviders(
      <PlanGuard requiredPlan="PLUS"><span>Contenido Plus</span></PlanGuard>,
      usuario
    );
    expect(screen.getByText('Contenido Plus')).toBeInTheDocument();
  });

  it('bloquea sección MAX', () => {
    renderWithProviders(
      <PlanGuard requiredPlan="MAX"><span>Contenido Max</span></PlanGuard>,
      usuario
    );
    expect(screen.queryByText('Contenido Max')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ver planes/i })).toBeInTheDocument();
  });
});

describe('PlanGuard — usuario ACTIVE con plan MAX', () => {
  const usuario = makeUsuario('ACTIVE', 'MAX');

  it('muestra children para sección STARTER', () => {
    renderWithProviders(
      <PlanGuard requiredPlan="STARTER"><span>Contenido Starter</span></PlanGuard>,
      usuario
    );
    expect(screen.getByText('Contenido Starter')).toBeInTheDocument();
  });

  it('muestra children para sección PLUS', () => {
    renderWithProviders(
      <PlanGuard requiredPlan="PLUS"><span>Contenido Plus</span></PlanGuard>,
      usuario
    );
    expect(screen.getByText('Contenido Plus')).toBeInTheDocument();
  });

  it('muestra children para sección MAX', () => {
    renderWithProviders(
      <PlanGuard requiredPlan="MAX"><span>Contenido Max</span></PlanGuard>,
      usuario
    );
    expect(screen.getByText('Contenido Max')).toBeInTheDocument();
  });
});

describe('PlanGuard — usuario sin suscripción activa (SUSPENDED)', () => {
  const usuario = makeUsuario('SUSPENDED', 'MAX');

  it('bloquea sección STARTER', () => {
    renderWithProviders(
      <PlanGuard requiredPlan="STARTER"><span>Contenido Starter</span></PlanGuard>,
      usuario
    );
    expect(screen.queryByText('Contenido Starter')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ver planes/i })).toBeInTheDocument();
  });

  it('bloquea sección PLUS', () => {
    renderWithProviders(
      <PlanGuard requiredPlan="PLUS"><span>Contenido Plus</span></PlanGuard>,
      usuario
    );
    expect(screen.queryByText('Contenido Plus')).not.toBeInTheDocument();
  });

  it('bloquea sección MAX', () => {
    renderWithProviders(
      <PlanGuard requiredPlan="MAX"><span>Contenido Max</span></PlanGuard>,
      usuario
    );
    expect(screen.queryByText('Contenido Max')).not.toBeInTheDocument();
  });
});

describe('PlanGuard — pantalla de bloqueo', () => {
  it('el botón "Ver planes" navega a /app/cuenta', async () => {
    const usuario = makeUsuario('ACTIVE', 'STARTER');
    renderWithProviders(
      <PlanGuard requiredPlan="MAX"><span>Contenido</span></PlanGuard>,
      usuario
    );
    const btn = screen.getByRole('button', { name: /Ver planes/i });
    await userEvent.click(btn);
    expect(mockNavigate).toHaveBeenCalledWith('/app/cuenta');
  });

  it('muestra el nombre correcto del plan requerido (Plus)', () => {
    const usuario = makeUsuario('ACTIVE', 'STARTER');
    renderWithProviders(
      <PlanGuard requiredPlan="PLUS"><span>x</span></PlanGuard>,
      usuario
    );
    expect(screen.getByText('Plus')).toBeInTheDocument();
  });

  it('muestra el nombre correcto del plan requerido (Max)', () => {
    const usuario = makeUsuario('ACTIVE', 'PLUS');
    renderWithProviders(
      <PlanGuard requiredPlan="MAX"><span>x</span></PlanGuard>,
      usuario
    );
    expect(screen.getByText('Max')).toBeInTheDocument();
  });
});
