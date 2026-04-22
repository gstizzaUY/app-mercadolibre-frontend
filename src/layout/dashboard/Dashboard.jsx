import { useEffect, useState, useRef } from 'react';
import { styled, createTheme, ThemeProvider, useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import MuiDrawer from '@mui/material/Drawer';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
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
import GroupAddIcon from '@mui/icons-material/GroupAdd';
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
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import AssessmentIcon from '@mui/icons-material/Assessment';
import EditNotificationsIcon from '@mui/icons-material/EditNotifications';
import SettingsIcon from '@mui/icons-material/Settings';
import MostrarPreguntas from '../../paginas/MostrarPreguntas';
import MostrarConfiguracion from '../../paginas/MostrarConfiguracion';
import RespuestasChatGPT from '../../components/RespuestasChatGPT';
import CuentaUsuario from '../../components/CuentaUsuario';
import { io } from 'socket.io-client';
import useUsuario from '../../hooks/useUsuario';
import useSound from 'use-sound';
import notificacion from '../../assets/notification-begin.mp3';
import clienteAxios from '../../config/axios';
import AppUsers from '../../components/AppUsers';
import PreguntasDetalladas from '../../components/Informes/PreguntasDetalladas';
import PreguntasPorProducto from '../../components/Informes/PreguntasPorProducto';
import Chat from '../../paginas/Chat/Chat';
import PostAddIcon from '@mui/icons-material/PostAdd';
import MostrarProductsDocsV2 from '../../paginas/MostrarProductsDocsV2';
import MostrarVentas from '../../paginas/MostrarVentas';

// Lista de IDs de usuarios con acceso a subir documentos
const USUARIOS_AUTORIZADOS_SUBIDA_DOCUMENTOS = [
  1367850269,  // TTEST25875
  145164612,   // KODEK
  425901767,   // LA ESPUMERIA
  2004876920,  // CATRIEL MERCURIO
  522356525,   // BELCORP CHILE
  522343464,   // BELCORP COLOMBIA
  227892423,   // SPRINGWALL
  256324891,   // PILISAR ARGENTINA
  256189964,   // NEWSAN
  2587221833,  // TIENDAMOTOROLAOFICIAL
  175444046,   // MABE COLOMBIA
  154503522,   // SPOTCOMPRAS
  529086934,   // TOTO9207212
  2255242312,  // SANUP
  189600743,   // GESTIONENERGETICA
  3137842760,  // GANGA HOME
  430009374    // SODASTREAM OFICIAL
];

// Lista de IDs de usuarios con acceso al listado de ventas
const USUARIOS_AUTORIZADOS_VENTAS = [
  1367850269,     // TTEST25875
  145164612,      // KODEK
  243957260,      // PRACTILED
  296728610,       // SUONO ARGENTINA
  // 119023482,   // ALLSHOP24
  // 73217706,    // MCCARS
  // 86586336,    // ROTTPARTS
  154503522,      // SPOTCOMPRAS
  529086934,      // TOTO9207212
  182800948,      // ALLPOWER
  104045895,      // FREEACCESORIOS
  2255242312,     // SANUP
  425901767,      // LA ESPUMERIA
  2004876920,     // CATRIEL MERCURIO
  // 522356525,   // BELCORP CHILE
  // 522343464,   // BELCORP COLOMBIA
  // 227892423    // SPRINGWALL
  256324891,      // PILISAR ARGENTINA
  256189964,      // NEWSAN
  2587221833,     // TIENDAMOTOROLAOFICIAL
  175444046,      // MABE COLOMBIA
  189600743,      // GESTIONENERGETICA
  3137842760,     // GANGA HOME
  430009374       // SODASTREAM OFICIAL
];

const drawerWidth = 240;
const mdTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#192a56',
    },
    secondary: {
      main: '#192a56',
    },
    background: {
      default: '#F1F5F9 !important',
      paper: '#ffffff !important',
    },
  },
  typography: {
    fontFamily: 'Poppins, sans-serif',
    h1: {
      fontFamily: 'Poppins, sans-serif',
      fontWeight: 700,
      fontSize: '3.5rem',
    },
    h2: {
      fontFamily: 'Poppins, sans-serif',
      fontWeight: 600,
      fontSize: '3.2rem',
    },
    h3: {
      fontFamily: 'Poppins, DM Sans, sans-serif',
      fontWeight: 400,
      fontSize: '2.5rem',
    },
    h4: {
      fontFamily: 'Poppins, sans-serif',
      fontWeight: 400,
      fontSize: '1.5rem',
    },
    h5: {
      fontFamily: 'Poppins, sans-serif',
      fontWeight: 400,
      fontSize: '1.4rem',
    },
    h6: {
      fontFamily: 'Poppins, sans-serif',
      color: '#353b48',
      fontWeight: 400,
      fontSize: '1.3rem',
    },

    subtitle1: {
      fontFamily: 'Poppins, sans-serif',
      fontWeight: 400,
      fontSize: '1.1rem',
    },
    subtitle2: {
      fontFamily: 'Poppins, sans-serif',
      fontWeight: 400,
      fontSize: '1rem',
    },
    button: {
      fontFamily: 'Poppins, sans-serif',
      fontWeight: 700,
    },
    overline: {
      fontFamily: 'Poppins, sans-serif',
    },
    body1: {
      fontFamily: 'Poppins, sans-serif',
      color: '#2f3640',
      fontWeight: 400,
      fontSize: '0.85rem',
      letterSpacing: '-0.25px',
      //textShadow: '0.2px 0.2px 0.2px rgba(0, 0, 0, 0.25)',
    },
    body2: {
      fontFamily: 'Poppins, sans-serif',
      color: '#192a56',
      fontWeight: 600,
      fontSize: '0.8rem',
    },
    caption: {
      fontFamily: 'Poppins, sans-serif',
    },

  },
  shape: {
    borderRadius: 0,
  },
});
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#ffffff',
    },
    secondary: {
      main: '#17f9ff',
    },
    background: {
      default: '#13121d !important',
      paper: '#272638 !important',
    },
  },
  typography: {
    fontFamily: 'Poppins, sans-serif',
    h1: {
      fontFamily: 'Poppins, sans-serif',
      fontWeight: 700,
      fontSize: '3.5rem',
    },
    h2: {
      fontFamily: 'Poppins, sans-serif',
      fontWeight: 600,
      fontSize: '3.2rem',
    },
    h3: {
      fontFamily: 'Poppins, sans-serif',
      fontWeight: 400,
      fontSize: '2.5rem',
    },
    h4: {
      fontFamily: 'Poppins, sans-serif',
      fontWeight: 400,
      fontSize: '1.2rem',
    },
    h5: {
      fontFamily: 'Poppins, sans-serif',
      fontWeight: 400,
      fontSize: '1.4rem',
    },
    h6: {
      fontFamily: 'Poppins, sans-serif',
      color: '#AAB7B8',
      fontWeight: 400,
      fontSize: '1.3rem',
    },

    subtitle1: {
      fontFamily: 'Poppins, sans-serif',
      fontWeight: 400,
      fontSize: '1.1rem',
    },
    subtitle2: {
      fontFamily: 'Poppins, sans-serif',
      fontWeight: 400,
      fontSize: '1rem',
    },
    button: {
      fontFamily: 'Poppins, sans-serif',
      fontWeight: 700,
    },
    overline: {
      fontFamily: 'Poppins, sans-serif',
    },
    body1: {
      fontFamily: 'Poppins, sans-serif',
      color: '#AAB7B8',
      fontWeight: 400,
      fontSize: '0.85rem',
    },
    body2: {
      fontFamily: 'Poppins, sans-serif',
      color: '#AAB7B8',
      fontWeight: 600,
      fontSize: '0.8rem',
    },
    caption: {
      fontFamily: 'Poppins, sans-serif',
    },
  },
  shape: {
    borderRadius: 0,
  },
});


function DashboardContent() {
  const [open, setOpen] = useState(false);
  const [mostrarPreguntas, setMostrarPreguntas] = useState(false);
  const [mostrarRespuestas_ChatGPT, setMostrarRespuestas_ChatGPT] = useState(false);
  const [mostrarConfiguracion, setMostrarConfiguracion] = useState(false);
  const [mostrarCuenta, setMostrarCuenta] = useState(false);
  const [mostrarDashboard, setMostrarDashboard] = useState(true);
  const [mostrarAppUsers, setMostrarAppUsers] = useState(false);
  const { usuario } = useUsuario();
  const { preguntasPorResponder, setPreguntasPorResponder } = useUsuario();
  const { preguntasRespondidas, setPreguntasRespondidas } = useUsuario();
  const { numNot, setNumNot } = useUsuario();
  const [playSound] = useSound(notificacion);
  // const [soundEnabled, setSoundEnabled] = useState(false);
  const { soundEnabled, setSoundEnabled } = useUsuario();
  const soundEnabledRef = useRef(false);
  const [suscripcion] = useState(usuario.paypal.suscription.status);
  const [userTheme, setUserTheme] = useState(usuario.config.theme);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [mostrarInformePreguntasDetalladas, setMostrarInformePreguntasDetalladas] = useState(false);
  const [mostrarInformePreguntasPorProducto, setMostrarInformePreguntasPorProducto] = useState(false);
  const [mostrarChat, setMostrarChat] = useState(false);
  const [mostrarProductsDocsV2, setMostrarProductsDocsV2] = useState(false);
  const [mostrarVentas, setMostrarVentas] = useState(false);


  useEffect(() => {
    setUserTheme(usuario.config.theme);
  }, [usuario.config.theme]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // 🔧 CARGAR DATOS INICIALES AL MONTAR EL DASHBOARD
  useEffect(() => {
    const cargarDatosIniciales = async () => {
      if (usuario && usuario._id) {
        console.log('📊 Cargando datos iniciales del Dashboard...');
        try {
          // Cargar preguntas por responder
          const preguntasPorResponderRes = await clienteAxios.get(`/obtener-preguntas/por-responder/${usuario._id}`);
          setPreguntasPorResponder(preguntasPorResponderRes.data);
          setNumNot(preguntasPorResponderRes.data.length);
          console.log(`✅ Preguntas por responder cargadas: ${preguntasPorResponderRes.data.length}`);

          // Cargar preguntas respondidas
          const preguntasRespondidasRes = await clienteAxios.get(`/obtener-preguntas/respondidas/${usuario._id}`);
          setPreguntasRespondidas(preguntasRespondidasRes.data);
          console.log(`✅ Preguntas respondidas cargadas: ${preguntasRespondidasRes.data.length}`);
        } catch (error) {
          console.error('❌ Error cargando datos iniciales:', error);
        }
      }
    };

    cargarDatosIniciales();
  }, [usuario._id]); // Se ejecuta cuando el usuario está disponible

  const socketRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => {
      if (socketRef.current) {
        socketRef.current.emit("ping");
      }
    }, 3000); // Enviar cada 3s para mantener viva la conexión.
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!socketRef.current) {
      const userID = usuario._id;
      console.log("Intentando conectar con userId:", userID);
      socketRef.current = io(import.meta.env.VITE_BACKEND_URL, {
        transports: ["websocket"],
        auth: { userId: usuario._id },
      });

      socketRef.current.on("connect", () => {
        console.log("🔗 Conectado al servidor");
      });

      socketRef.current.on('preguntas', (preguntas) => {
        const seller = usuario.mercadolibre.user.user_id;
        console.log("Preguntas:", preguntas);
        // filtrar las preguntas del array de objetos donde el seller_id sea igual al del usuario
        const preguntasFiltradas = preguntas.filter(pregunta => pregunta.seller_id == seller);
        setNumNot(preguntasFiltradas.length);
        console.log("Preguntas filtradas:", preguntasFiltradas);
        setPreguntasPorResponder(preguntasFiltradas);
        if (soundEnabledRef.current) {
          playSound(); // Reproduce el sonido cuando llega una nueva notificación
        }
      });

      socketRef.current.on('respuestas', (answers) => {
        const seller = usuario.mercadolibre.user.user_id;
        console.log("Respuestas:", answers);
        // filtrar las respuestas del array de objetos donde el seller_id sea igual al del usuario
        const respuestas = answers.filter(answer => answer.seller_id === seller);
        console.log("Respuestas filtradas:", respuestas);
        setPreguntasRespondidas(respuestas);
      });

      socketRef.current.on('msg:', (msg) => {
        setNumNot(numNot - 1);
        setPreguntasPorResponder(preguntasPorResponder);
        setPreguntasRespondidas(preguntasRespondidas);
        console.log("Mensaje recibido:", msg);
      });

      socketRef.current.on('connect_error', (err) => {
        console.log(`connect_error due to ${err.message}`);
      });

      socketRef.current.on('disconnect', () => {
        console.log("🔌 Desconectado del servidor");
      });

      // socketRef.current.on('sales', (sales) => {
      //   const seller = usuario.mercadolibre.user.user_id;
      //   // filtrar las ventas del array de objetos donde el seller_id sea igual al del usuario
      //   const ventasFiltradas = sales.filter(sale => sale.seller_id == seller);
      //   console.log("Ventas filtradas:", ventasFiltradas);
      // });
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [usuario._id]);

  const enableSound = () => {
    setSoundEnabled(true);
    playSound(); // Reproduce un sonido para confirmar que está habilitado
    // stop(); // Detiene el sonido inmediatamente
  };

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
  const toggleDrawer = () => {
    setOpen(!open);
  };

  const handleMostrarPreguntas = () => {
    setMostrarAppUsers(false);
    setMostrarConfiguracion(false);
    setMostrarRespuestas_ChatGPT(false);
    setMostrarCuenta(false);
    setMostrarInformePreguntasDetalladas(false);
    setMostrarInformePreguntasPorProducto(false);
    setMostrarChat(false);
    setMostrarDashboard(false);
    setMostrarProductsDocsV2(false);
    setMostrarVentas(false);
    if (suscripcion == 'ACTIVE' || suscripcion == 'TRIAL') {
      setMostrarPreguntas(true);
    }
    else {
      setMostrarPreguntas(false);
      alert("Para acceder a las preguntas por responder, debe tener una suscripción activa");
    }
  };

  const handleMostrarConfiguracion = () => {
    setMostrarAppUsers(false);
    setMostrarPreguntas(false);
    setMostrarRespuestas_ChatGPT(false);
    setMostrarCuenta(false);
    setMostrarInformePreguntasDetalladas(false);
    setMostrarInformePreguntasPorProducto(false);
    setMostrarChat(false);
    setMostrarDashboard(false);
    setMostrarProductsDocsV2(false);
    setMostrarVentas(false);
    if (suscripcion == 'ACTIVE' || suscripcion == 'TRIAL') {
      setMostrarConfiguracion(true);
    }
    else {
      setMostrarConfiguracion(false);
      alert("Para acceder a la configuración de la cuenta, debe tener una suscripción activa");
    }
  };

  const handleMostrarRespuestasChatGPT = () => {
    setMostrarAppUsers(false);
    setMostrarPreguntas(false);
    setMostrarConfiguracion(false);
    setMostrarCuenta(false);
    setMostrarInformePreguntasDetalladas(false);
    setMostrarInformePreguntasPorProducto(false);
    setMostrarChat(false);
    setMostrarDashboard(false);
    setMostrarProductsDocsV2(false);
    setMostrarVentas(false);
    if (suscripcion == 'ACTIVE' || suscripcion == 'TRIAL') {
      setMostrarRespuestas_ChatGPT(true);
    }
    else {
      setMostrarRespuestas_ChatGPT(false);
      alert("Para acceder a las respuestas de ChatGPT, debe tener una suscripción activa");
    }
  };

  const handleMostrarCuenta = () => {
    setMostrarAppUsers(false);
    setMostrarPreguntas(false);
    setMostrarConfiguracion(false);
    setMostrarRespuestas_ChatGPT(false);
    setMostrarInformePreguntasDetalladas(false);
    setMostrarInformePreguntasPorProducto(false);
    setMostrarChat(false);
    setMostrarDashboard(false);
    setMostrarProductsDocsV2(false);
    setMostrarVentas(false);
    setMostrarCuenta(true);
  };

  const handleMostrarDashboard = () => {
    setMostrarAppUsers(false);
    setMostrarPreguntas(false);
    setMostrarConfiguracion(false);
    setMostrarRespuestas_ChatGPT(false);
    setMostrarCuenta(false);
    setMostrarInformePreguntasDetalladas(false);
    setMostrarInformePreguntasPorProducto(false);
    setMostrarChat(false);
    setMostrarProductsDocsV2(false);
    setMostrarVentas(false);
    if (suscripcion == 'ACTIVE' || suscripcion == 'TRIAL') {
      setMostrarDashboard(true);
    }
    else {
      setMostrarDashboard(false);
      alert("Para acceder al dashboard, debe tener una suscripción activa");
    }
  };

  const handleMostrarUsuarios = () => {
    setMostrarPreguntas(false);
    setMostrarConfiguracion(false);
    setMostrarRespuestas_ChatGPT(false);
    setMostrarCuenta(false);
    setMostrarDashboard(false);
    setMostrarInformePreguntasDetalladas(false);
    setMostrarInformePreguntasPorProducto(false);
    setMostrarChat(false);
    setMostrarProductsDocsV2(false);
    setMostrarVentas(false);
    setMostrarAppUsers(true);
  };

  const handleMostrarInformePreguntasDetalladas = () => {
    setMostrarPreguntas(false);
    setMostrarConfiguracion(false);
    setMostrarRespuestas_ChatGPT(false);
    setMostrarCuenta(false);
    setMostrarDashboard(false);
    setMostrarAppUsers(false);
    setMostrarInformePreguntasPorProducto(false);
    setMostrarProductsDocsV2(false);
    setMostrarChat(false);
    setMostrarVentas(false);
    if (suscripcion == 'ACTIVE' || suscripcion == 'TRIAL') {
      setMostrarInformePreguntasDetalladas(true);
    }
    else {
      setMostrarInformePreguntasDetalladas(false);
      alert("Para acceder al informe de preguntas detalladas, debe tener una suscripción activa");
    }
  };

  // const handleMostrarInformePreguntasPorProducto = () => {
  //   setMostrarPreguntas(false);
  //   setMostrarConfiguracion(false);
  //   setMostrarRespuestas_ChatGPT(false);
  //   setMostrarCuenta(false);
  //   setMostrarDashboard(false);
  //   setMostrarAppUsers(false);
  //   setMostrarInformePreguntasDetalladas(false);
  //   setMostrarChat(false);
  //   setMostrarProductsDocsV2(false);
  //   setMostrarVentas(false);
  //   if (suscripcion == 'ACTIVE' || suscripcion == 'TRIAL') {
  //     setMostrarInformePreguntasPorProducto(true);
  //   }
  //   else {
  //     setMostrarInformePreguntasPorProducto(false);
  //     alert("Para acceder al informe de preguntas por producto, debe tener una suscripción activa");
  //   }
  // };

  // const handleMostrarChat = () => {
  //   setMostrarPreguntas(false);
  //   setMostrarConfiguracion(false);
  //   setMostrarRespuestas_ChatGPT(false);
  //   setMostrarCuenta(false);
  //   setMostrarDashboard(false);
  //   setMostrarAppUsers(false);
  //   setMostrarInformePreguntasDetalladas(false);
  //   setMostrarInformePreguntasPorProducto(false);
  //   setMostrarProductsDocsV2(false);
  //   setMostrarVentas(false);
  //   if (suscripcion == 'ACTIVE' || suscripcion == 'TRIAL') {
  //     setMostrarChat(true);
  //   } else {
  //     setMostrarChat(false);
  //     alert("Para acceder al chat, debe tener una suscripción activa");
  //   }
  // };


  const handleMostrarVentas = () => {
    setMostrarPreguntas(false);
    setMostrarConfiguracion(false);
    setMostrarRespuestas_ChatGPT(false);
    setMostrarCuenta(false);
    setMostrarDashboard(false);
    setMostrarAppUsers(false);
    setMostrarInformePreguntasDetalladas(false);
    setMostrarInformePreguntasPorProducto(false);
    setMostrarChat(false);
    setMostrarProductsDocsV2(false);
    if (suscripcion == 'ACTIVE' || suscripcion == 'TRIAL') {
      setMostrarVentas(true);
    }
    else {
      setMostrarVentas(false);
      alert("Para acceder a las ventas, debe tener una suscripción activa");
    }
  }

  const handleMostrarProductsDocsV2 = () => {
    setMostrarPreguntas(false);
    setMostrarConfiguracion(false);
    setMostrarRespuestas_ChatGPT(false);
    setMostrarCuenta(false);
    setMostrarDashboard(false);
    setMostrarAppUsers(false);
    setMostrarInformePreguntasDetalladas(false);
    setMostrarInformePreguntasPorProducto(false);
    setMostrarChat(false);
    setMostrarVentas(false);
    if (suscripcion == 'ACTIVE' || suscripcion == 'TRIAL') {
      setMostrarProductsDocsV2(true);
    }
    else {
      setMostrarProductsDocsV2(false);
      alert("Para acceder a los documentos de productos, debe tener una suscripción activa");
    }
  }


  return (
    <ThemeProvider theme={userTheme == 'light' ? mdTheme : darkTheme}>
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        {/* Barra Principal */}
        <AppBar position="absolute" open={open} >
          <Toolbar sx={{ pr: '24px' }}>
            <IconButton
              edge="start"
              aria-label="open drawer"
              onClick={toggleDrawer}
              sx={{
                color: userTheme == 'light' ? 'primary' : '#ffffff',
                marginRight: '36px',
                ...(open && { display: 'none' }),
              }}
            >
              <MenuIcon />
            </IconButton>
            <img src="https://img.auctiva.com/imgdata/1/5/5/1/4/3/4/webimg/1135276689_o.png" alt="logo" border="0" width="50" height="50" />
            <Typography component="h1" variant="h4" noWrap sx={{ flexGrow: 1, fontWeight: 600, letterSpacing: '0,35px', paddingLeft: 1 }}>
              {isMobile ? null : ''}
            </Typography>
            <IconButton onClick={handleMostrarPreguntas} sx={{ color: userTheme == 'light' ? 'primary' : '#ffffff' }}>
              <Typography
                variant="body2"
                color={userTheme == 'light' ? 'primary' : '#ffffff'}
                noWrap
                sx={{ flexGrow: 1 }}
              >
                Preguntas para Responder
              </Typography>
              <Badge badgeContent={numNot} color={numNot > 0 ? 'error' : 'primary'}>
                <NotificationsIcon />
              </Badge>
            </IconButton>
          </Toolbar>
        </AppBar>

        {/* Barra Lateral */}
        <Drawer variant="permanent" open={open}>
          <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', px: [1] }}>
            {/* Botón Toggle */}
            <IconButton
              onClick={toggleDrawer}
              sx={{
                color: userTheme == 'light' ? '#192a56' : '#ffffff',
              }}>
              <ChevronLeftIcon />
            </IconButton>
          </Toolbar>

          <Divider />
          <List component="nav">

            <ListItemButton onClick={handleMostrarDashboard}>
              <ListItemIcon>
                <DashboardIcon sx={{ color: userTheme == 'light' ? '#192a56' : '#FFFFFF' }} />
              </ListItemIcon>
              <ListItemText primary="Dashboard" />
            </ListItemButton>

            <ListItemButton onClick={handleMostrarPreguntas}>
              <ListItemIcon>
                <EditNotificationsIcon sx={{ color: userTheme == 'light' ? '#192a56' : '#FFFFFF' }} />
              </ListItemIcon>
              <ListItemText primary="Preguntas" />
            </ListItemButton>

            <ListItemButton onClick={handleMostrarRespuestasChatGPT}>
              <ListItemIcon>
                <SmartToyIcon sx={{ color: userTheme == 'light' ? '#192a56' : '#FFFFFF' }} />
              </ListItemIcon>
              <ListItemText primary="Respuesta IA" />
            </ListItemButton>

            {/* <ListItemButton onClick={handleMostrarChat}>
              <ListItemIcon>
                <QuestionAnswerIcon sx={{ color: userTheme == 'light' ? '#192a56' : '#FFFFFF' }} />
              </ListItemIcon>
              <ListItemText primary="Mensajes" />
            </ListItemButton> */}

            {/* Mostrar el menú de documentos a los usuarios autorizados */}
            {USUARIOS_AUTORIZADOS_SUBIDA_DOCUMENTOS.includes(usuario.mercadolibre.user.user_id) ? (
              <>
                <Divider />
                <ListSubheader component="div" inset sx={{ color: "primary.main" }}>
                  Documentos IA
                </ListSubheader>
                {/* <ListItemButton onClick={handleMostrarProductsDocs}>
                  <ListItemIcon>
                    <DescriptionIcon sx={{ color: userTheme == 'light' ? '#192a56' : '#FFFFFF' }} />
                  </ListItemIcon>
                  <ListItemText primary="Documentos" />
                </ListItemButton> */}

                <ListItemButton onClick={handleMostrarProductsDocsV2}>
                  <ListItemIcon>
                    <PostAddIcon sx={{ color: userTheme == 'light' ? '#192a56' : '#FFFFFF' }} />
                  </ListItemIcon>
                  <ListItemText primary="Documentos V2" />
                </ListItemButton>
              </>
            ) : null}

            {/* Mostrar el menú de Ventas a los usuarios autorizados */}
            {USUARIOS_AUTORIZADOS_VENTAS.includes(usuario.mercadolibre.user.user_id) ? (
              <>
                <Divider />
                <ListSubheader component="div" inset sx={{ color: "primary.main" }}>
                  Ventas
                </ListSubheader>
                <ListItemButton onClick={handleMostrarVentas}>
                  <ListItemIcon>
                    <ShoppingCartIcon sx={{ color: userTheme == 'light' ? '#192a56' : '#FFFFFF' }} />
                  </ListItemIcon>
                  <ListItemText primary="Ventas" />
                </ListItemButton>
              </>
            ) : null}

            <Divider />

            <ListSubheader component="div" inset sx={{ color: "primary.main" }}>
              Informes
            </ListSubheader>
            <ListItemButton onClick={handleMostrarInformePreguntasDetalladas} >
              <ListItemIcon>
                <AssessmentIcon sx={{ color: userTheme == 'light' ? '#192a56' : '#FFFFFF' }} />
              </ListItemIcon>
              <ListItemText primary="Preguntas Detalladas" />
            </ListItemButton>

            {/* <ListItemButton onClick={handleMostrarInformePreguntasPorProducto} >
              <ListItemIcon>
                <InsertDriveFileIcon sx={{ color: userTheme == 'light' ? '#192a56' : '#FFFFFF' }} />
              </ListItemIcon>
              <ListItemText primary="Preguntas por Producto" />
            </ListItemButton> */}


            <Divider />
            <ListSubheader component="div" inset sx={{ color: "primary.main" }}>
              Configuración
            </ListSubheader>

            <ListItemButton onClick={handleMostrarConfiguracion}  >
              <ListItemIcon>
                <SettingsIcon sx={{ color: userTheme == 'light' ? '#192a56' : '#FFFFFF' }} />
              </ListItemIcon >
              <ListItemText primary="Ajustes" />
            </ListItemButton>

            <ListItemButton onClick={handleMostrarCuenta}  >
              <ListItemIcon>
                <AccountBoxIcon sx={{ color: userTheme == 'light' ? '#192a56' : '#FFFFFF' }} />
              </ListItemIcon>
              <ListItemText primary="Mi Cuenta" />
            </ListItemButton>

            {usuario.appUsers.length == 0 || usuario.appUsers[0].rol == "Admin" ?
              <ListItemButton onClick={handleMostrarUsuarios}  >
                <ListItemIcon>
                  <GroupAddIcon sx={{ color: userTheme == 'light' ? '#192a56' : '#FFFFFF' }} />
                </ListItemIcon>
                <ListItemText primary="Usuarios" />
              </ListItemButton>
              : null
            }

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
          {!soundEnabled && (
            <Container maxWidth="xl" sx={{ mt: 2, mb: 1 }}>
              <Button variant="contained" color="primary" onClick={enableSound}>
                Habilitar Sonido de Notificaciones
              </Button>
            </Container>
          )}
          {mostrarPreguntas ? <MostrarPreguntas /> :
            mostrarConfiguracion ? <MostrarConfiguracion /> :
              mostrarRespuestas_ChatGPT ? <RespuestasChatGPT /> :
                mostrarCuenta ? <CuentaUsuario /> :
                  mostrarAppUsers ? <AppUsers /> :
                    mostrarInformePreguntasDetalladas ? <PreguntasDetalladas /> :
                      mostrarInformePreguntasPorProducto ? <PreguntasPorProducto /> :
                        mostrarChat ? <Chat /> :
                            mostrarProductsDocsV2 ? <MostrarProductsDocsV2 /> :
                            mostrarVentas ? <MostrarVentas /> :
                              mostrarDashboard ?
                                <Container maxWidth="xl" sx={{ mt: 2, mb: 1 }}>
                                  <Grid container spacing={2}>
                                    {/* Chart */}
                                    <Grid item xs={12}>
                                      <Chart />
                                    </Grid>

                                    {/* Título */}
                                    <Grid item xs={12}>
                                      <Typography
                                        variant={isMobile ? 'body1' : 'h6'}
                                        color="primary"
                                        fontWeight={700}
                                        gutterBottom mt={2}>
                                        Tiempos de Respuesta Promedios:
                                      </Typography>
                                    </Grid>



                                    <Grid item xs={6} md={4} lg={3}>
                                      <Paper
                                        sx={{
                                          p: 1,
                                          display: 'flex',
                                          flexDirection: 'column',
                                          height: 200,
                                        }}
                                      >
                                        <MetricsResponseTotal />
                                      </Paper>
                                    </Grid>

                                    <Grid item xs={6} md={4} lg={3}>
                                      <Paper
                                        sx={{
                                          p: 1,
                                          display: 'flex',
                                          flexDirection: 'column',
                                          height: 200,
                                        }}
                                      >
                                        <MetricsResponseWorkingHours />
                                      </Paper>
                                    </Grid>

                                    <Grid item xs={6} md={4} lg={3}>
                                      <Paper
                                        sx={{
                                          p: 1,
                                          display: 'flex',
                                          flexDirection: 'column',
                                          height: 200,
                                        }}
                                      >
                                        <MetricsResponseNworkingHours />
                                      </Paper>
                                    </Grid>

                                    <Grid item xs={6} md={4} lg={3}>
                                      <Paper
                                        sx={{
                                          p: 1,
                                          display: 'flex',
                                          flexDirection: 'column',
                                          height: 200,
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