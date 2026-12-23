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
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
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
import ChatIcon from '@mui/icons-material/Chat';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import LockIcon from '@mui/icons-material/Lock';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import AnnouncementIcon from '@mui/icons-material/Announcement';
import { hasAccess } from '../../utils/planUtils';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { io } from 'socket.io-client';
import useResincronizar from '../../hooks/useResincronizar';
import useUsuario from '../../hooks/useUsuario';
import useSound from 'use-sound';
import notificacion from '../../assets/notification-begin.mp3';
import clienteAxios from '../../config/axios';
import OnboardingTour from '../../components/OnboardingTour';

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
      // height relativa al contenedor flex padre (que ocupa 100% del viewport)
      // overflow-y auto para que la lista scrollee cuando no entra en pantalla
      ...(!isMobile && { height: '100%', overflowY: 'auto', overflowX: 'hidden' }),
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
          width: theme.spacing(8),
        },
      }),
    },
  }),
);

const SECTION_TITLES = {
  '/app': 'Dashboard',
  '/app/preguntas': 'Preguntas por Responder',
  '/app/preguntas-pre-venta': 'Preguntas Pre-Venta',
  '/app/mensajes-post-venta': 'Mensajes Post-Venta',
  '/app/respuestas': 'Respuesta IA',
  '/app/documentos': 'Entrenar',
  '/app/ventas': 'Ventas',
  '/app/informes': 'Informes',
  '/app/mejorar-publicaciones': 'Mejorar Publicaciones',
  '/app/reclamos': 'Reclamos',
  '/app/configuracion': 'Configuración',
  '/app/cuenta': 'Mi Cuenta',
  '/app/usuarios': 'Usuarios',
  '/app/suscripcion-exitosa': 'Suscripción',
};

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

  const tienePermiso = (permiso) => {
    if (!isAppUser) return true;
    const appUser = usuario?.appUsers;
    if (!appUser) return true;
    if (appUser.rol === 'Admin') return true;
    if ((appUser.permisos || []).length === 0) return true;
    return (appUser.permisos || []).includes(permiso);
  };

  // Arrancar el tour automaticamente solo la primera vez
  useEffect(() => {
    if (usuario?._id) {
      const visto = localStorage.getItem(`onboarding_${usuario._id}`);
      if (!visto) {
        localStorage.setItem(`onboarding_${usuario._id}`, 'done');
        const timer = setTimeout(() => setTourRun(true), 1000);
        return () => clearTimeout(timer);
      }
    }
  }, [usuario?._id]);
  const { setPreguntasPorResponder } = useUsuario();
  const { setPreguntasRespondidas } = useUsuario();
  const { numNot, setNumNot } = useUsuario();
  const [playSound] = useSound(notificacion);
  const { soundEnabled, setSoundEnabled } = useUsuario();
  const { numPostVentaNot, setNumPostVentaNot } = useUsuario();
  const { numClaimsPending, setNumClaimsPending } = useUsuario();
  const soundEnabledRef = useRef(false);
  const prevNumNotRef = useRef(0);
  const postVentaPacksRef = useRef(new Set());
  // seller_id de ML sin cerrar sobre `usuario` (evita stale closure en handlers del socket).
  const sellerIdRef = useRef(null);
  const [userTheme, setUserTheme] = useState(usuario.config.theme);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  const location = useLocation();
  const pageTitle = SECTION_TITLES[location.pathname] ?? 'Yobot';


  useEffect(() => {
    setUserTheme(usuario.config.theme);
  }, [usuario.config.theme]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    sellerIdRef.current = usuario?.mercadolibre?.user?.user_id ?? null;
  }, [usuario?.mercadolibre?.user?.user_id]);

  useEffect(() => {
    if (!tienePermiso('reclamos:ver') || !hasAccess(usuario, 'MAX')) return;
    const fetchClaimsPending = async () => {
      try {
        const sellerId = usuario?.mercadolibre?.user?.user_id;
        if (!sellerId) return;
        const token = localStorage.getItem('token');
        const { data } = await clienteAxios.get(`/claims/${sellerId}/pending-count`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setNumClaimsPending(data?.count || 0);
      } catch { /* ignore */ }
    };
    fetchClaimsPending();
    const interval = setInterval(fetchClaimsPending, 60000);
    return () => clearInterval(interval);
  }, [usuario?.mercadolibre?.user?.user_id]);

  // 🔧 CARGAR DATOS INICIALES AL MONTAR EL DASHBOARD
  const cargarDatosIniciales = async () => {
    if (usuario && usuario._id) {
      console.log('📊 Cargando datos iniciales del Dashboard...');
      try {
        // Cargar preguntas por responder
        const preguntasPorResponderRes = await clienteAxios.get(`/obtener-preguntas/por-responder/${usuario._id}`);
        setPreguntasPorResponder(preguntasPorResponderRes.data);
        setNumNot(preguntasPorResponderRes.data.length);
        prevNumNotRef.current = preguntasPorResponderRes.data.length;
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

  useEffect(() => {
    cargarDatosIniciales();
  }, [usuario._id]); // Se ejecuta cuando el usuario está disponible

  // Recupera lo perdido durante una desconexión. Actualiza el contexto, así que cubre también PreguntasPreVenta.
  const vincularSocket = useResincronizar(cargarDatosIniciales);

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
    // No conectar sin usuario cargado: evita handshake con userId undefined (rechazado por el backend)
    // y garantiza reconexión con el _id real cuando el perfil termina de cargar.
    if (!usuario?._id) return;

    // Si cambió la cuenta, descartar el socket anterior antes de crear el nuevo.
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }

    const userID = usuario._id;
    console.log("Intentando conectar con userId:", userID);
    socketRef.current = io(import.meta.env.VITE_BACKEND_URL, {
      transports: ["websocket"],
      auth: { userId: userID },
    });
    vincularSocket(socketRef.current);

    socketRef.current.on("connect", () => {
      console.log("🔗 Conectado al servidor");
    });

    socketRef.current.on('preguntas', (preguntas) => {
      if (!Array.isArray(preguntas)) return;
      const seller = sellerIdRef.current;
      if (seller == null) return;
      const preguntasFiltradas = preguntas.filter(pregunta => String(pregunta.seller_id) === String(seller));
      const nuevoNumNot = preguntasFiltradas.length;
      const preguntasRequierenHumano = preguntasFiltradas.filter(
        p => p.answer?.status !== 'pending_delayed_response'
      );
      const nuevoNumHumano = preguntasRequierenHumano.length;
      setNumNot(nuevoNumNot);
      setPreguntasPorResponder(preguntasFiltradas);
      if (soundEnabledRef.current && nuevoNumHumano > prevNumNotRef.current) {
        playSound();
      }
      prevNumNotRef.current = nuevoNumHumano;
    });

    socketRef.current.on('respuestas', (answers) => {
      // El bridge puede emitir un objeto suelto en vez de array: normalizar.
      const arr = Array.isArray(answers) ? answers : [answers];
      const seller = sellerIdRef.current;
      if (seller == null) return;
      const respuestas = arr.filter(answer => answer && String(answer.seller_id) === String(seller));
      setPreguntasRespondidas(respuestas);
    });

    socketRef.current.on('msgPostVenta', (data) => {
      const key = data.buyer_id || data.pack_id;
      if (key && !postVentaPacksRef.current.has(key)) {
        postVentaPacksRef.current.add(key);
        setNumPostVentaNot(prev => prev + 1);
      }
    });

    socketRef.current.on('postventa-handoff', () => {
      setNumPostVentaNot(prev => prev + 1);
    });

    socketRef.current.on('postventa-claim', () => {
      setNumPostVentaNot(prev => prev + 1);
    });

    socketRef.current.on('postventa-mensajeria-bloqueada', () => {
      setNumPostVentaNot(prev => prev + 1);
    });

    socketRef.current.on('connect_error', (err) => {
      console.log(`connect_error due to ${err.message}`);
    });

    socketRef.current.on('disconnect', () => {
      console.log("🔌 Desconectado del servidor");
    });

    // socketRef.current.on('sales', (sales) => {
    //   const seller = sellerIdRef.current;
    //   // filtrar las ventas del array de objetos donde el seller_id sea igual al del usuario
    //   const ventasFiltradas = sales.filter(sale => sale.seller_id == seller);
    //   console.log("Ventas filtradas:", ventasFiltradas);
    // });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [usuario._id]);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    localStorage.setItem('yobot_sound', String(next));
    if (next) playSound();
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
    // Recarga completa para limpiar todo el estado global
    // (preguntas, badges, socket) de la sesión anterior
    window.location.href = '/app/login';
  };

  const handleNav = (path) => {
    navigate(path);
    if (isMobile) setOpen(false);
  };

  const handleNavSub = (path) => {
    navigate(path);
    if (isMobile) setOpen(false);
  };

  const toggleTheme = async () => {
    const newTheme = userTheme === 'dark' ? 'light' : 'dark';
    const prevTheme = userTheme;

    // Actualizar optimistamente: cambiar tema de inmediato sin esperar la API
    setUserTheme(newTheme);
    setUsuario((prev) => ({ ...prev, config: { ...prev.config, theme: newTheme } }));
    localStorage.setItem('yobot_theme', newTheme);

    try {
      await clienteAxios.put(`/configuracion/theme/${usuario._id}`, { theme: newTheme });
    } catch (error) {
      console.error('Error al cambiar el tema:', error);
      // Revertir si falla
      setUserTheme(prevTheme);
      setUsuario((prev) => ({ ...prev, config: { ...prev.config, theme: prevTheme } }));
      localStorage.setItem('yobot_theme', prevTheme);
    }
  };

  const isActive = (path) => {
    if (path === '/app') return location.pathname === '/app';
    return location.pathname.startsWith(path);
  };

  return (
    <Box sx={{ display: 'flex', height: '100%' }}>
      {/* Barra Principal */}
      <AppBar position="fixed" open={open} isMobile={isMobile}>
        <Toolbar sx={{ pr: '20px', minHeight: { xs: 48, sm: 52 } }}>
          <IconButton
            edge="start"
            size="small"
            aria-label="open drawer"
            onClick={toggleDrawer}
            sx={{ color: 'inherit', marginRight: '28px', ...(open && !isMobile && { display: 'none' }) }}
          >
            <MenuIcon />
          </IconButton>

          <Box data-tour="bienvenida" sx={{ flexGrow: 1, display: 'flex', alignItems: 'baseline', gap: 1.5, overflow: 'hidden' }}>
            <Typography component="h1" variant="h6" noWrap sx={{ fontWeight: 600, flexShrink: 0, fontSize: '1.1rem' }}>
              {pageTitle}
            </Typography>
            {location.pathname === '/app' && usuario?.mercadolibre?.user?.nickname && (
              <Typography variant="body2" noWrap color="inherit" sx={{ opacity: 0.65, display: { xs: 'none', sm: 'block' }, fontSize: '0.78rem' }}>
                {[1367850269, 145164612, 425901767, 2004876920, 522356525].includes(usuario.mercadolibre.user.user_id)
                  ? `Hola, ${usuario.mercadolibre.user.nickname}`
                  : `Bienvenido a YoBot, ${usuario.mercadolibre.user.nickname}`}
              </Typography>
            )}
          </Box>

          {!usuario.config?.chatGPTEnabled && (
            <Tooltip title={soundEnabled ? 'Silenciar notificaciones' : 'Habilitar sonido de notificaciones'}>
              <IconButton size="small" onClick={toggleSound} sx={{ color: 'inherit', ml: 0.5 }}>
                {soundEnabled ? <VolumeUpIcon /> : <VolumeOffIcon />}
              </IconButton>
            </Tooltip>
          )}

          <Tooltip title="Preguntas pre-venta pendientes">
            <IconButton size="small" data-tour="notificaciones" onClick={() => handleNavSub('/app/preguntas-pre-venta')} sx={{ color: 'inherit' }}>
              <Badge badgeContent={numNot} color={numNot > 0 ? 'error' : 'default'}>
                <ChatIcon />
              </Badge>
            </IconButton>
          </Tooltip>

          <Tooltip title="Mensajes post-venta pendientes">
            <IconButton size="small" data-tour="notificaciones-postventa" onClick={() => handleNavSub('/app/mensajes-post-venta')} sx={{ color: 'inherit' }}>
              <Badge badgeContent={numPostVentaNot} color={numPostVentaNot > 0 ? 'error' : 'default'}>
                <QuestionAnswerIcon />
              </Badge>
            </IconButton>
          </Tooltip>

          {tienePermiso('reclamos:ver') && hasAccess(usuario, 'MAX') && (
          <Tooltip title="Acciones de agente pendientes">
            <IconButton size="small" onClick={() => handleNav('/app/reclamos')} sx={{ color: 'inherit' }}>
              <Badge badgeContent={numClaimsPending} color="error" invisible={numClaimsPending === 0}>
                <AnnouncementIcon />
              </Badge>
            </IconButton>
          </Tooltip>
          )}

          <Tooltip title={userTheme === 'dark' ? 'Modo claro' : 'Modo oscuro'}>
            <IconButton size="small" onClick={toggleTheme} sx={{ color: 'inherit', ml: 1 }}>
              {userTheme === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
            </IconButton>
          </Tooltip>

          <Box
            sx={{ display: 'flex', alignItems: 'center', ml: 1, gap: 0.75, cursor: 'pointer' }}
            onClick={handleOpenMenu}
            aria-label="menu de usuario"
          >
            <Avatar sx={{ bgcolor: 'primary.dark', width: 28, height: 28, fontSize: '0.75rem' }}>
              {usuario.nombre?.charAt(0)?.toUpperCase() ?? 'U'}
            </Avatar>
            {!isMobile && (
              <Typography variant="body2" noWrap sx={{ maxWidth: 140, fontSize: '0.82rem' }}>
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
              <ListItemIcon><AccountBoxIcon /></ListItemIcon>
              <ListItemText>Mi Cuenta</ListItemText>
            </MenuItem>
            {isAppUser && (
              <>
                <Divider />
                <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                  <ListItemIcon><LogoutIcon sx={{ color: 'error.main' }} /></ListItemIcon>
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
        <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', px: [1], minHeight: { xs: 48, sm: 52 } }}>
          <IconButton onClick={toggleDrawer} sx={{ color: 'inherit' }}>
            <ChevronLeftIcon />
          </IconButton>
        </Toolbar>

          <List component="nav" sx={{
            px: 0.5,
            '& .MuiListItemButton-root': { py: 0.5 },
            '& .MuiListItemIcon-root': { minWidth: 50 },
            '& .MuiSvgIcon-root': { fontSize: '1.45rem' },
            '& .MuiListItemText-primary': { fontSize: '0.82rem' },
            '& .MuiListSubheader-root': { lineHeight: '24px', fontSize: '0.7rem' }
          }}>

            <ListItemButton data-tour="nav-dashboard" selected={isActive('/app')} onClick={() => handleNavSub('/app')}>
            <ListItemIcon>
              <DashboardIcon color={isActive('/app') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Dashboard" />
          </ListItemButton>

          <ListItemButton data-tour="nav-preguntas" selected={isActive('/app/preguntas')} onClick={() => handleNavSub('/app/preguntas')} sx={{ display: 'none' }}>
            <ListItemIcon>
              <EditNotificationsIcon color={isActive('/app/preguntas') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Preguntas" />
          </ListItemButton>

          {tienePermiso('preventa:ver') && (
          <ListItemButton data-tour="nav-preguntas-pre-venta" selected={isActive('/app/preguntas-pre-venta')} onClick={() => handleNavSub('/app/preguntas-pre-venta')}>
            <ListItemIcon>
              <ChatIcon color={isActive('/app/preguntas-pre-venta') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Preguntas" />
          </ListItemButton>
          )}

          {tienePermiso('postventa:ver') && (
          <ListItemButton data-tour="nav-mensajes" selected={isActive('/app/mensajes-post-venta')} onClick={() => handleNavSub('/app/mensajes-post-venta')}>
            <ListItemIcon>
              <QuestionAnswerIcon color={isActive('/app/mensajes-post-venta') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Mensajes" />
            {!hasAccess(usuario, 'MAX') && (
              <LockIcon fontSize="small" sx={{ color: 'text.disabled', ml: 0.5 }} />
            )}
          </ListItemButton>
          )}

          <ListItemButton data-tour="nav-respuestas" selected={isActive('/app/respuestas')} onClick={() => handleNavSub('/app/respuestas')} sx={{ display: 'none' }}>
            <ListItemIcon>
              <SmartToyIcon color={isActive('/app/respuestas') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Respuesta IA" />
          </ListItemButton>

          {tienePermiso('documentos:ver') && (
          <>
          <Divider sx={{ my: 0.25 }} />
          <ListSubheader component="div" inset sx={{ color: 'primary.main' }}>
            Entrenar
          </ListSubheader>
          <ListItemButton data-tour="nav-documentos" selected={isActive('/app/documentos')} onClick={() => handleNavSub('/app/documentos')}>
            <ListItemIcon>
              <PostAddIcon color={isActive('/app/documentos') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Documentos" />
            {!hasAccess(usuario, 'PLUS') && (
              <LockIcon fontSize="small" sx={{ color: 'text.disabled', ml: 0.5 }} />
            )}
          </ListItemButton>
          </>
          )}

          {tienePermiso('reclamos:ver') && (
          <>
          <Divider sx={{ my: 0.25 }} />
          <ListSubheader component="div" inset sx={{ color: 'primary.main' }}>
            Reclamos
          </ListSubheader>
          <ListItemButton selected={isActive('/app/reclamos')} onClick={() => handleNav('/app/reclamos')}>
            <ListItemIcon>
              <AnnouncementIcon color={isActive('/app/reclamos') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Reclamos" primaryTypographyProps={{ noWrap: true }} />
            {!hasAccess(usuario, 'MAX') && (
              <LockIcon fontSize="small" sx={{ color: 'text.disabled', ml: 0.5 }} />
            )}
          </ListItemButton>
          </>
          )}

          {tienePermiso('ventas:ver') && (
          <>
          <Divider sx={{ my: 0.25 }} />
          <ListSubheader component="div" inset sx={{ color: 'primary.main' }}>
            Informes
          </ListSubheader>
          <ListItemButton data-tour="nav-ventas" selected={isActive('/app/ventas')} onClick={() => handleNavSub('/app/ventas')}>
            <ListItemIcon>
              <ShoppingCartIcon color={isActive('/app/ventas') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Ventas" primaryTypographyProps={{ noWrap: true }} />
            {!hasAccess(usuario, 'PLUS') && (
              <LockIcon fontSize="small" sx={{ color: 'text.disabled', ml: 0.5 }} />
            )}
          </ListItemButton>
          {tienePermiso('preventa:ver') && (<>
          <ListItemButton data-tour="nav-preguntas-pendientes" selected={isActive('/app/preguntas')} onClick={() => handleNavSub('/app/preguntas')}>
            <ListItemIcon>
              <EditNotificationsIcon color={isActive('/app/preguntas') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Preguntas Pendientes" primaryTypographyProps={{ noWrap: true }} />
          </ListItemButton>
          <ListItemButton data-tour="nav-preguntas-respondidas" selected={isActive('/app/respuestas')} onClick={() => handleNavSub('/app/respuestas')}>
            <ListItemIcon>
              <SmartToyIcon color={isActive('/app/respuestas') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Preguntas Respondidas" primaryTypographyProps={{ noWrap: true }} />
          </ListItemButton>
          <ListItemButton data-tour="nav-exportar" selected={isActive('/app/informes')} onClick={() => handleNavSub('/app/informes')}>
            <ListItemIcon>
              <AssessmentIcon color={isActive('/app/informes') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Exportar Preguntas" primaryTypographyProps={{ noWrap: true }} />
          </ListItemButton>
          {tienePermiso('documentos:ver') && (
          <ListItemButton data-tour="nav-mejorar-publicaciones" selected={isActive('/app/mejorar-publicaciones')} onClick={() => handleNavSub('/app/mejorar-publicaciones')}>
            <ListItemIcon>
              <FactCheckIcon color={isActive('/app/mejorar-publicaciones') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Mejorar Publicaciones" primaryTypographyProps={{ noWrap: true }} />
            {!hasAccess(usuario, 'PLUS') && (
              <LockIcon fontSize="small" sx={{ color: 'text.disabled', ml: 0.5 }} />
            )}
          </ListItemButton>
          )}
          </>          )}
          </>
          )}

          {tienePermiso('configuracion:ver') && (
          <>
          <Divider sx={{ my: 0.25 }} />
          <ListSubheader component="div" inset sx={{ color: 'primary.main' }}>
            Configuración
          </ListSubheader>

          <ListItemButton data-tour="nav-configuracion" selected={isActive('/app/configuracion')} onClick={() => handleNavSub('/app/configuracion')}>
            <ListItemIcon>
              <SettingsIcon color={isActive('/app/configuracion') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Ajustes" />
          </ListItemButton>
          </>
          )}

          <ListItemButton data-tour="nav-cuenta" selected={isActive('/app/cuenta')} onClick={() => handleNav('/app/cuenta')}>
            <ListItemIcon>
              <AccountBoxIcon color={isActive('/app/cuenta') ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <ListItemText primary="Mi Cuenta" />
          </ListItemButton>

          {(usuario.appUsers.length == 0 || usuario.appUsers[0].rol == 'Admin') && tienePermiso('usuarios:gestionar') ? (
            <ListItemButton data-tour="nav-usuarios" selected={isActive('/app/usuarios')} onClick={() => handleNav('/app/usuarios')}>
              <ListItemIcon>
                <GroupAddIcon color={isActive('/app/usuarios') ? 'primary' : 'inherit'} />
              </ListItemIcon>
              <ListItemText primary="Usuarios" />
            </ListItemButton>
          ) : null}

          <Divider sx={{ my: 0.25 }} />
          <Tooltip title="Tour de ayuda" placement="right">
            <ListItemButton data-tour="nav-ayuda" onClick={() => {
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

      <Box component="main" sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Toolbar sx={{ flexShrink: 0, minHeight: { xs: 48, sm: 52 } }} />
        <Box sx={{ flexGrow: 1, minHeight: 0, overflow: 'auto', display: 'flex', flexDirection: 'column', position: 'relative' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}

export default function Dashboard() {
  return <DashboardContent />;
}