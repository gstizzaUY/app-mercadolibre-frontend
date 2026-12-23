import PropTypes from 'prop-types';
import { Box, Button, CircularProgress, Typography } from '@mui/material';

const BotonCargarMas = ({ hayMas, cargando, error, cargarMas, ayuda }) => {
    if (!hayMas) return null;
    return (
        <Box sx={{ p: 2, textAlign: 'center' }}>
            {ayuda && <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>{ayuda}</Typography>}
            <Button size="small" variant="outlined" onClick={cargarMas} disabled={cargando}
                startIcon={cargando ? <CircularProgress size={14} /> : null}>
                {cargando ? 'Cargando…' : 'Cargar más'}
            </Button>
            {error && <Typography variant="caption" color="error" display="block" sx={{ mt: 1 }}>No se pudo cargar. Probá de nuevo.</Typography>}
        </Box>
    );
};

BotonCargarMas.propTypes = {
    hayMas: PropTypes.bool.isRequired,
    cargando: PropTypes.bool.isRequired,
    error: PropTypes.bool,
    cargarMas: PropTypes.func.isRequired,
    ayuda: PropTypes.string,
};

export default BotonCargarMas;
