import * as React from 'react';
import { useState } from 'react';
import { ThemeProvider, useTheme } from '@mui/material/styles';
import { Container, Typography, useMediaQuery } from '@mui/material';
import { darkTheme, mdTheme } from './Dashboard';
import useUsuario from '../../hooks/useUsuario';

export default function Chart() {
  const { usuario, setUsuario } = useUsuario();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [userTheme, setUserTheme] = useState(usuario.config.theme);

  return (
    <ThemeProvider theme={userTheme === 'dark' ? darkTheme : mdTheme}>
      <Container maxWidth="lg" style={{ marginTop: "5px" }}>
        <Typography
          variant="h4"
          color="primary"
          gutterBottom
          // align={isMobile ? 'center' : 'left'} // Center on mobile, left on larger screens
          align='left'
        >
          Bienvenidos a YoBot!
        </Typography>

        {!isMobile && (
          <Typography variant="body1" gutterBottom>
            YoBot responde las preguntas al instante y de forma automática, sin necesidad de que estés conectado. Además, te permite crear respuestas personalizadas para tus publicaciones. Puedes configurar YoBot para respoder automáticamente o en modo sugerencia, para que tú puedas revisar y editar las respuestas antes de que se publiquen. YoBot te permite mejorar el tiempo de respuesta y la calidad de tus respuestas, lo que te ayudará a vender más y a mejorar tu reputación en MercadoLibre.
          </Typography>
        )
        }
        {isMobile && (
          <Typography variant="body1" gutterBottom align="center">
            YoBot responde las preguntas al instante y de forma automática, sin necesidad de que estés conectado. Además, te permite crear respuestas personalizadas para tus publicaciones. Puedes configurar YoBot para respoder automáticamente o en modo sugerencia, para que tú puedas revisar y editar las respuestas antes de que se publiquen. YoBot te permite mejorar el tiempo de respuesta y la calidad de tus respuestas, lo que te ayudará a vender más y a mejorar tu reputación en MercadoLibre.
          </Typography>
        )
        }

      </Container>
    </ThemeProvider>
  );
}