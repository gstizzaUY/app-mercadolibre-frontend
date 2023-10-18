import { useEffect, useState } from 'react';
import { Typography, useMediaQuery } from '@mui/material';
import { ThemeProvider, useTheme } from '@mui/material/styles';
import { darkTheme, mdTheme } from './Dashboard';
import useUsuario from '../../hooks/useUsuario';
import clienteAxios from '../../config/axios';


export default function MetricsResponseTotal() {
  const { usuario, setUsuario } = useUsuario();
  const [userTheme, setUserTheme] = useState(usuario.config.theme);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  useEffect(() => {
    const ObtenerMetricaUsuario = async () => {
      const userId = usuario.mercadolibre.user.user_id;

      try {
        const { data } = await clienteAxios.get(`/metricas/tiempo-respuesta/${userId}`)
        usuario.mercadolibre.metrics.responses.total.response_time = data.total.response_time;
      }
      catch (error) {
        console.log('No hay metricas para este usuario');
        usuario.mercadolibre.metrics.responses.total.response_time = 0;
        setUsuario(usuario);
      }
    };
    ObtenerMetricaUsuario();
  }, []);



  return (

    <ThemeProvider theme={userTheme === 'dark' ? darkTheme : mdTheme}>
      <Typography 
        variant= {isMobile ? "body1" : "h4"}
        color="primary" 
        gutterBottom mt={3} 
        fontWeight={700} 
        textAlign={'center'}>
        Promedio Total
      </Typography>
      <Typography variant="h3" textAlign={'center'} fontWeight={700} color={(
        usuario.mercadolibre.metrics.responses.weekdays_working_hours.response_time + 
        usuario.mercadolibre.metrics.responses.weekdays_non_working_hours.response_time + 
        usuario.mercadolibre.metrics.responses.weekend.response_time) / 3 < 60 ? '#58D68D' : 'error'} gutterBottom>

        {(
          usuario.mercadolibre.metrics.responses.weekdays_working_hours.response_time + 
          usuario.mercadolibre.metrics.responses.weekdays_non_working_hours.response_time + 
          usuario.mercadolibre.metrics.responses.weekend.response_time) /3 > 60 ?

        `${Math.floor(((
          usuario.mercadolibre.metrics.responses.weekdays_working_hours.response_time + 
          usuario.mercadolibre.metrics.responses.weekdays_non_working_hours.response_time + 
          usuario.mercadolibre.metrics.responses.weekend.response_time)/3 )/ 60)}h

        ${((
          usuario.mercadolibre.metrics.responses.weekdays_working_hours.response_time + 
          usuario.mercadolibre.metrics.responses.weekdays_non_working_hours.response_time + 
          usuario.mercadolibre.metrics.responses.weekend.response_time)/3 ) % 60} min` :

        Math.round((
          usuario.mercadolibre.metrics.responses.weekdays_working_hours.response_time + 
          usuario.mercadolibre.metrics.responses.weekdays_non_working_hours.response_time + 
          usuario.mercadolibre.metrics.responses.weekend.response_time)/ 3) + ' min'
        }

      </Typography>

      <Typography component="p" variant="body2" textAlign={'center'}>
        Últimos 14 días
      </Typography>

    </ThemeProvider>
  );
}