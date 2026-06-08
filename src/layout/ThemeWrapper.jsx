import PropTypes from 'prop-types';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { mdTheme, darkTheme } from '../theme';
import useUsuario from '../hooks/useUsuario';

function ThemeWrapper({ children }) {
  const { usuario } = useUsuario();
  // Usar localStorage como fallback para evitar el flash en la carga inicial
  // (usuario arranca como {} antes de que resuelva la llamada a la API)
  const themeMode = usuario?.config?.theme
    ?? localStorage.getItem('yobot_theme')
    ?? 'light';
  const theme = themeMode === 'dark' ? darkTheme : mdTheme;
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}

ThemeWrapper.propTypes = {
  children: PropTypes.node.isRequired,
};

export default ThemeWrapper;
