import { useEffect, useState } from 'react';
import { Grid, Paper, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import useUsuario from '../../hooks/useUsuario';
import clienteAxios from '../../config/axios';

const formatear = (minutos) => (minutos > 60 ? `${Math.floor(minutos / 60)}h ${minutos % 60} min` : `${minutos} min`);

/** Las 4 tarjetas de tiempo de respuesta, con un solo pedido */
export default function TiemposRespuesta() {
  const { usuario } = useUsuario();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [tiempos, setTiempos] = useState({});
  const sellerId = usuario.mercadolibre.user.user_id;

  useEffect(() => {
    clienteAxios.get(`/metricas/tiempo-respuesta/${sellerId}`)
      .then(({ data }) => setTiempos(data))
      .catch(() => setTiempos({}));
  }, [sellerId]);

  const laboral = tiempos.weekdays_working_hours?.response_time ?? 0;
  const noLaboral = tiempos.weekdays_non_working_hours?.response_time ?? 0;
  const finDeSemana = tiempos.weekend?.response_time ?? 0;

  const tarjetas = [
    { titulo: 'Promedio Total', detalle: 'Últimos 14 días', minutos: Math.round((laboral + noLaboral + finDeSemana) / 3) },
    { titulo: 'Horario Laboral', detalle: 'Lun a Vie de 9 a 18hs', minutos: laboral },
    { titulo: isMobile ? 'H. No Laboral' : 'Horario No Laboral', detalle: 'Lun a Vie de 18 a 24hs', minutos: noLaboral },
    { titulo: 'Fin de Semana', detalle: 'Sábado y Domingo', minutos: finDeSemana },
  ];

  return (
    <Grid container spacing={2}>
      {tarjetas.map(({ titulo, detalle, minutos }) => (
        <Grid item xs={6} md={3} key={detalle}>
          <Paper elevation={0} sx={{ p: 1.5, display: 'flex', flexDirection: 'column', minHeight: { xs: 100, sm: 130 }, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant={isMobile ? 'caption' : 'subtitle1'} color="text.secondary" gutterBottom mt={0.5} fontWeight={700} textAlign="center">
              {titulo}
            </Typography>
            <Typography variant={isMobile ? 'h5' : 'h4'} textAlign="center" fontWeight={700} color={minutos < 60 ? 'success.main' : 'error'} gutterBottom>
              {formatear(minutos)}
            </Typography>
            <Typography component="p" variant="caption" color="text.secondary" textAlign="center">
              {detalle}
            </Typography>
            <Typography variant="caption" color="text.secondary" textAlign="center" sx={{ fontSize: 10, display: 'block', mt: 0.5 }}>
              tiempo de respuesta
            </Typography>
          </Paper>
        </Grid>
      ))}
    </Grid>
  );
}
