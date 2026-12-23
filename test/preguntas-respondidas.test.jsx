import { beforeEach, describe, expect, test, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';

vi.mock('../src/config/axios', () => ({ default: { get: vi.fn() } }));
import clienteAxios from '../src/config/axios';
import { useState } from 'react';
import UsuarioContext from '../src/context/UsuarioProvider';
import useCargarMasRespondidas from '../src/hooks/useCargarMasRespondidas';
import { PAGINA_RESPONDIDAS, refrescarRespondidas, sumarRespondidas } from '../src/helpers/preguntasRespondidas';

// n más alto = más reciente
const p = (n, extra) => ({ _id: `id${String(n).padStart(5, '0')}`, updatedAt: new Date(n * 1000).toISOString(), ...extra });
const rango = (desde, hasta) => Array.from({ length: desde - hasta + 1 }, (_, i) => p(desde - i));

describe('unir preguntas respondidas', () => {
    test('no repite, ordena y se queda con la versión nueva', () => {
        const r = sumarRespondidas([p(3), p(1)], [p(2), p(1, { text: 'nueva' })]);
        expect(r.map((x) => x._id)).toEqual(['id00003', 'id00002', 'id00001']);
        expect(r[2].text).toBe('nueva');
    });
    test('refrescar conserva las antiguas ya cargadas', () => {
        const r = refrescarRespondidas(rango(400, 1), rango(410, 211));
        expect(r).toHaveLength(410);
    });
    test('refrescar empieza de nuevo si quedaría un hueco', () => {
        expect(refrescarRespondidas(rango(100, 1), rango(1000, 801))).toHaveLength(PAGINA_RESPONDIDAS);
    });
    test('una página vacía no borra lo cargado', () => {
        expect(refrescarRespondidas([p(1)], [])).toHaveLength(1);
    });
});

describe('useCargarMasRespondidas', () => {
    beforeEach(() => vi.clearAllMocks());
    const montar = (iniciales) => renderHook(() => useCargarMasRespondidas(), {
        wrapper: ({ children }) => {
            const [preguntasRespondidas, setPreguntasRespondidas] = useState(iniciales);
            return <UsuarioContext.Provider value={{ usuario: { _id: 'u1' }, preguntasRespondidas, setPreguntasRespondidas }}>{children}</UsuarioContext.Provider>;
        },
    });

    test('pide desde la última cargada y se detiene al llegar al final', async () => {
        const { result } = montar(rango(300, 101));
        expect(result.current.hayMas).toBe(true);
        clienteAxios.get.mockResolvedValue({ data: rango(100, 1) });
        await act(() => result.current.cargarMas());
        expect(clienteAxios.get).toHaveBeenCalledWith('/obtener-preguntas/respondidas/u1', { params: { antes: p(101).updatedAt, antesId: 'id00101' } });
        expect(result.current.hayMas).toBe(false);
    });
    test('si falla avisa y permite reintentar', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        const { result } = montar(rango(300, 101));
        clienteAxios.get.mockRejectedValue(new Error('red'));
        await act(() => result.current.cargarMas());
        expect(result.current).toMatchObject({ error: true, cargando: false, hayMas: true });
    });
    test('con pocas preguntas no ofrece cargar más', () => {
        expect(montar([p(1)]).result.current.hayMas).toBe(false);
    });
});
