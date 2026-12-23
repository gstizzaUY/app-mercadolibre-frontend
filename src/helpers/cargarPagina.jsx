import { lazy } from 'react';
import { Box, Button, CircularProgress, Typography } from '@mui/material';

const CLAVE = 'recarga-por-version';
const ESPERA_MS = 60 * 1000;

const NoSePudoAbrir = () => (
    <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography sx={{ mb: 2 }}>No se pudo abrir esta página. Revisá tu conexión y volvé a intentar.</Typography>
        <Button variant="contained" onClick={() => window.location.reload()}>Reintentar</Button>
    </Box>
);

/**
 * Descarga la página. Tras una publicación, una pestaña abierta pide archivos que ya no existen:
 * se recarga una vez para tomar la versión nueva y, si vuelve a fallar, se muestra un aviso.
 */
export const importarOAvisar = async (importar, recargar = () => window.location.reload()) => {
    try {
        return await importar();
    } catch (error) {
        console.error('Error al descargar la página:', error);
        if (Date.now() - Number(sessionStorage.getItem(CLAVE) || 0) > ESPERA_MS) {
            sessionStorage.setItem(CLAVE, String(Date.now()));
            recargar();
            return new Promise(() => {}); // Sigue el indicador de carga hasta que se recargue
        }
        return { default: NoSePudoAbrir };
    }
};

/** Página que se descarga recién al abrirla */
export const cargarPagina = (importar) => lazy(() => importarOAvisar(importar));

export const Cargando = () => (
    <Box sx={{ p: 6, display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>
);
