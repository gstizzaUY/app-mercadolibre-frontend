// Copia de la lista de productos en el navegador, para no volver a descargarla si no cambió.
// Si el navegador no la permite (o falla), todo sigue igual: se descarga del servidor.
const ALMACEN = 'yobot-productos';
const clave = (usuarioId) => `/copia-productos/${usuarioId}`;

/** Lista guardada si es la misma versión que tiene el servidor; si no, null. */
export const leerCopia = async (usuarioId, { lastUpdated, cached }) => {
    try {
        const respuesta = await (await caches.open(ALMACEN)).match(clave(usuarioId));
        const copia = await respuesta?.json();
        return copia?.lastUpdated === lastUpdated && copia.cached === cached ? copia.products : null;
    } catch {
        return null;
    }
};

export const guardarCopia = async (usuarioId, { lastUpdated, cached, products }) => {
    try {
        const cuerpo = JSON.stringify({ lastUpdated, cached, products });
        await (await caches.open(ALMACEN)).put(clave(usuarioId), new Response(cuerpo));
    } catch (error) {
        console.warn('No se pudo guardar la copia de productos:', error);
    }
};

/** Al cerrar sesión, para no dejar datos en equipos compartidos. */
export const borrarCopias = async () => {
    try {
        await caches.delete(ALMACEN);
    } catch { /* sin almacenamiento no hay nada que borrar */ }
};

/** Inicia la copia con la primera página. Solo sirve si salió de la caché del servidor. */
export const iniciarCopia = ({ fromCache, lastUpdated, cached, products }) =>
    (fromCache && lastUpdated && cached ? { lastUpdated, cached, products: products || [] } : null);

/** Suma una página; si la lista del servidor cambió en el medio, la copia se descarta (null). */
export const sumarACopia = (copia, { fromCache, lastUpdated, cached, products }) =>
    (copia && fromCache && copia.lastUpdated === lastUpdated
        ? { lastUpdated, cached, products: [...copia.products, ...(products || [])] }
        : null);
