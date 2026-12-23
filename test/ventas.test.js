import { describe, expect, test } from 'vitest';
import { aplicarVenta, refrescarVentas } from '../src/helpers/ventas';

const v = (n, extra) => ({ sale_id: String(n), date_created: new Date(n * 1000).toISOString(), ...extra });

describe('aplicarVenta', () => {
    test('actualiza en su lugar y conserva los campos que no llegan', () => {
        const r = aplicarVenta([v(3), v(2, { status: 'pending', message_sent: true }), v(1)], { ...v(2), sale_id: 2, status: 'paid' });
        expect(r.map((x) => Number(x.sale_id))).toEqual([3, 2, 1]);
        expect(r[1]).toMatchObject({ status: 'paid', message_sent: true });
    });
    test('agrega una venta nueva en orden', () => {
        expect(aplicarVenta([v(3), v(1)], v(2)).map((x) => x.sale_id)).toEqual(['3', '2', '1']);
    });
    test('una más vieja que lo cargado solo se agrega si no hay más por cargar', () => {
        expect(aplicarVenta([v(3), v(2)], v(1), true)).toHaveLength(2);
        expect(aplicarVenta([v(3), v(2)], v(1), false)).toHaveLength(3);
    });
});

describe('refrescarVentas', () => {
    const lista = (desde, n) => Array.from({ length: n }, (_, i) => v(desde - i));
    test('suma lo nuevo sin perder lo cargado ni repetir', () => {
        const r = refrescarVentas(lista(300, 250), lista(310, 100));
        expect(r).toHaveLength(260);
        expect(r[0].sale_id).toBe('310');
    });
    test('si queda un hueco empieza de nuevo', () => {
        expect(refrescarVentas(lista(300, 250), lista(900, 100))).toHaveLength(100);
    });
});
