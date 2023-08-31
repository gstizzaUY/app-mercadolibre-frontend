import * as React from 'react';
import { useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { Typography, makeStyles } from '@mui/material';
import { darkTheme, mdTheme } from './Dashboard';
import useUsuario from '../../hooks/useUsuario';

const useStyles = makeStyles((theme) => ({
  container: {
    padding: theme.spacing(2),
    [theme.breakpoints.down('sm')]: {
      padding: theme.spacing(1),
    },
  },
  title: {
    marginBottom: theme.spacing(2),
    [theme.breakpoints.down('sm')]: {
      marginBottom: theme.spacing(1),
    },
  },
  subtitle: {
    marginBottom: theme.spacing(2),
    [theme.breakpoints.down('sm')]: {
      marginBottom: theme.spacing(1),
    },
  },
  description: {
    marginBottom: theme.spacing(2),
    [theme.breakpoints.down('sm')]: {
      marginBottom: theme.spacing(1),
    },
  },
}));

export default function Chart() {
  const { usuario, setUsuario } = useUsuario();
  const [userTheme, setUserTheme] = useState(usuario.config.theme);
  const classes = useStyles();

  return (
    <ThemeProvider theme={userTheme === 'dark' ? darkTheme : mdTheme}>
      <div className={classes.container}>
        <Typography variant="h4" color="primary" className={classes.title}>
          Bienvenidos a YoBot!
        </Typography>
        <Typography variant="body2" color="secondary" className={classes.subtitle}>
          Tecnología ChatGpt de OpenAI para responder preguntas de usuarios en mercadolibre
        </Typography>
        <Typography variant="body1" className={classes.description}>
          YoBot responde las preguntas al instante y de forma automática, sin necesidad de que estés conectado.
          Además, te permite crear respuestas personalizadas para tus publicaciones. Puedes configurar YoBot para
          respoder automáticamente o en modo sugerencia, para que tú puedas revisar y editar las respuestas antes
          de que se publiquen.<br /> YoBot te permite mejorar el tiempo de respuesta y la calidad de tus respuestas,
          lo que te ayudará a vender más y a mejorar tu reputación en MercadoLibre.
        </Typography>
      </div>
    </ThemeProvider>
  );
}
