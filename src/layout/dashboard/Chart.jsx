import * as React from 'react';
import { useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { Typography } from '@mui/material';
import { darkTheme, mdTheme } from './Dashboard';
import useUsuario from '../../hooks/useUsuario';


export default function Chart() {
  const { usuario, setUsuario } = useUsuario();
  const [userTheme, setUserTheme] = useState(usuario.config.theme);


  return (
    <ThemeProvider theme={userTheme === 'dark' ? darkTheme : mdTheme}>
      <Typography variant="h4" color="primary" gutterBottom>
        Anuncios
      </Typography>
      <Typography variant="body2" color="secondary" gutterBottom>
        Anuncios Publicados
      </Typography>
      <Typography variant="body1" gutterBottom>
        Anuncios personalizados aquí.
      </Typography>

    </ThemeProvider>
  );
}