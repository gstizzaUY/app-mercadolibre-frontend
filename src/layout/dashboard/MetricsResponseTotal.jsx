import { useEffect, useState } from 'react';
import { Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import useUsuario from '../../hooks/useUsuario';
import clienteAxios from '../../config/axios';


export default function MetricsResponseTotal() {
  const { usuario } = useUsuario();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  // Estado local para evitar mutaciones directas del contexto global
  const [workingHours, setWorkingHours] = useState(0);
  const [nonWorkingHours, setNonWorkingHours] = useState(0);
  const [weekend, setWeekend] = useState(0);

  useEffect(() => {
    const fetchMetric = async () => {
      const userId = usuario.mercadolibre.user.user_id;
      try {
        const { data } = await clienteAxios.get(`/metricas/tiempo-respuesta/${userId}`);
        setWorkingHours(data.weekdays_working_hours?.response_time ?? 0);
        setNonWorkingHours(data.weekdays_non_working_hours?.response_time ?? 0);
        setWeekend(data.weekend?.response_time ?? 0);
      } catch {
        setWorkingHours(0);
        setNonWorkingHours(0);
        setWeekend(0);
      }
    };
    fetchMetric();
  }, [usuario.mercadolibre.user.user_id]);

  const average = Math.round((workingHours + nonWorkingHours + weekend) / 3);

  return (
    <>
      <Typography 
        variant={isMobile ? "caption" : "subtitle1"}
        color="text.secondary" 
        gutterBottom mt={0.5} 
        fontWeight={700} 
        textAlign={'center'}>
        Promedio Total
      </Typography>
      <Typography
        variant={isMobile ? "h5" : "h4"}
        textAlign={'center'}
        fontWeight={700}
        color={average < 60 ? 'success.main' : 'error'}
        gutterBottom
      >
        {average > 60
          ? `${Math.floor(average / 60)}h ${average % 60} min`
          : `${average} min`}
      </Typography>
      <Typography component="p" variant="caption" color="text.secondary" textAlign={'center'}>
        Últimos 14 días
      </Typography>
      <Typography variant="caption" color="text.secondary" textAlign="center" sx={{ fontSize: 10, display: 'block', mt: 0.5 }}>
        tiempo de respuesta
      </Typography>
    </>
  );
}