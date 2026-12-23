/**
 * Tests: MensajesPostVenta
 *
 * Cubre los flujos principales del panel de mensajes post-venta:
 *  - Renderizado de título
 *  - Estado de carga inicial
 *  - Llamadas a la API en el montaje (ventas + conversaciones)
 *  - Lista de ventas tras la carga
 *  - Detección de estado: último mensaje del comprador → pendiente (chip visible)
 *  - Detección de estado: último mensaje del vendedor → respondida (sin chip "Pendiente")
 *  - Filtros (todas / pendientes / respondidas)
 *  - Búsqueda por nombre del comprador
 *  - Carga de mensajes al seleccionar una venta
 *  - Texto del mensaje visible en el área de chat
 *  - Botón "Enviar Mensaje" deshabilitado sin texto
 *  - Envío de mensaje llama al endpoint correcto
 *  - Refresco de mensajes tras envío exitoso
 *  - Estado vacío cuando ninguna venta tiene conversación activa
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, test, expect, beforeEach } from 'vitest';
import { ThemeProvider, createTheme } from '@mui/material/styles';

import MensajesPostVenta from '../src/paginas/Chat/MensajesPostVenta';
import UsuarioContext from '../src/context/UsuarioProvider';

import {
  mockUsuario,
  makeVenta,
  makeMensajeComprador,
  makeMensajeVendedor,
} from './fixtures/index';

// ─── Mock de clienteAxios ──────────────────────────────────────────────────
vi.mock('../src/config/axios', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));
import clienteAxios from '../src/config/axios';

// ─── Tema MUI neutro para tests ────────────────────────────────────────────
const testTheme = createTheme();

// ─── Helpers ──────────────────────────────────────────────────────────────
function makeContexto(overrides = {}) {
  return {
    usuario: mockUsuario,
    numPostVentaNot: 0,
    setNumPostVentaNot: vi.fn(),
    ...overrides,
  };
}

function setupAxiosDefaults(sales = [], conversations = [], messages = []) {
  clienteAxios.get.mockImplementation((url) => {
    if (url.startsWith('/sales/messages/')) return Promise.resolve({ data: { messages } });
    if (url === '/sales/conversations/list') {
      const pendiente = (v) => conversations.some((c) => c.pack_id === String(v.sale_id) && c.message?.from?.role === 'buyer');
      return Promise.resolve({ data: { results: sales.map((v) => ({ last_message_at: v.date_created, ...v, pack_id: v.sale_id, has_pending: pendiente(v) })) } });
    }
    return Promise.resolve({ data: [] });
  });
}

function renderConContexto(contextValue) {
  return render(
    <ThemeProvider theme={testTheme}>
      <UsuarioContext.Provider value={contextValue}>
        <MensajesPostVenta />
      </UsuarioContext.Provider>
    </ThemeProvider>
  );
}

/** Placeholder del textarea de respuesta */
const MSG_PLACEHOLDER = 'Escribe tu mensaje post-venta aqui...';

// ─── Tests ─────────────────────────────────────────────────────────────────
describe('MensajesPostVenta', () => {

  beforeEach(() => {
    clienteAxios.post.mockResolvedValue({ data: {} });
  });

  // ── 1. Título ─────────────────────────────────────────────────────────────
  test('muestra el título "Mensajes" en la cabecera de la lista', async () => {
    setupAxiosDefaults();
    renderConContexto(makeContexto());
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Mensajes' })).toBeInTheDocument();
    });
  });

  // ── 2. Estado de carga ─────────────────────────────────────────────────────
  test('muestra indicador de carga mientras se obtienen las ventas', () => {
    clienteAxios.get.mockImplementation(() => new Promise(() => {})); // nunca resuelve
    renderConContexto(makeContexto());
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  // ── 3. Llamadas a la API en el montaje ───────────────────────────────────
  test('al montar pide solo las conversaciones, no la lista de ventas', async () => {
    setupAxiosDefaults();
    renderConContexto(makeContexto());
    await waitFor(() => {
      const urls = clienteAxios.get.mock.calls.map(c => c[0]);
      const hasSalesCall = urls.some(url =>
        url.startsWith('/sales/') && !url.includes('conversations') && !url.includes('messages')
      );
      const hasConvCall = urls.includes('/sales/conversations/list');
      expect(hasSalesCall).toBe(false);
      expect(hasConvCall).toBe(true);
    });
  });

  // ── 4. Muestra lista de ventas tras la carga ──────────────────────────────
  test('renderiza las ventas en la lista después de la carga', async () => {
    // message_sent=true → _status='answered' → visible en "todas"
    const venta = makeVenta({ buyer: { id: 77001, nickname: 'COMPRADOR_LISTA', first_name: 'Ana', last_name: 'García' }, message_sent: true });
    setupAxiosDefaults([venta]);
    renderConContexto(makeContexto());

    await waitFor(() => {
      expect(screen.getByText('COMPRADOR_LISTA')).toBeInTheDocument();
    });
  });

  // ── 5. Detección de estado: último mensaje del comprador → pendiente ───────
  test('muestra chip "Pendiente" cuando el último mensaje es del comprador', async () => {
    const venta = makeVenta();
    // conversationData pre-establece estado pending para que aparezca en lista "todas"
    const conv = { pack_id: venta.sale_id?.toString(), message: { from: { role: 'buyer' } } };
    // Mensajes: sólo del comprador → último msg.from.user_id != sellerId
    const mensajes = [makeMensajeComprador(venta.sale_id)];

    setupAxiosDefaults([venta], [conv], mensajes);
    renderConContexto(makeContexto());

    // En desktop la venta se auto-selecciona → fetchMessages corre → messageStatusMap='pending'
    await waitFor(() => {
      expect(screen.getByText('Pendiente')).toBeInTheDocument();
    });
  });

  // ── 6. Detección de estado: último mensaje del vendedor → respondida ───────
  test('no muestra chip "Pendiente" cuando el último mensaje es del vendedor', async () => {
    const venta = makeVenta();
    const conv = { pack_id: venta.sale_id?.toString(), message: { from: { role: 'buyer' } } };
    const mensajes = [
      makeMensajeComprador(venta.sale_id, { date: '2026-05-28T10:00:00.000Z' }),
      makeMensajeVendedor(venta.sale_id, { date: '2026-05-28T11:00:00.000Z' }),
    ];

    setupAxiosDefaults([venta], [conv], mensajes);
    renderConContexto(makeContexto());

    // Esperar que la venta se cargue y los mensajes se procesen
    await waitFor(() => {
      expect(screen.queryByText('Pendiente')).not.toBeInTheDocument();
    });
  });

  // ── 7. Filtro "pendientes" ────────────────────────────────────────────────
  test('filtro "Pendientes" muestra solo ventas con estado pending', async () => {
    const ventaPendiente = makeVenta({ buyer: { id: 1, nickname: 'COMPRADOR_PEND', first_name: 'Juan', last_name: 'A' } });
    const ventaRespondida = makeVenta({ buyer: { id: 2, nickname: 'COMPRADOR_RESP', first_name: 'María', last_name: 'B' } });

    const convPendiente = {
      pack_id: ventaPendiente.sale_id?.toString(),
      message: { from: { role: 'buyer' } },
    };
    const convRespondida = {
      pack_id: ventaRespondida.sale_id?.toString(),
      message: { from: { role: 'seller' } },
    };

    setupAxiosDefaults([ventaPendiente, ventaRespondida], [convPendiente, convRespondida]);
    renderConContexto(makeContexto());

    await waitFor(() => screen.getByText('COMPRADOR_PEND'));

    fireEvent.click(screen.getByText('Pendientes'));

    await waitFor(() => {
      expect(screen.getByText('COMPRADOR_PEND')).toBeInTheDocument();
      expect(screen.queryByText('COMPRADOR_RESP')).not.toBeInTheDocument();
    });
  });

  // ── 8. Búsqueda por nombre del comprador ──────────────────────────────────
  test('la búsqueda filtra ventas por nombre del comprador', async () => {
    const venta1 = makeVenta({ buyer: { id: 1, nickname: 'COMPRADOR_UNO', first_name: 'Carlos', last_name: 'G' } });
    const venta2 = makeVenta({ buyer: { id: 2, nickname: 'COMPRADOR_DOS', first_name: 'Ana', last_name: 'M' } });

    const conv1 = { pack_id: venta1.sale_id?.toString(), message: { from: { role: 'buyer' } } };
    const conv2 = { pack_id: venta2.sale_id?.toString(), message: { from: { role: 'buyer' } } };

    setupAxiosDefaults([venta1, venta2], [conv1, conv2]);
    renderConContexto(makeContexto());

    await waitFor(() => screen.getByText('COMPRADOR_UNO'));

    const searchInput = screen.getByPlaceholderText(/buscar por comprador/i);
    await userEvent.type(searchInput, 'COMPRADOR_UNO');

    await waitFor(() => {
      expect(screen.getByText('COMPRADOR_UNO')).toBeInTheDocument();
      expect(screen.queryByText('COMPRADOR_DOS')).not.toBeInTheDocument();
    });
  });

  // ── 9. Carga de mensajes al seleccionar una venta ─────────────────────────
  test('llama a /sales/messages/:saleId al seleccionar una venta', async () => {
    const venta = makeVenta({ buyer: { id: 77001, nickname: 'COMPRADOR_SELECT', first_name: 'X', last_name: 'Y' }, message_sent: true });
    setupAxiosDefaults([venta], [], []);
    renderConContexto(makeContexto());

    await waitFor(() => screen.getByText('COMPRADOR_SELECT'));

    await waitFor(() => {
      const urls = clienteAxios.get.mock.calls.map(c => c[0]);
      expect(urls.some(url => url === `/sales/messages/${venta.sale_id}`)).toBe(true);
    });
  });

  // ── 10. Texto del mensaje visible en el área de chat ─────────────────────
  test('muestra el texto del mensaje del comprador en el área de chat', async () => {
    const venta = makeVenta();
    const conv = { pack_id: venta.sale_id?.toString(), message: { from: { role: 'buyer' } } };
    const mensajes = [makeMensajeComprador(venta.sale_id, { text: '¿Cuándo llega mi pedido?' })];

    setupAxiosDefaults([venta], [conv], mensajes);
    renderConContexto(makeContexto());

    await waitFor(() => {
      expect(screen.getByText('¿Cuándo llega mi pedido?')).toBeInTheDocument();
    });
  });

  // ── 11. Botón "Enviar Mensaje" deshabilitado sin texto ────────────────────
  test('el botón "Enviar Mensaje" está deshabilitado cuando el textarea está vacío', async () => {
    const venta = makeVenta();
    const conv = { pack_id: venta.sale_id?.toString(), message: { from: { role: 'buyer' } } };

    setupAxiosDefaults([venta], [conv], [makeMensajeComprador(venta.sale_id)]);
    renderConContexto(makeContexto());

    await waitFor(() => screen.getByRole('button', { name: /Enviar Mensaje/i }));

    const botonEnviar = screen.getByRole('button', { name: /Enviar Mensaje/i });
    expect(botonEnviar).toBeDisabled();
  });

  // ── 12. Envío llama al endpoint correcto ──────────────────────────────────
  test('handleSendMessage llama a POST /sales/messages/:saleId con los datos correctos', async () => {
    const venta = makeVenta();
    const conv = { pack_id: venta.sale_id?.toString(), message: { from: { role: 'buyer' } } };

    setupAxiosDefaults([venta], [conv], [makeMensajeComprador(venta.sale_id)]);
    renderConContexto(makeContexto());

    await waitFor(() => screen.getByRole('button', { name: /Enviar Mensaje/i }));

    const textarea = screen.getByPlaceholderText(MSG_PLACEHOLDER);
    await userEvent.type(textarea, 'Tu pedido llega mañana.');

    fireEvent.click(screen.getByRole('button', { name: /Enviar Mensaje/i }));

    await waitFor(() => {
      expect(clienteAxios.post).toHaveBeenCalledWith(
        `/sales/messages/${venta.sale_id}`,
        { text: 'Tu pedido llega mañana.', buyer_id: venta.buyer.id },
        expect.any(Object)
      );
    });
  });

  // ── 13. Tras envío exitoso se recargan los mensajes ───────────────────────
  test('después de enviar, recarga los mensajes de la venta', async () => {
    const venta = makeVenta();
    const conv = { pack_id: venta.sale_id?.toString(), message: { from: { role: 'buyer' } } };
    const mensajes = [makeMensajeComprador(venta.sale_id)];

    setupAxiosDefaults([venta], [conv], mensajes);
    renderConContexto(makeContexto());

    await waitFor(() => screen.getByRole('button', { name: /Enviar Mensaje/i }));

    const textarea = screen.getByPlaceholderText(MSG_PLACEHOLDER);
    await userEvent.type(textarea, 'Mensaje de respuesta.');

    const callsBeforeSend = clienteAxios.get.mock.calls.length;
    fireEvent.click(screen.getByRole('button', { name: /Enviar Mensaje/i }));

    await waitFor(() => {
      expect(clienteAxios.get.mock.calls.length).toBeGreaterThan(callsBeforeSend);
    });
  });

  // ── 14. Estado vacío cuando no hay ventas con conversaciones ──────────────
  test('muestra "Selecciona una Venta" cuando no hay ninguna venta seleccionada', async () => {
    setupAxiosDefaults([], []);
    renderConContexto(makeContexto());

    await waitFor(() => {
      expect(screen.getByText(/Selecciona una Venta/i)).toBeInTheDocument();
    });
  });

});
