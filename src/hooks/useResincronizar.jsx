import { useCallback, useEffect, useRef } from 'react';

const DEBOUNCE_MS = 500;
// Una primera conexión rápida llega junto con la carga inicial: no hace falta repetirla.
const PRIMERA_CONEXION_MS = 5000;
// Evita recargas pesadas por cambios de pestaña breves (el socket sigue vivo en ese lapso).
const MIN_OCULTA_MS = 30000;

/**
 * Vuelve a pedir los datos cuando pudieron perderse eventos: Socket.IO no reenvía
 * lo emitido mientras el cliente estuvo desconectado.
 * Ejecuta `recargar` al volver a la pestaña y al reconectar los sockets vinculados.
 * @param {Function} recargar - Recarga silenciosa (sin spinner) de los datos
 * @returns {Function} vincularSocket(socket) - Llamar justo después de crear el socket
 */
const useResincronizar = (recargar) => {
    const recargarRef = useRef(recargar);
    const timerRef = useRef(null);

    useEffect(() => {
        recargarRef.current = recargar;
    });

    const programar = useCallback(() => {
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => recargarRef.current(), DEBOUNCE_MS);
    }, []);

    useEffect(() => {
        let ocultaDesde = document.hidden ? Date.now() : null;
        const onVisibilidad = () => {
            if (document.hidden) {
                ocultaDesde = Date.now();
                return;
            }
            if (ocultaDesde && Date.now() - ocultaDesde >= MIN_OCULTA_MS) programar();
            ocultaDesde = null;
        };
        document.addEventListener('visibilitychange', onVisibilidad);
        return () => {
            document.removeEventListener('visibilitychange', onVisibilidad);
            clearTimeout(timerRef.current);
        };
    }, [programar]);

    return useCallback((socket) => {
        const creado = Date.now();
        let primera = true;
        socket.on('connect', () => {
            const omitir = primera && Date.now() - creado < PRIMERA_CONEXION_MS;
            primera = false;
            if (!omitir) programar();
        });
    }, [programar]);
};

export default useResincronizar;
