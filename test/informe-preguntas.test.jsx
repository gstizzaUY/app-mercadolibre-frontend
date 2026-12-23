import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';

vi.mock('../src/config/axios', () => ({ default: { get: vi.fn() } }));
const usuario = { mercadolibre: { user: { user_id: 7 } } };
vi.mock('../src/hooks/useUsuario', () => ({ default: () => ({ usuario }) }));
vi.mock('material-react-table', () => ({ MaterialReactTable: ({ data }) => <div data-testid="filas">{data.length}</div> }));

import clienteAxios from '../src/config/axios';
import { pedirPreguntasPeriodo } from '../src/helpers/informePreguntas';
import PreguntasDetalladas from '../src/components/Informes/PreguntasDetalladas';
import TiemposRespuesta from '../src/layout/dashboard/TiemposRespuesta';

const tanda = (n, base = 0) => Array.from({ length: n }, (_, i) => ({ _id: `q${base + i}`, createdAt: `f${base + i}` }));

beforeEach(() => clienteAxios.get.mockReset());

describe('pedirPreguntasPeriodo', () => {
    it('sigue desde la última hasta recibir una tanda corta', async () => {
        clienteAxios.get.mockResolvedValueOnce({ data: tanda(1000) }).mockResolvedValueOnce({ data: tanda(5, 1000) });
        const recibido = vi.fn(() => true);
        await pedirPreguntasPeriodo(7, { desde: 'a', hasta: 'b' }, [], recibido);
        expect(clienteAxios.get).toHaveBeenCalledTimes(2);
        expect(clienteAxios.get.mock.calls[1][1].params).toEqual({ desde: 'a', hasta: 'b', antes: 'f999', antesId: 'q999' });
        expect(recibido.mock.calls[1][0]).toHaveLength(1005);
    });
    it('se detiene si se abandona la carga', async () => {
        clienteAxios.get.mockResolvedValue({ data: tanda(1000) });
        await pedirPreguntasPeriodo(7, {}, [], () => false);
        expect(clienteAxios.get).toHaveBeenCalledTimes(1);
    });
});

describe('Exportar preguntas', () => {
    it('abre con 30 días y al cambiar de período vuelve a buscar', async () => {
        clienteAxios.get.mockResolvedValue({ data: tanda(3) });
        render(<PreguntasDetalladas />);
        await waitFor(() => expect(screen.getByTestId('filas').textContent).toBe('3'));
        const dias = () => { const { desde, hasta } = clienteAxios.get.mock.calls.at(-1)[1].params; return Math.round((new Date(hasta) - new Date(desde)) / 864e5); };
        expect(clienteAxios.get).toHaveBeenCalledTimes(1);
        expect(dias()).toBe(31); // 30 días atrás más el de hoy completo
        fireEvent.click(screen.getByText('7 días'));
        await waitFor(() => expect(clienteAxios.get).toHaveBeenCalledTimes(2));
        expect(dias()).toBe(8);
    });
    it('si falla a mitad, avisa y continúa sin repetir', async () => {
        clienteAxios.get.mockResolvedValueOnce({ data: tanda(1000) }).mockRejectedValueOnce(new Error('corte')).mockResolvedValueOnce({ data: tanda(2, 1000) });
        render(<PreguntasDetalladas />);
        fireEvent.click(await screen.findByText('Continuar'));
        await waitFor(() => expect(screen.getByTestId('filas').textContent).toBe('1002'));
        expect(screen.queryByText('Continuar')).toBeNull();
    });
});

describe('Tiempos de respuesta', () => {
    it('hace un solo pedido para las 4 tarjetas', async () => {
        clienteAxios.get.mockResolvedValue({ data: { weekdays_working_hours: { response_time: 90 }, weekdays_non_working_hours: { response_time: 30 }, weekend: { response_time: 30 } } });
        render(<TiemposRespuesta />);
        expect(await screen.findByText('1h 30 min')).toBeTruthy();
        expect(screen.getByText('50 min')).toBeTruthy();
        expect(clienteAxios.get).toHaveBeenCalledTimes(1);
    });
});
