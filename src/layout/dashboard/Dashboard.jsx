import { useEffect, useState, useRef } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { styled, useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import MuiDrawer from '@mui/material/Drawer';
import Box from '@mui/material/Box';
import MuiAppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import List from '@mui/material/List';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Badge from '@mui/material/Badge';
import Tooltip from '@mui/material/Tooltip';
import Avatar from '@mui/material/Avatar';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import NotificationsIcon from '@mui/icons-material/Notifications';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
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
import PostAddIcon from '@mui/icons-material/PostAdd';
import LogoutIcon from '@mui/icons-material/Logout';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { io } from 'socket.io-client';
import useUsuario from '../../hooks/useUsuario';
import useSound from 'use-sound';
import notificacion from '../../assets/notification-begin.mp3';
import clienteAxios from '../../config/axios';
import OnboardingTour from '../../components/OnboardingTour';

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

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== 'isMobile',
})(({ theme, open, isMobile }) => ({
  zIndex: theme.zIndex.drawer + 1,
  backgroundColor: theme.palette.background.paper,
  color: theme.palette.text.primary,
  boxShadow: 'none',
  borderBottom: '1px solid',
  borderBottomColor: theme.palette.divider,
  transition: theme.transitions.create(['width', 'margin'], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(!isMobile && open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(['width', 'margin'], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'isMobile' })(
  ({ theme, open, isMobile }) => ({
    '& .MuiDrawer-paper': {
      ...(!isMobile && { position: 'relative' }),
      whiteSpace: 'nowrap',
      width: drawerWidth,
      transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
      }),
      boxSizing: 'border-box',
      ...(!isMobile && !open && {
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

const SECTION_TITLES = {
  '/app': 'Dashboard',
  '/app/preguntas': 'Preguntas por Responder',
  '/app/respuestas': 'Respuesta IA',
  '/app/documentos': 'Documentos IA',
  '/app/ventas': 'Ventas',
  '/app/informes': 'Informes',
  '/app/configuracion': 'Configuración',
  '/app/cuenta': 'Mi Cuenta',
  '/app/usuarios': 'Usuarios',
  '/app/suscripcion-exitosa': 'Suscripción',
};

// IDs de usuarios con marca blanca: no se muestra "YoBot" en la UI
const WHITE_LABEL_IDS = new Set([
  // Lista original
  1367850269, 145164612, 2004876920, 522356525,
  // specificUserIds (Chart.jsx)
  425901767, 312330654, 227892423, 256324891,
  256189964, 2587221833, 189600743, 430009374,
]);

function DashboardContent() {
  const [open, setOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [tourRun, setTourRun] = useState(false);
  const { usuario, setUsuario } = useUsuario();

  // Detectar si el usuario actual es un AppUser (token.id2) o usuario ML (token.id)
  const isAppUser = (() => {
    try {
      const jwt = localStorage.getItem('token');
      const decoded = JSON.parse(atob(jwt.split('.')[1]));
      return Boolean(decoded.id2);
    } catch (_) {
      return false;
    }
  })();

  // Arrancar el tour automáticamente la primera vez que el usuario ingresa
  useEffect(() => {
    if (usuario?._id) {
      const visto = localStorage.getItem(`onboarding_${usuario._id}`);
      if (!visto) {
        const timer = setTimeout(() => setTourRun(true), 1000);
        return () => clearTimeout(timer);
      }
    }
  }, [usuario?._id]);
  const { preguntasPorResponder, setPreguntasPorResponder } = useUsuario();
  const { preguntasRespondidas, setPreguntasRespondidas } = useUsuario();
  const { numNot, setNumNot } = useUsuario();
  const [playSound] = useSound(notificacion);
  const { soundEnabled, setSoundEnabled } = useUsuario();
  const soundEnabledRef = useRef(false);
  const suscripcion = usuario.paypal?.suscription?.status;
  const [userTheme, setUserTheme] = useState(usuario.config.theme);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  const location = useLocation();
  const isWhiteLabel = WHITE_LABEL_IDS.has(usuario?.mercadolibre?.user?.user_id);
  const pageTitle = SECTION_TITLES[location.pathname] ?? (isWhiteLabel ? 'Panel' : 'Yobot');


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

  const toggleDrawer = () => {
    setOpen(!open);
  };

  const menuOpen = Boolean(anchorEl);
  const handleOpenMenu = (e) => setAnchorEl(e.currentTarget);
  const handleCloseMenu = () => setAnchorEl(null);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUsuario({});
    navigate('/app/login');
  };

  const handleNav = (path) => {
    navigate(path);
    if (isMobile) setOpen(false);
  };

  const handleNavSub = (path) => {
    if (suscripcion === 'ACTIVE' || suscripcion === 'TRIAL') {
      navigate(path);
      if (isMobile) setOpen(false);
    } else {
      alert('Para acceder a esta sección, debe tener una suscripción activa');
    }
  };

  const toggleTheme = async () => {
    const newTheme = userTheme === 'dark' ? 'light' : 'dark';
    setUserTheme(newTheme);
    try {
      const { data } = await clienteAxios.put(`/configuracion/theme/${usuario._id}`, { theme: newTheme });
      setUsuario((prev) => ({ ...prev, config: { ...prev.config, theme: data.config.theme } }));
    } catch (error) {
      console.error('Error al cambiar el tema:', error);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <Box sx={{ display: 'flex' }}>
      {/* Barra Principal */}
      <AppBar position="absolute" open={open} isMobile={isMobile}>
        <Toolbar sx={{ pr: '24px' }}>
          <IconButton
            edge="start"
            aria-label="open drawer"
            onClick={toggleDrawer}
            sx={{ color: 'inherit', marginRight: '36px', ...(open && !isMobile && { display: 'none' }) }}
          >
            <MenuIcon />
          </IconButton>

          <Box data-tour="bienvenida" sx={{ flexGrow: 1, display: 'flex', alignItems: 'baseline', gap: 1.5, overflow: 'hidden' }}>
            <Typography component="h1" variant="h6" noWrap sx={{ fontWeight: 600, flexShrink: 0 }}>
              {pageTitle}
            </Typography>
            {location.pathname === '/app' && usuario?.mercadolibre?.user?.nickname && (
              <Typography variant="body2" noWrap color="inherit" sx={{ opacity: 0.65, display: { xs: 'none', sm: 'block' } }}>
                {isWhiteLabel
                  ? `Hola, ${usuario.mercadolibre.user.nickname}`
                  : `Bienvenido a YoBot, ${usuario.mercadolibre.user.nickname}`}
              </Typography>
            )}
          </Box>

          {!soundEnabled && (
            <Tooltip title="Habilitar sonido de notificaciones">
              <IconButton onClick={enableSound} sx={{ color: 'inherit', ml: 0.5 }}>
                <VolumeOffIcon />
              </IconButton>
            </Tooltip>
          )}

          <IconButton data-tour="notificaciones" onClick={() => handleNavSub('/app/preguntas')} sx={{ color: 'inherit' }}>
            <Badge badgeContent={numNot} color={numNot > 0 ? 'error' : 'default'}>
              <NotificationsIcon />
            </Badge>
          </IconButton>

          <Tooltip title={userTheme === 'dark' ? 'Modo claro' : 'Modo oscuro'}>
            <IconButton onClick={toggleTheme} sx={{ color: 'inherit', ml: 1 }}>
              {userTheme === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
            </IconButton>
          </Tooltip>

          <Box
            sx={{ display: 'flex', alignItems: 'center', ml: 1.5, gap: 1, cursor: 'pointer' }}
            onClick={handleOpenMenu}
            aria-label="menu de usuario"
          >
            <Avatar sx={{ bgcolor: 'primary.dark', width: 32, height: 32, fontSize: '0.85rem' }}>
              {usuario.nombre?.charAt(0)?.toUpperCase() ?? 'U'}
            </Avatar>
            {!isMobile && (
              <Typography variant="body2" noWrap sx={{ maxWidth: 140 }}>
                {usuario.nombre}
              </Typography>
            )}
          </Box>

          <Menu
            anchorEl={anchorEl}
            open={menuOpen}
            onClose={handleCloseMenu}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            PaperProps={{ sx: { mt: 1, minWidth: 200 } }}
          >
            <Box sx={{ px: 2, py: 1.5 }}>
              <Typography variant="subtitle2" fontWeight={600} noWrap>
                {usuario.nombre || usuario.mercadolibre?.user?.nickname || 'Usuario'}
              </Typography>
              {usuario.email && (
                <Typography variant="caption" color="text.secondary" noWrap display="block">
                  {usuario.email}
                </Typography>
              )}
            </Box>
            <Divider />
            <MenuItem onClick={() => { handleNav('/app/cuenta'); handleCloseMenu(); }}>
              <ListItemIcon><AccountBoxIcon fontSize="small" /></ListItemIcon>
              <ListItemText>Mi Cuenta</ListItemText>
            </MenuItem>
            {isAppUser && (
              <>
                <Divider />
                <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                  <ListItemIcon><LogoutIcon fontSize="small" sx={{ color: 'error.main' }} /></ListItemIcon>
                  <ListItemText>Cerrar Sesión</ListItemText>
                </MenuItem>
              </>
            )}
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Barra Lateral */}
      <Drawer
        isMobile={isMobile}
        variant={isMobile ? 'temporary' : 'permanent'}
        open={open}
        onClose={() => setOpen(false)}
        ModalProps={{ keepMounted: true }}
      >
        <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', px: [1] }}>
          <IconButton onClick={toggleDrawer} sx={{ color: 'inherit' }}>
            <ChevronLeftIcon />
          </IconButton>
        </Toolbar>

        <Divider />
        <List component="nav" sx={{ px: 0.5 }}>

          <ListItemButton data-tour="nav-dashboard" selected={isActive('/app')} onClick={() => handleNavSub('/app')}>
            <ListItemIcon>
              <DashboardIcon color={isActive('/app') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Dashboard" />
          </ListItemButton>

          <ListItemButton data-tour="nav-preguntas" selected={isActive('/app/preguntas')} onClick={() => handleNavSub('/app/preguntas')}>
            <ListItemIcon>
              <EditNotificationsIcon color={isActive('/app/preguntas') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Preguntas" />
          </ListItemButton>

          <ListItemButton data-tour="nav-respuestas" selected={isActive('/app/respuestas')} onClick={() => handleNavSub('/app/respuestas')}>
            <ListItemIcon>
              <SmartToyIcon color={isActive('/app/respuestas') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Respuesta IA" />
          </ListItemButton>

          {/* Mostrar el menú de documentos a los usuarios autorizados */}
          {USUARIOS_AUTORIZADOS_SUBIDA_DOCUMENTOS.includes(usuario.mercadolibre.user.user_id) ? (
            <>
              <Divider sx={{ my: 0.5 }} />
              <ListSubheader component="div" inset sx={{ color: 'primary.main', lineHeight: '32px' }}>
                Documentos IA
              </ListSubheader>
              <ListItemButton selected={isActive('/app/documentos')} onClick={() => handleNavSub('/app/documentos')}>
                <ListItemIcon>
                  <PostAddIcon color={isActive('/app/documentos') ? 'primary' : 'inherit'} />
                </ListItemIcon>
                <ListItemText primary="Documentos V2" />
              </ListItemButton>
            </>
          ) : null}

          {/* Mostrar el menú de Ventas a los usuarios autorizados */}
          {USUARIOS_AUTORIZADOS_VENTAS.includes(usuario.mercadolibre.user.user_id) ? (
            <>
              <Divider sx={{ my: 0.5 }} />
              <ListSubheader component="div" inset sx={{ color: 'primary.main', lineHeight: '32px' }}>
                Ventas
              </ListSubheader>
              <ListItemButton selected={isActive('/app/ventas')} onClick={() => handleNavSub('/app/ventas')}>
                <ListItemIcon>
                  <ShoppingCartIcon color={isActive('/app/ventas') ? 'primary' : 'inherit'} />
                </ListItemIcon>
                <ListItemText primary="Ventas" />
              </ListItemButton>
            </>
          ) : null}

          <Divider sx={{ my: 0.5 }} />
          <ListSubheader component="div" inset sx={{ color: 'primary.main', lineHeight: '32px' }}>
            Informes
          </ListSubheader>
          <ListItemButton selected={isActive('/app/informes')} onClick={() => handleNavSub('/app/informes')}>
            <ListItemIcon>
              <AssessmentIcon color={isActive('/app/informes') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Preguntas Detalladas" />
          </ListItemButton>

          <Divider sx={{ my: 0.5 }} />
          <ListSubheader component="div" inset sx={{ color: 'primary.main', lineHeight: '32px' }}>
            Configuración
          </ListSubheader>

          <ListItemButton data-tour="nav-configuracion" selected={isActive('/app/configuracion')} onClick={() => handleNavSub('/app/configuracion')}>
            <ListItemIcon>
              <SettingsIcon color={isActive('/app/configuracion') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Ajustes" />
          </ListItemButton>

          <ListItemButton selected={isActive('/app/cuenta')} onClick={() => handleNav('/app/cuenta')}>
            <ListItemIcon>
              <AccountBoxIcon color={isActive('/app/cuenta') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Mi Cuenta" />
          </ListItemButton>

          {usuario.appUsers.length == 0 || usuario.appUsers[0].rol == 'Admin' ? (
            <ListItemButton selected={isActive('/app/usuarios')} onClick={() => handleNav('/app/usuarios')}>
              <ListItemIcon>
                <GroupAddIcon color={isActive('/app/usuarios') ? 'primary' : 'inherit'} />
              </ListItemIcon>
              <ListItemText primary="Usuarios" />
            </ListItemButton>
          ) : null}

          <Divider sx={{ my: 0.5 }} />
          <Tooltip title="Tour de ayuda" placement="right">
            <ListItemButton onClick={() => {
              // Si el tour ya corrió, resetearlo: apagar y prender
              setTourRun(false);
              setTimeout(() => setTourRun(true), 50);
            }}>
              <ListItemIcon>
                <HelpOutlineIcon />
              </ListItemIcon>
              <ListItemText primary="Ayuda" />
            </ListItemButton>
          </Tooltip>
        </List>
      </Drawer>

      <OnboardingTour
        run={tourRun}
        setRun={setTourRun}
      />

      <Box component="main" sx={{ flexGrow: 1, height: '100vh', overflow: 'auto' }}>
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}

export default function Dashboard() {
  return <DashboardContent />;
}