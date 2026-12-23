import clienteAxios from '../config/axios';

/** Primera página, y tandas de "Cargar más" */
export const VENTAS_POR_PAGINA = 100;
export const VENTAS_POR_TANDA = 200;

const fecha = (venta) => new Date(venta.date_created || 0).getTime();

/** Trae las más recientes o, si se pasa `ultima`, las que siguen a esa venta. */
export const pedirVentas = async (usuarioId, ultima) => {
    const { data } = await clienteAxios.get(`/sales/${usuarioId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        params: ultima ? { limite: VENTAS_POR_TANDA, antes: ultima.date_created } : { limite: VENTAS_POR_PAGINA },
        timeout: 45000,
    });
    return data || [];
};

/** Suma ventas a las ya cargadas, sin repetir; si una ya estaba, queda la versión nueva. */
export const sumarVentas = (actuales, nuevas) => {
    const porId = new Map(actuales.map((v) => [String(v.sale_id), v]));
    nuevas.forEach((v) => porId.set(String(v.sale_id), { ...porId.get(String(v.sale_id)), ...v }));
    return [...porId.values()].sort((a, b) => fecha(b) - fecha(a));
};

/**
 * Aplica la primera página conservando lo ya cargado. Si entraron tantas que quedaría
 * un hueco entre ambas, se empieza de nuevo desde la página.
 */
export const refrescarVentas = (actuales, pagina) => {
    const hayHueco = actuales.length > 0 && pagina.length >= VENTAS_POR_PAGINA
        && fecha(pagina[pagina.length - 1]) > Math.max(...actuales.map(fecha));
    return sumarVentas(hayHueco ? [] : actuales, pagina);
};

/** Actualiza la venta en la lista, o la agrega si es nueva, manteniendo el orden por fecha. */
export const aplicarVenta = (ventas, venta, hayMas = false) => {
    const yaEsta = ventas.some((v) => String(v.sale_id) === String(venta.sale_id));
    // Más vieja que todo lo cargado: llegará en su lugar con "Cargar más". Agregarla correría el punto de partida.
    if (!yaEsta && hayMas && ventas.length && fecha(venta) < fecha(ventas[ventas.length - 1])) return ventas;
    return sumarVentas(ventas, [venta]);
};
