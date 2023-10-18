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
        usuario.mercadolibre.metrics.responses.weekend.response_time = data.weekend.response_time;
      }
      catch (error) {
        console.log('No hay metricas para este usuario');
        usuario.mercadolibre.metrics.responses.weekend.response_time = 0;
        setUsuario(usuario);
      }
    };
    ObtenerMetricaUsuario();
  }, []);



  return (

    <ThemeProvider theme={userTheme === 'dark' ? darkTheme : mdTheme}>
      <Typography
        variant={isMobile ? "body1" : "h4"}
        color="primary"
        gutterBottom mt={3}
        fontWeight={700}
        textAlign={'center'}>
        Fin de Semana
      </Typography>
      <Typography variant="h3" fontWeight={700} color={
        usuario.mercadolibre.metrics.responses.weekend.response_time < 60 ? '#58D68D' : 'error'} gutterBottom>
        {
          usuario.mercadolibre.metrics.responses.weekend.response_time > 60 ?
            // mostrar el resultado en horas con minutos
            `${Math.floor(usuario.mercadolibre.metrics.responses.weekend.response_time / 60)}h ${usuario.mercadolibre.metrics.responses.weekend.response_time % 60} min` :
            // mostrar el resultado en minutos
            `${usuario.mercadolibre.metrics.responses.weekend.response_time} min`

        }
      </Typography>
      <Typography component="p" variant="body1">
        Sábado y Domingo
      </Typography>
      {/* <Typography variant='body1' sx={{ flex: 1 }}>
        el 10 de agosto, 2023
      </Typography> */}
      <div>
      </div>
    </ThemeProvider>
  );

}