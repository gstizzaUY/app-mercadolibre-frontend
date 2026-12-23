/**
 * Tests: PreguntasPreVenta
 *
 * Cubre los flujos principales del panel de preguntas pre-venta:
 *  - Renderizado de título
 *  - Estado vacío
 *  - Agrupación de preguntas en conversaciones
 *  - Filtros (todas / pendientes / respondidas)
 *  - Búsqueda
 *  - Pre-llenado de textarea con sugerencia IA (chatGPTEnabled=true)
 *  - Ausencia de chip "Respondida con IA" cuando chatGPTEnabled=false
 *  - Botón "Enviar" deshabilitado sin texto
 *  - Envío de respuesta llama al endpoint correcto
 *  - Refresco de preguntas tras envío exitoso
 *  - Una pregunta nueva en el contexto aparece en la lista
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, test, expect, beforeEach } from 'vitest';
import { ThemeProvider, createTheme } from '@mui/material/styles';

import PreguntasPreVenta from '../src/paginas/Chat/PreguntasPreVenta';
import UsuarioContext from '../src/context/UsuarioProvider';

import {
  mockUsuario,
  mockUsuarioSinIA,
  makePregunta,
  makePreguntaConIA,
  makePreguntaRespondida,
  makeConversacionDobleComprador,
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
    preguntasPorResponder: [],
    setPreguntasPorResponder: vi.fn(),
    preguntasRespondidas: [],
    setPreguntasRespondidas: vi.fn(),
    numNot: 0,
    ...overrides,
  };
}

function renderConContexto(contextValue) {
  return render(
    <ThemeProvider theme={testTheme}>
      <UsuarioContext.Provider value={contextValue}>
        <PreguntasPreVenta />
      </UsuarioContext.Provider>
    </ThemeProvider>
  );
}

/** Obtiene el panel de lista de conversaciones (<ul>) */
const getList = () => screen.getByRole('list');

/** Placeholder del textarea de respuesta (cuando el panel está habilitado) */
const REPLY_PLACEHOLDER = 'Escribe tu respuesta a MercadoLibre aquí...';

// ─── Tests ─────────────────────────────────────────────────────────────────
describe('PreguntasPreVenta', () => {

  beforeEach(() => {
    clienteAxios.get.mockResolvedValue({ data: [] });
    clienteAxios.post.mockResolvedValue({ data: {} });
  });

  // ── 1. Título ─────────────────────────────────────────────────────────────
  test('muestra el título "Preguntas" en la cabecera de la lista', () => {
    renderConContexto(makeContexto());
    expect(screen.getByRole('heading', { name: 'Preguntas' })).toBeInTheDocument();
  });

  // ── 2. Estado vacío ───────────────────────────────────────────────────────
  test('muestra mensaje de estado vacío cuando no hay conversaciones', () => {
    renderConContexto(makeContexto());
    expect(screen.getByText(/No se encontraron conversaciones/i)).toBeInTheDocument();
  });

  // ── 3. Agrupación de preguntas del mismo comprador+ítem ───────────────────
  test('agrupa dos preguntas del mismo comprador+ítem en una sola conversación', async () => {
    const [p1, p2] = makeConversacionDobleComprador();
    renderConContexto(makeContexto({ preguntasPorResponder: [p1, p2] }));

    // En el panel de lista debe haber exactamente 1 ítem de conversación con ese comprador
    await waitFor(() => {
      const list = getList();
      expect(within(list).getAllByText('COMPRADOR_DOS')).toHaveLength(1);
    });
  });

  // ── 4. Dos compradores distintos → dos conversaciones ─────────────────────
  test('muestra conversaciones separadas para compradores distintos', async () => {
    const p1 = makePregunta({ from: { id: 1, nickname: 'COMPRADOR_AAA' } });
    const p2 = makePregunta({
      from: { id: 2, nickname: 'COMPRADOR_BBB' },
      item: { ...p1.item, id: 'MLU99999', title: 'Otro Producto' },
    });
    renderConContexto(makeContexto({ preguntasPorResponder: [p1, p2] }));

    await waitFor(() => {
      const list = getList();
      expect(within(list).getByText('COMPRADOR_AAA')).toBeInTheDocument();
      expect(within(list).getByText('COMPRADOR_BBB')).toBeInTheDocument();
    });
  });

  // ── 5. Filtro "pendientes" ────────────────────────────────────────────────
  test('filtro "Pendientes" oculta conversaciones ya respondidas', async () => {
    const pendiente = makePregunta({ from: { id: 11, nickname: 'COMPRADOR_P' } });
    const respondida = makePreguntaRespondida({ from: { id: 22, nickname: 'COMPRADOR_R' } });
    renderConContexto(makeContexto({
      preguntasPorResponder: [pendiente],
      preguntasRespondidas: [respondida],
    }));

    fireEvent.click(screen.getByText('Pendientes'));

    await waitFor(() => {
      const list = getList();
      expect(within(list).getByText('COMPRADOR_P')).toBeInTheDocument();
      expect(within(list).queryByText('COMPRADOR_R')).not.toBeInTheDocument();
    });
  });

  // ── 6. Filtro "respondidas" ───────────────────────────────────────────────
  test('filtro "Respondidas" oculta conversaciones pendientes', async () => {
    const pendiente = makePregunta({ from: { id: 11, nickname: 'COMPRADOR_P' } });
    const respondida = makePreguntaRespondida({ from: { id: 22, nickname: 'COMPRADOR_R' } });
    renderConContexto(makeContexto({
      preguntasPorResponder: [pendiente],
      preguntasRespondidas: [respondida],
    }));

    fireEvent.click(screen.getByText('Respondidas'));

    await waitFor(() => {
      const list = getList();
      expect(within(list).queryByText('COMPRADOR_P')).not.toBeInTheDocument();
      expect(within(list).getByText('COMPRADOR_R')).toBeInTheDocument();
    });
  });

  // ── 7. Búsqueda por nickname ──────────────────────────────────────────────
  test('la búsqueda filtra conversaciones por nickname del comprador', async () => {
    const p1 = makePregunta({ from: { id: 31, nickname: 'VENDEDOR_LIMA' } });
    const p2 = makePregunta({
      from: { id: 32, nickname: 'COMPRADOR_MADRID' },
      item: { ...p1.item, id: 'MLU55555', title: 'Otro Item' },
    });
    renderConContexto(makeContexto({ preguntasPorResponder: [p1, p2] }));

    const searchInput = screen.getByPlaceholderText(/buscar por comprador/i);
    await userEvent.type(searchInput, 'LIMA');

    await waitFor(() => {
      const list = getList();
      expect(within(list).getByText('VENDEDOR_LIMA')).toBeInTheDocument();
      expect(within(list).queryByText('COMPRADOR_MADRID')).not.toBeInTheDocument();
    });
  });

  // ── 8. Pre-llenado de textarea con sugerencia IA (chatGPTEnabled=true) ────
  test('pre-llena el textarea con la sugerencia IA cuando chatGPTEnabled=true', async () => {
    const preguntaConSugerencia = makePreguntaConIA();
    renderConContexto(makeContexto({
      usuario: mockUsuario, // chatGPTEnabled: true
      preguntasPorResponder: [preguntaConSugerencia],
    }));

    // En desktop el chat se auto-selecciona → el efecto de pre-llenado corre automáticamente
    await waitFor(() => {
      const textarea = screen.getByPlaceholderText(REPLY_PLACEHOLDER);
      expect(textarea.value).toBe('Sí, cuenta con 12 meses de garantía oficial del fabricante.');
    });
  });

  // ── 9. Sin chip "Respondida con IA" cuando chatGPTEnabled=false ───────────
  test('no muestra chip "Respondida con IA" cuando chatGPTEnabled=false', () => {
    const respondida = makePreguntaRespondida({ from: { id: 55, nickname: 'COMP_SIN_IA' } });
    renderConContexto(makeContexto({
      usuario: mockUsuarioSinIA,
      preguntasRespondidas: [respondida],
    }));
    expect(screen.queryByText('Respondida con IA')).not.toBeInTheDocument();
  });

  // ── 10. Chip "Respondida con IA" visible cuando chatGPTEnabled=true ───────
  test('muestra chip "Respondida con IA" en conversación respondida cuando chatGPTEnabled=true', async () => {
    const respondida = makePreguntaRespondida({ from: { id: 66, nickname: 'COMP_CON_IA' } });
    renderConContexto(makeContexto({
      usuario: mockUsuario,
      preguntasRespondidas: [respondida],
    }));

    await waitFor(() => {
      expect(screen.getByText('Respondida con IA')).toBeInTheDocument();
    });
  });

  // ── 11. Botón "Enviar Respuesta" deshabilitado sin texto ──────────────────
  test('el botón "Enviar Respuesta" está deshabilitado cuando el textarea está vacío', async () => {
    // Pregunta sin sugerencia IA → textarea queda vacío tras auto-selección
    const pregunta = makePregunta({ from: { id: 77, nickname: 'COMP_BOTON' } });
    renderConContexto(makeContexto({ preguntasPorResponder: [pregunta] }));

    // Esperar a que aparezca el panel del chat (auto-selección en desktop)
    await waitFor(() =>
      screen.getByRole('button', { name: /Enviar Respuesta/i })
    );

    const textarea = screen.getByPlaceholderText(REPLY_PLACEHOLDER);
    await userEvent.clear(textarea);

    expect(screen.getByRole('button', { name: /Enviar Respuesta/i })).toBeDisabled();
  });

  // ── 12. Envío llama al endpoint correcto ──────────────────────────────────
  test('handleSendResponse llama a POST /enviar-respuesta-manual-ml/envio con los datos correctos', async () => {
    const pregunta = makePregunta({ from: { id: 88, nickname: 'COMP_SEND' } });
    const setPreguntasPorResponder = vi.fn();
    const setPreguntasRespondidas = vi.fn();

    renderConContexto(makeContexto({
      preguntasPorResponder: [pregunta],
      setPreguntasPorResponder,
      setPreguntasRespondidas,
    }));

    await waitFor(() => screen.getByRole('button', { name: /Enviar Respuesta/i }));
    const textarea = screen.getByPlaceholderText(REPLY_PLACEHOLDER);
    await userEvent.clear(textarea);
    await userEvent.type(textarea, 'Mi respuesta manual');

    fireEvent.click(screen.getByRole('button', { name: /Enviar Respuesta/i }));

    await waitFor(() => {
      expect(clienteAxios.post).toHaveBeenCalledWith(
        '/enviar-respuesta-manual-ml/envio',
        expect.objectContaining({
          _id: pregunta._id,
          id: pregunta.id,
          seller_id: pregunta.seller_id,
          respuestaEditada: 'Mi respuesta manual',
          appUser: 'VENDEDOR_TEST',
        })
      );
    });
  });

  // ── 13. Tras envío exitoso se refresca la lista de preguntas ──────────────
  test('después de enviar, mueve la pregunta a respondidas sin volver a pedir las listas', async () => {
    const pregunta = makePregunta({ from: { id: 99, nickname: 'COMP_REFRESH' } });
    const setPreguntasPorResponder = vi.fn();
    const setPreguntasRespondidas = vi.fn();

    const respondida = { ...pregunta, status: 'ANSWERED', answer: { text: 'ok' } };
    clienteAxios.post.mockResolvedValue({ data: respondida });

    renderConContexto(makeContexto({
      preguntasPorResponder: [pregunta],
      setPreguntasPorResponder,
      setPreguntasRespondidas,
    }));

    await waitFor(() => screen.getByRole('button', { name: /Enviar Respuesta/i }));
    const textarea = screen.getByPlaceholderText(REPLY_PLACEHOLDER);
    await userEvent.clear(textarea);
    await userEvent.type(textarea, 'Respuesta de prueba');

    fireEvent.click(screen.getByRole('button', { name: /Enviar Respuesta/i }));

    await waitFor(() => {
      expect(setPreguntasPorResponder).toHaveBeenCalled();
    });
    expect(setPreguntasPorResponder.mock.calls[0][0]([pregunta])).toEqual([]);
    expect(setPreguntasRespondidas.mock.calls[0][0]([])).toEqual([respondida]);
    expect(clienteAxios.get).not.toHaveBeenCalled();
  });

  // ── 14. Una pregunta nueva en el contexto aparece en la lista ─────────────
  test('una nueva pregunta añadida al contexto aparece en la lista', async () => {
    const { rerender } = renderConContexto(makeContexto({ preguntasPorResponder: [] }));

    expect(screen.getByText(/No se encontraron conversaciones/i)).toBeInTheDocument();

    const nuevaPregunta = makePregunta({ from: { id: 200, nickname: 'NUEVO_COMPRADOR' } });
    rerender(
      <ThemeProvider theme={testTheme}>
        <UsuarioContext.Provider value={makeContexto({ preguntasPorResponder: [nuevaPregunta] })}>
          <PreguntasPreVenta />
        </UsuarioContext.Provider>
      </ThemeProvider>
    );

    await waitFor(() => {
      const list = getList();
      expect(within(list).getByText('NUEVO_COMPRADOR')).toBeInTheDocument();
    });
  });

});
