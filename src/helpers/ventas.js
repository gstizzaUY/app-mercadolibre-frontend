/** Debe coincidir con el límite de GET /sales/:id */
const MAX_VENTAS = 500;

const fecha = (venta) => new Date(venta.date_created || 0).getTime();

/** Actualiza la venta en la lista, o la agrega si es nueva, manteniendo el orden por fecha. */
export const aplicarVenta = (ventas, venta) => {
    const indice = ventas.findIndex((v) => String(v.sale_id) === String(venta.sale_id));
    if (indice >= 0) return ventas.map((v, i) => (i === indice ? { ...v, ...venta } : v));
    // Una venta más vieja que toda la lista llena no se muestra: tampoco vendría en la carga inicial
    return [venta, ...ventas].sort((a, b) => fecha(b) - fecha(a)).slice(0, MAX_VENTAS);
};
