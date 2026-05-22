import PropTypes from 'prop-types';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { mdTheme, darkTheme } from '../theme';
import useUsuario from '../hooks/useUsuario';

function ThemeWrapper({ children }) {
  const { usuario } = useUsuario();
  const theme = usuario?.config?.theme === 'dark' ? darkTheme : mdTheme;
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
