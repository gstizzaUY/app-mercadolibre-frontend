import { describe, expect, test } from 'vitest';
import { aplicarVenta } from '../src/helpers/ventas';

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
    test('no supera 500 y descarta una más vieja que la lista llena', () => {
        const lista = Array.from({ length: 500 }, (_, i) => v(1000 - i));
        expect(aplicarVenta(lista, v(1001))).toHaveLength(500);
        expect(aplicarVenta(lista, v(1)).some((x) => x.sale_id === '1')).toBe(false);
    });
});
