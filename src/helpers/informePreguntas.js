import clienteAxios from '../config/axios';

/** Debe coincidir con PREGUNTAS_POR_TANDA del backend: una tanda más corta es la última */
const POR_TANDA = 1000;

/**
 * Trae las preguntas del período en tandas, de la más nueva a la más vieja.
 * @param {Array} previas - Las ya cargadas; continúa desde la última
 * @param {(acumuladas: Array) => boolean} alRecibir - Devuelve false para abandonar la carga
 */
export const pedirPreguntasPeriodo = async (sellerId, { desde, hasta }, previas, alRecibir) => {
    let acumuladas = previas;
    let tanda;
    do {
        const ultima = acumuladas[acumuladas.length - 1];
        ({ data: tanda } = await clienteAxios.get(`/informes/preguntas-detalladas/${sellerId}`, {
            params: { desde, hasta, ...(ultima && { antes: ultima.createdAt, antesId: ultima._id }) },
        }));
        acumuladas = [...acumuladas, ...tanda];
    } while (alRecibir(acumuladas) && tanda.length >= POR_TANDA);
};
