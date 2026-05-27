import { useEffect } from 'react';
import { Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import useUsuario from '../../hooks/useUsuario';
import clienteAxios from '../../config/axios';


export default function MetricsResponseTotal() {
  const { usuario, setUsuario } = useUsuario();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  useEffect(() => {
    const ObtenerMetricaUsuario = async () => {
      const userId = usuario.mercadolibre.user.user_id;

      try {
        const { data } = await clienteAxios.get(`/metricas/tiempo-respuesta/${userId}`)
        usuario.mercadolibre.metrics.responses.weekend.response_time = data.weekend.response_time;
      }
      catch (error) {
        usuario.mercadolibre.metrics.responses.weekend.response_time = 0;
        setUsuario(usuario);
      }
    };
    ObtenerMetricaUsuario();
  }, []);



  return (

    <>
      <Typography
        variant={isMobile ? "caption" : "subtitle1"}
        color="text.secondary"
        gutterBottom mt={0.5}
        fontWeight={700}
        textAlign={'center'}>
        Fin de Semana
      </Typography>
      <Typography variant={isMobile ? "h5" : "h4"} textAlign={'center'} fontWeight={700} color={
        usuario.mercadolibre.metrics.responses.weekend.response_time < 60 ? '#58D68D' : 'error'} gutterBottom>
        {
          usuario.mercadolibre.metrics.responses.weekend.response_time > 60 ?
            // mostrar el resultado en horas con minutos
            `${Math.floor(usuario.mercadolibre.metrics.responses.weekend.response_time / 60)}h ${usuario.mercadolibre.metrics.responses.weekend.response_time % 60} min` :
            // mostrar el resultado en minutos
            `${usuario.mercadolibre.metrics.responses.weekend.response_time} min`

        }
      </Typography>
      <Typography component="p" variant="caption" color="text.secondary" textAlign={'center'}>
        Sábado y Domingo
      </Typography>
      <Typography variant="caption" color="text.secondary" textAlign="center" sx={{ fontSize: 10, display: 'block', mt: 0.5 }}>
        tiempo de respuesta
      </Typography>
    </>
  );
}