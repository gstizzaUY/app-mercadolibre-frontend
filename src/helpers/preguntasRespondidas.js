import clienteAxios from '../config/axios';

/** Debe coincidir con PAGINA_RESPONDIDAS del backend */
export const PAGINA_RESPONDIDAS = 200;

const fecha = (pregunta) => new Date(pregunta.updatedAt || pregunta.createdAt || 0).getTime();

const recientesPrimero = (a, b) => fecha(b) - fecha(a) || String(b._id).localeCompare(String(a._id));

/** Trae las más recientes o, si se pasa `ultima`, las que siguen a esa pregunta. */
export const pedirRespondidas = async (usuarioId, ultima) => {
    const url = `/obtener-preguntas/respondidas/${usuarioId}`;
    const { data } = ultima
        ? await clienteAxios.get(url, { params: { antes: ultima.updatedAt, antesId: ultima._id } })
        : await clienteAxios.get(url);
    return data || [];
};

/** Suma preguntas a las ya cargadas, sin repetir; si una ya estaba, queda la versión nueva. */
export const sumarRespondidas = (actuales, nuevas) => {
    const porId = new Map(actuales.map((p) => [p._id, p]));
    nuevas.forEach((p) => porId.set(p._id, p));
    return [...porId.values()].sort(recientesPrimero);
};

/**
 * Aplica la página más reciente conservando lo que el usuario ya había cargado.
 * Si entraron tantas que quedaría un hueco entre ambas, se empieza de nuevo desde la página.
 */
export const refrescarRespondidas = (actuales, pagina) => {
    if (!actuales.length || !pagina.length) return sumarRespondidas(actuales, pagina);
    const hayHueco = pagina.length >= PAGINA_RESPONDIDAS
        && Math.min(...pagina.map(fecha)) > Math.max(...actuales.map(fecha));
    return hayHueco ? sumarRespondidas([], pagina) : sumarRespondidas(actuales, pagina);
};
