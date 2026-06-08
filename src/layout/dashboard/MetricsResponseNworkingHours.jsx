import { useEffect, useState } from 'react';
import { Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import useUsuario from '../../hooks/useUsuario';
import clienteAxios from '../../config/axios';


export default function MetricsResponseNworkingHours() {
  const { usuario } = useUsuario();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [responseTime, setResponseTime] = useState(0);

  useEffect(() => {
    const fetchMetric = async () => {
      const userId = usuario.mercadolibre.user.user_id;
      try {
        const { data } = await clienteAxios.get(`/metricas/tiempo-respuesta/${userId}`);
        setResponseTime(data.weekdays_non_working_hours?.response_time ?? 0);
      } catch {
        setResponseTime(0);
      }
    };
    fetchMetric();
  }, [usuario.mercadolibre.user.user_id]);

  return (
    <>
      <Typography
        variant={isMobile ? "caption" : "subtitle1"}
        color="text.secondary"
        gutterBottom mt={0.5}
        fontWeight={700}
        textAlign={'center'}>
        { isMobile ? 'H. No Laboral' : 'Horario No Laboral'}
      </Typography>
      <Typography variant={isMobile ? "h5" : "h4"} textAlign={'center'} fontWeight={700}
        color={responseTime < 60 ? 'success.main' : 'error'} gutterBottom>
        {responseTime > 60
          ? `${Math.floor(responseTime / 60)}h ${responseTime % 60} min`
          : `${responseTime} min`}
      </Typography>
      <Typography component="p" variant="caption" color="text.secondary" textAlign={'center'}>
        Lun a Vie de 18 a 24hs
      </Typography>
      <Typography variant="caption" color="text.secondary" textAlign="center" sx={{ fontSize: 10, display: 'block', mt: 0.5 }}>
        tiempo de respuesta
      </Typography>
    </>
  );
}