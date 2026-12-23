import clienteAxios from '../config/axios';

/** Máximo por pedido; debe coincidir con MAX_CATEGORIAS del backend */
const POR_PEDIDO = 200;

/** Nombres para mostrar de las categorías: { [id]: nombre }. Las que fallan no aparecen. */
export const pedirNombresCategorias = async (ids) => {
    const nombres = {};
    for (let i = 0; i < ids.length; i += POR_PEDIDO) {
        try {
            const { data } = await clienteAxios.get('/v2/documents/proxy/categories', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
                params: { ids: ids.slice(i, i + POR_PEDIDO).join(',') },
            });
            Object.values(data || {}).forEach((c) => { nombres[c.id] = c.display_name || c.name; });
        } catch (error) {
            console.warn('No se pudieron obtener los nombres de las categorías:', error.message);
        }
    }
    return nombres;
};
