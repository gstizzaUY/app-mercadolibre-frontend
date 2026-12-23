import { describe, it, expect } from 'vitest';
import { agregarProductos } from '../src/helpers/productos';

describe('agregarProductos', () => {
    it('no repite, conserva los cambios previos, asocia documentos y pone los activos primero', () => {
        const previos = [{ id: 'A', status: 'paused', document_count: 3 }];
        const r = agregarProductos(previos, [{ id: 'A', status: 'paused' }, { id: 'B', status: 'active' }, { id: 'B', status: 'active' }], { B: [{ _id: 1 }] });
        expect(r.map((p) => p.id)).toEqual(['B', 'A']);
        expect(r[0].document_count).toBe(1);
        expect(r[1].document_count).toBe(3);
    });
    it('tolera una página vacía', () => expect(agregarProductos([], undefined, {})).toEqual([]));
});
