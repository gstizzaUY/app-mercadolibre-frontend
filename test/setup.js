import '@testing-library/jest-dom';
import { vi, beforeEach, afterEach } from 'vitest';

// ─── window.matchMedia (requerido por MUI useMediaQuery) ───────────────────
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// ─── HTMLElement.scrollIntoView (no implementado en jsdom) ─────────────────
window.HTMLElement.prototype.scrollIntoView = vi.fn();

// ─── ResizeObserver (puede ser usado por MUI internamente) ─────────────────
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// ─── localStorage mock ─────────────────────────────────────────────────────
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] ?? null,
    setItem: (key, value) => { store[key] = String(value); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();
Object.defineProperty(window, 'localStorage', { value: localStorageMock, writable: true });

// ─── Limpiar token antes de cada test ──────────────────────────────────────
beforeEach(() => {
  localStorageMock.clear();
  localStorageMock.setItem('token', 'test-jwt-token');
});

afterEach(() => {
  vi.clearAllMocks();
});

// ─── use-sound mock ─────────────────────────────────────────────────────────
vi.mock('use-sound', () => ({
  default: () => [vi.fn(), { stop: vi.fn() }],
}));

// ─── socket.io-client mock ──────────────────────────────────────────────────
vi.mock('socket.io-client', () => {
  const io = () => ({
    on: vi.fn(),
    off: vi.fn(),
    emit: vi.fn(),
    disconnect: vi.fn(),
    connected: false,
  });
  return { default: io, io };
});
