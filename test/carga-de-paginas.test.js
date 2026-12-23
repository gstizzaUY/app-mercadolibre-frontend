import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { guardarCopia, iniciarCopia, leerCopia, sumarACopia, borrarCopias } from '../src/helpers/copiaProductos';
import { importarOAvisar } from '../src/helpers/cargarPagina';

const pagina = (ids, extra = {}) => ({ fromCache: true, lastUpdated: 'v1', cached: 3, products: ids.map((id) => ({ id })), ...extra });

describe('copia de productos en el navegador', () => {
    beforeEach(() => {
        let datos = new Map();
        vi.stubGlobal('Response', class { constructor(t) { this.t = t; } async json() { return JSON.parse(this.t); } });
        vi.stubGlobal('caches', {
            open: async () => ({ match: async (k) => datos.get(k), put: async (k, v) => { datos.set(k, v); } }),
            delete: async () => { datos = new Map(); },
        });
    });
    afterEach(() => vi.unstubAllGlobals());

    it('devuelve la lista completa solo si es la misma versión y el mismo usuario', async () => {
        await guardarCopia('u', sumarACopia(iniciarCopia(pagina(['A'])), pagina(['B', 'C'])));
        expect((await leerCopia('u', pagina([]))).map((p) => p.id)).toEqual(['A', 'B', 'C']);
        expect(await leerCopia('u', pagina([], { lastUpdated: 'v2' }))).toBeNull();
        expect(await leerCopia('u', pagina([], { cached: 4 }))).toBeNull();
        expect(await leerCopia('otro', pagina([]))).toBeNull();
        await borrarCopias();
        expect(await leerCopia('u', pagina([]))).toBeNull();
    });
    it('no mezcla versiones distintas', () => {
        expect(iniciarCopia(pagina(['A'], { fromCache: false }))).toBeNull();
        expect(sumarACopia(iniciarCopia(pagina(['A'])), pagina(['B'], { lastUpdated: 'v2' }))).toBeNull();
    });
    it('sin almacenamiento disponible no falla', async () => {
        vi.stubGlobal('caches', undefined);
        expect(await leerCopia('u', pagina([]))).toBeNull();
        await borrarCopias();
    });
});

describe('importarOAvisar', () => {
    it('si falla recarga una sola vez y después muestra el aviso', async () => {
        sessionStorage.clear();
        vi.spyOn(console, 'error').mockImplementation(() => {});
        const falla = () => Promise.reject(new Error('404'));
        const recargar = vi.fn();
        importarOAvisar(falla, recargar);
        await vi.waitFor(() => expect(recargar).toHaveBeenCalledTimes(1));
        expect((await importarOAvisar(falla, recargar)).default).toBeTypeOf('function');
        expect(recargar).toHaveBeenCalledTimes(1);
    });
});
