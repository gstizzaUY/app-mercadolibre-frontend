import * as React from 'react';
import { useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { Typography, Box } from '@mui/material'; // Importa Box para agregar contenedores
import { darkTheme, mdTheme } from './Dashboard';
import useUsuario from '../../hooks/useUsuario';

export default function Chart() {
  const { usuario, setUsuario } = useUsuario();
  const [userTheme, setUserTheme] = useState(usuario.config.theme);

  return (
    <ThemeProvider theme={userTheme === 'dark' ? darkTheme : mdTheme}>
      <Box sx={{ padding: 2, maxWidth: 600 }}> {/* Agrega un contenedor con padding y ancho máximo */}
        <Typography variant="h4" color="primary" gutterBottom>
          Bienvenidos a YoBot!
        </Typography>
        <Typography variant="body2" color="secondary" gutterBottom>
          Tecnología ChatGpt de OpenAI para responder preguntas de usuarios en mercadolibre
        </Typography>
        <Typography variant="body1" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
          YoBot responde las preguntas al instante y de forma automática, sin necesidad de que estés conectado. Además, te permite crear respuestas personalizadas para tus publicaciones. Puedes configurar YoBot para responder automáticamente o en modo sugerencia, para que tú puedas revisar y editar las respuestas antes de que se publiquen.<br /> YoBot te permite mejorar el tiempo de respuesta y la calidad de tus respuestas, lo que te ayudará a vender más y a mejorar tu reputación en MercadoLibre.
        </Typography>
      </Box>
    </ThemeProvider>
  );
}