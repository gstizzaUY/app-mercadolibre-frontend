import * as React from 'react';
import { useEffect, useState } from 'react';
import { styled, createTheme, ThemeProvider } from '@mui/material/styles';
import MuiDrawer from '@mui/material/Drawer';
import Box from '@mui/material/Box';
import MuiAppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import List from '@mui/material/List';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Badge from '@mui/material/Badge';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import NotificationsIcon from '@mui/icons-material/Notifications';
import { CssBaseline } from '@mui/material';
import MetricsResponseTotal from './MetricsResponseTotal';
import MetricsResponseWorkingHours from './MetricsResponseWorkingHours';
import MetricsResponseNworkingHours from './MetricsResponseNworkingHours';
import MetricsResponseWeekend from './MetricsResponseWeekend';
import Chart from './Chart';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import ListSubheader from '@mui/material/ListSubheader';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AccountBoxIcon from '@mui/icons-material/AccountBox';
import DocumentScannerIcon from '@mui/icons-material/DocumentScanner';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import MostrarPreguntas from '../../paginas/MostrarPreguntas';
import MostrarConfiguracion from '../../paginas/MostrarConfiguracion';
import RespuestasChatGPT from '../../components/RespuestasChatGPT';
import CuentaUsuario from '../../components/CuentaUsuario';
import { io } from 'socket.io-client';
import useUsuario from '../../hooks/useUsuario';
import useSound from 'use-sound';
import notificacion from '../../assets/notification-begin.mp3';

const drawerWidth = 240;

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== 'open',
})(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(['width', 'margin'], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(['width', 'margin'], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme, open }) => ({
    '& .MuiDrawer-paper': {
      position: 'relative',
      whiteSpace: 'nowrap',
      width: drawerWidth,
      transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
      }),
      boxSizing: 'border-box',
      ...(!open && {
        overflowX: 'hidden',
        transition: theme.transitions.create('width', {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.leavingScreen,
        }),
        width: theme.spacing(7),
        [theme.breakpoints.up('sm')]: {
          width: theme.spacing(9),
        },
      }),
    },
  }),
);

const mdTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#3e2680 !important',
    },
    secondary: {
      main: '#422AFB !important',
    },
    background: {
      default: '#F4F7FE !important',
      paper: '#FFFFFF !important',
    },
  },
  typography: {
    fontFamily: 'Varela Round, DM Sans, sans-serif',
    h1: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',

    },
    h2: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
      fontSize: '3.2rem',
    },
    h3: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
    },
    h4: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
      letterSpacing: '-0.5px',
      fontWeight: 700,
      fontSize: '1.5rem',
    },
    h6: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
      color: '#1B2559',
      letterSpacing: '-0.5px',
      fontWeight: 700,
      fontSize: '2.1rem',
    },
    h5: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
    },
    subtitle1: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
    },
    subtitle2: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
    },
    button: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
      fontWeight: 700,
    },
    overline: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
    },
    body1: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
      color: '#718096',
      fontWeight: 400,
      fontSize: '1rem',
      letterSpacing: '-0.25px',
      //textShadow: '0.2px 0.2px 0.2px rgba(0, 0, 0, 0.25)',
    },
    body2: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
      color: '#1B2559',
      fontWeight: 600,
      fontSize: '1.25rem',
      letterSpacing: '-0.5px',
      //textShadow: '0.5px 0.5px 0.5px rgba(0, 0, 0, 0.25)',
    },
    caption: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
    },

  },
  shape: {
    borderRadius: 8,
  },
});

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#00b4fc	 !important',
    },
    secondary: {
      main: '#17f9ff !important',
    },
    background: {
      default: '#565869 !important',
      paper: '#353740 !important',
    },
  },
  typography: {
    fontFamily: 'Varela Round, DM Sans, sans-serif',
    h1: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',

    },
    h2: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
      fontSize: '3.2rem',
    },
    h3: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
    },
    h4: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
      letterSpacing: '-0.5px',
      fontWeight: 700,
      fontSize: '1.5rem',
    },
    h6: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
      color: '#FFFFFF',
      letterSpacing: '-0.5px',
      fontWeight: 700,
      fontSize: '2.1rem',
    },
    h5: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
    },
    subtitle1: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
    },
    subtitle2: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
    },
    button: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
      fontWeight: 700,
    },
    overline: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
    },
    body1: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
      color: '#FFFFFF',
      fontWeight: 400,
      fontSize: '1rem',
      letterSpacing: '-0.5px',
      //textShadow: '0.2px 0.2px 0.2px rgba(0, 0, 0, 0.25)',
    },
    body2: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
      color: '#FFFFFF',
      fontWeight: 600,
      fontSize: '1.25rem',
      letterSpacing: '-0.5px',
      //textShadow: '0.5px 0.5px 0.5px rgba(0, 0, 0, 0.25)',
    },
    caption: {
      fontFamily: 'Varela Round, DM Sans, sans-serif',
    },
  },

});

function DashboardContent() {
  const [open, setOpen] = useState(true);
  const [mostrarPreguntas, setMostrarPreguntas] = useState(false);
  const [mostrarRespuestas_ChatGPT, setMostrarRespuestas_ChatGPT] = useState(false);
  const [mostrarConfiguracion, setMostrarConfiguracion] = useState(false);
  const [mostrarCuenta, setMostrarCuenta] = useState(false);
  const [mostrarDashboard, setMostrarDashboard] = useState(true);
  const { usuario, setUsuario } = useUsuario();
  const { preguntasPorResponder, setPreguntasPorResponder } = useUsuario();
  const { preguntasRespondidas, setPreguntasRespondidas } = useUsuario();
  const { numNot, setNumNot } = useUsuario();
  const [playSound] = useSound(notificacion);
  const [suscripcion] = useState(usuario.paypal.suscription.status);
  const [userTheme, setUserTheme] = useState(usuario.config.theme);

  useEffect(() => {
    setUserTheme(usuario.config.theme);
  }, [usuario.config.theme]);

  useEffect(() => {
    const socket = io(import.meta.env.VITE_BACKEND_URL, {
      auth: { userId: usuario._id }
    });
    socket.on('connect_error', (err) => {
      console.log(`connect_error due to ${err.message}`);
    });
    socket.on('connect', () => {
      console.log('conectado');
    });
    socket.on('disconnect', () => {
      console.log('desconectado');
    });
    socket.on('preguntas', (preguntas) => {
      const seller_id = preguntas[0].seller_id;
      if (seller_id == usuario.mercadolibre.user.user_id) {
        setNumNot(preguntas.length);
        setPreguntasPorResponder(preguntas);
      }
    });
    socket.on('respuestas', (answers) => {
      const seller_id = answers[0].seller_id;
      console.log(seller_id);
      if (seller_id == usuario.mercadolibre.user.user_id) {
        setPreguntasRespondidas(answers);
      }
    }
    );
    return () => {
      socket.disconnect();
    };
  }, []);

  const AppBar = styled(MuiAppBar, {
    shouldForwardProp: (prop) => prop !== 'open',
  })(({ theme, open }) => ({
    zIndex: theme.zIndex.drawer + 1,
    transition: theme.transitions.create(['width', 'margin'], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
    ...(open && {
      marginLeft: drawerWidth,
      width: `calc(100% - ${drawerWidth}px)`,
      transition: theme.transitions.create(['width', 'margin'], {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
      }),
    }),
  }));

  const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'open' })(
    ({ theme, open }) => ({
      '& .MuiDrawer-paper': {
        position: 'relative',
        whiteSpace: 'nowrap',
        width: drawerWidth,
        transition: theme.transitions.create('width', {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.enteringScreen,
        }),
        boxSizing: 'border-box',
        ...(!open && {
          overflowX: 'hidden',
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
          width: theme.spacing(7),
          [theme.breakpoints.up('sm')]: {
            width: theme.spacing(9),
          },
        }),
      },
    }),
  );


  const handleMostrarPreguntas = () => {
    setMostrarConfiguracion(false);
    setMostrarRespuestas_ChatGPT(false);
    setMostrarCuenta(false);
    setMostrarDashboard(false);
    if (suscripcion == 'ACTIVE' || suscripcion == 'TRIAL') {
      setMostrarPreguntas(true);
    }
    else {
      setMostrarPreguntas(false);
      alert("Para acceder a las preguntas por responder, debe tener una suscripción activa");
    }
  };
  const handleMostrarConfiguracion = () => {
    setMostrarPreguntas(false);
    setMostrarRespuestas_ChatGPT(false);
    setMostrarCuenta(false);
    setMostrarDashboard(false);
    if (suscripcion == 'ACTIVE' || suscripcion == 'TRIAL') {
      setMostrarConfiguracion(true);
    }
    else {
      setMostrarConfiguracion(false);
      alert("Para acceder a la configuración de la cuenta, debe tener una suscripción activa");
    }
  };
  const handleMostrarRespuestasChatGPT = () => {
    setMostrarPreguntas(false);
    setMostrarConfiguracion(false);
    setMostrarCuenta(false);
    setMostrarDashboard(false);
    if (suscripcion == 'ACTIVE' || suscripcion == 'TRIAL') {
      setMostrarRespuestas_ChatGPT(true);
    }
    else {
      setMostrarRespuestas_ChatGPT(false);
      alert("Para acceder a las respuestas de ChatGPT, debe tener una suscripción activa");
    }
  };
  const handleMostrarCuenta = () => {
    setMostrarPreguntas(false);
    setMostrarConfiguracion(false);
    setMostrarRespuestas_ChatGPT(false);
    setMostrarDashboard(false);
    setMostrarCuenta(true);
  };

  const handleMostrarDashboard = () => {
    setMostrarPreguntas(false);
    setMostrarConfiguracion(false);
    setMostrarRespuestas_ChatGPT(false);
    setMostrarCuenta(false);
    if (suscripcion == 'ACTIVE' || suscripcion == 'TRIAL') {
      setMostrarDashboard(true);
    }
    else {
      setMostrarDashboard(false);
      alert("Para acceder al dashboard, debe tener una suscripción activa");
    }
  };
  const toggleDrawer = () => {
    setOpen(!open);
  };

  return (
    <ThemeProvider theme={userTheme == 'light' ? mdTheme : darkTheme}>
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        <AppBar position="absolute" open={open} >
          <Toolbar sx={{ pr: '24px' }}>
            <IconButton
              edge="start"
              aria-label="open drawer"
              onClick={toggleDrawer}
              sx={{
                color: userTheme == 'light' ? '#FFFFFF' : '#FFFFFF',
                marginRight: '36px',
                ...(open && { display: 'none' }),
              }}
            >
              <MenuIcon />
            </IconButton>
            {/* <ListItemIcon>
              <SmartToyIcon sx={{ color: userTheme == 'ligth' ? '#422AFB' : '#FFFFFF' }} />
            </ListItemIcon> */}
            {/* Insertan imagen del logo de Yobot*/}
            <img src="https://img.auctiva.com/imgdata/1/5/5/1/4/3/4/webimg/1135276689_o.png" alt="logo-yobot" border="0" width="50" height="50" />
            <Typography component="h1" variant="h4" noWrap sx={{ flexGrow: 1, fontWeight: 600, letterSpacing: '0,35px' }}>
              YoBot
            </Typography>
            <Typography component="h6" variant="h4" noWrap sx={{ flexGrow: 1, fontWeight: 400, letterSpacing: '0,35px' }}>
              mercadolibre + chatgpt
            </Typography>
            <IconButton onClick={handleMostrarPreguntas} sx={{ color: '#ffffff' }} >
              <Typography
                variant="body1"
                color={'#ffffff'}
                noWrap
                sx={{ flexGrow: 1 }}
              >
                Preguntas para Responder:
              </Typography>
              <Badge badgeContent={numNot} color={numNot > 0 ? 'secondary' : 'primary'}>
                <NotificationsIcon />
              </Badge>
            </IconButton>

          </Toolbar>
        </AppBar>
        <Drawer variant="permanent" open={open}>
          <Toolbar
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              px: [1],
            }}
          >
            <IconButton onClick={toggleDrawer}>
              <ChevronLeftIcon />
            </IconButton>
          </Toolbar>
          <Divider />
          <List component="nav">
            <ListItemButton>
              <ListItemIcon>
                <DashboardIcon sx={{ color: userTheme == 'light' ? '#422AFB' : '#FFFFFF' }} />
              </ListItemIcon>
              <ListItemText primary="Dashboard" onClick={handleMostrarDashboard} />
            </ListItemButton>
            <ListItemButton>
              <ListItemIcon>
                <QuestionAnswerIcon sx={{ color: userTheme == 'light' ? '#422AFB' : '#FFFFFF' }} />
              </ListItemIcon>
              <ListItemText primary="Preguntas" onClick={handleMostrarPreguntas} />
            </ListItemButton>

            <ListItemButton>
              <ListItemIcon>
                <SmartToyIcon sx={{ color: userTheme == 'light' ? '#422AFB' : '#FFFFFF' }} />
              </ListItemIcon>
              <ListItemText primary="Yobot Respondió" onClick={handleMostrarRespuestasChatGPT} />
            </ListItemButton>

            <Divider />
            <ListSubheader component="div" inset sx={{ color: "primary.main" }}>
              Configuración
            </ListSubheader>

            <ListItemButton onClick={handleMostrarConfiguracion}  >
              <ListItemIcon>
                <DocumentScannerIcon sx={{ color: userTheme == 'light' ? '#422AFB' : '#FFFFFF' }} />
              </ListItemIcon >
              <ListItemText primary="Configuración" />
            </ListItemButton>

            <ListItemButton onClick={handleMostrarCuenta}  >
              <ListItemIcon>
                <AccountBoxIcon sx={{ color: userTheme == 'light' ? '#422AFB' : '#FFFFFF' }} />
              </ListItemIcon>
              <ListItemText primary="Mi Cuenta" />
            </ListItemButton>
          </List>
        </Drawer>
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            height: '100vh',
            overflow: 'auto',
          }}
        >
          <Toolbar />
          {mostrarPreguntas ? <MostrarPreguntas /> :
            mostrarConfiguracion ? <MostrarConfiguracion /> :
              mostrarRespuestas_ChatGPT ? <RespuestasChatGPT /> :
                mostrarCuenta ? <CuentaUsuario /> :
                  mostrarDashboard ?

                    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
                      <Grid container spacing={3}>
                        {/* Chart */}
                        <Grid item xs={12} md={12} lg={12}>
                          <Paper
                            sx={{
                              p: 2,
                              display: 'flex',
                              flexDirection: 'column',
                              height: 240,
                            }}
                          >
                            <Chart />
                          </Paper>
                        </Grid>

                        {/* Título */}
                        <Grid item xs={12}>
                          <Typography variant="h4" component="h1" gutterBottom mt={3}>
                            Tiempos de Respuesta Promedios:
                          </Typography>
                        </Grid>



                        <Grid item xs={12} md={4} lg={3}>
                          <Paper
                            sx={{
                              p: 2,
                              display: 'flex',
                              flexDirection: 'column',
                              height: 240,
                            }}
                          >
                            <MetricsResponseTotal />
                          </Paper>
                        </Grid>

                        <Grid item xs={12} md={4} lg={3}>
                          <Paper
                            sx={{
                              p: 2,
                              display: 'flex',
                              flexDirection: 'column',
                              height: 240,
                            }}
                          >
                            <MetricsResponseWorkingHours />
                          </Paper>
                        </Grid>

                        <Grid item xs={12} md={4} lg={3}>
                          <Paper
                            sx={{
                              p: 2,
                              display: 'flex',
                              flexDirection: 'column',
                              height: 240,
                            }}
                          >
                            <MetricsResponseNworkingHours />
                          </Paper>
                        </Grid>

                        <Grid item xs={12} md={4} lg={3}>
                          <Paper
                            sx={{
                              p: 2,
                              display: 'flex',
                              flexDirection: 'column',
                              height: 240,
                            }}
                          >
                            <MetricsResponseWeekend />
                          </Paper>
                        </Grid>

                      </Grid>
                    </Container>
                    : null}
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export { darkTheme, mdTheme };
export default function Dashboard() {
  return <DashboardContent />;
}