import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useUsuario from '../hooks/useUsuario';
import Alerta from '../components/Alerta';
import clienteAxios from '../config/axios';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import { createTheme, ThemeProvider } from '@mui/material/styles';

/**
 * Tema personalizado de Material-UI para la aplicación
 * @type {Theme}
 */
const theme = createTheme();

/**
 * Componente de inicio de sesión para usuarios de la aplicación
 * Maneja la autenticación de usuarios y la carga de sus datos asociados
 * @component
 * @returns {JSX.Element} Formulario de login con validación y manejo de errores
 */
const UsuarioLogin = () => {
    /**
     * Estado para el email del usuario
     * @type {[string, Function]}
     */
    const [email, setEmail] = useState('');
    
    /**
     * Estado para la contraseña del usuario
     * @type {[string, Function]}
     */
    const [password, setPassword] = useState('');
    
    /**
     * Estado para manejar alertas y mensajes de error
     * @type {[Object, Function]}
     */
    const [alerta, setAlerta] = useState({});
    
    /**
     * Hook personalizado para manejar el contexto del usuario
     * @type {Object}
     */
    const { setUsuario, setPreguntasPorResponder, setPreguntasRespondidas, setNumNot } = useUsuario();
    
    /**
     * Hook de navegación de React Router
     * @type {Function}
     */
    const navigate = useNavigate();

    // Limpiar token existente al cargar la página de login
    localStorage.removeItem('token');

    /**
     * Maneja el envío del formulario de login
     * Valida los campos y realiza la autenticación del usuario
     * @async
     * @function handleSubmit
     * @param {Event} e - Evento del formulario
     * @returns {Promise<void>}
     */
    const handleSubmit = async e => {
        e.preventDefault();

        // Validación de campos obligatorios
        if ([email, password].includes('')) {
            setAlerta({
                msg: 'Todos los campos son obligatorios',
                error: true
            });
            return;
        }

        try {
            // Realizar petición de autenticación
            const { data } = await clienteAxios.post('/app-user/autenticar', { email, password });
            
            // Guardar token en localStorage
            localStorage.setItem('token', data.token);
            
            // Obtener datos del usuario autenticado
            obtenerUsuarioAutenticado(data.token);
        } catch (error) {
            console.log(error);
            setAlerta({
                msg: error.response.data.message,
                error: true
            });
        }
    }

    /**
     * Obtiene los datos del usuario autenticado y carga información adicional
     * Limpia el estado anterior y carga los datos del nuevo usuario
     * @async
     * @function obtenerUsuarioAutenticado
     * @param {string} token - Token JWT del usuario autenticado
     * @returns {Promise<void>}
     */
    const obtenerUsuarioAutenticado = async token => {
        // Limpiar el estado anterior antes de cargar el nuevo usuario
        setUsuario({});
        setPreguntasPorResponder([]);
        setPreguntasRespondidas([]);
        setNumNot(0);
        
        try {
            // Obtener perfil del usuario
            const { data } = await clienteAxios.get('/app-user/perfil', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            
            setUsuario(data);
            
            // Cargar los datos específicos del nuevo usuario
            try {
                // Obtener preguntas pendientes por responder
                const preguntasResponder = await clienteAxios.get(`/obtener-preguntas/por-responder/${data._id}`);
                setPreguntasPorResponder(preguntasResponder.data || []);
                setNumNot(preguntasResponder.data?.length || 0);
                
                // Obtener preguntas ya respondidas
                const respuestas = await clienteAxios.get(`/obtener-preguntas/respondidas/${data._id}`);
                setPreguntasRespondidas(respuestas.data || []);
            } catch (error) {
                console.error('Error al cargar preguntas:', error);
            }
            
            // Navegar a la aplicación principal
            navigate('/app');
        } catch (error) {
            console.error('Error al obtener usuario autenticado:', error);
            setAlerta({
                msg: 'Error al cargar los datos del usuario',
                error: true
            });
        }
    }

    /**
     * Extrae el mensaje de alerta del estado
     * @type {string}
     */
    const { msg } = alerta;
    
    return (
        <ThemeProvider theme={theme}>
            <Container component="main" maxWidth="xs">
                <CssBaseline />
                <Box
                    sx={{
                        marginTop: 8,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                    }}
                >
                    {/* Avatar con logo de la aplicación */}
                    <Avatar sx={{ m: 1, bgcolor: 'secondary.main' }}>
                        <img 
                            src="https://img.auctiva.com/imgdata/1/5/5/1/4/3/4/webimg/1135276689_o.png" 
                            alt="logo-yobot" 
                            border="0" 
                            width="50" 
                            height="50" 
                        />
                    </Avatar>
                    
                    {/* Título de la página */}
                    <Typography component="h1" variant="h5">
                        YoBot - Iniciar Sesión
                    </Typography>
                    
                    {/* Mostrar alerta si existe un mensaje */}
                    {msg && <Alerta alerta={alerta} />}
                    
                    {/* Formulario de login */}
                    <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
                        {/* Campo de email */}
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            id="email"
                            label="Email"
                            name="email"
                            autoComplete="email"
                            autoFocus
                            value={email} 
                            onChange={e => setEmail(e.target.value)}
                        />
                        
                        {/* Campo de contraseña */}
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            name="password"
                            label="Password"
                            type="password"
                            id="password"
                            autoComplete="current-password"
                            value={password} 
                            onChange={e => setPassword(e.target.value)}
                        />
                        
                        {/* Botón de envío */}
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            sx={{ mt: 3, mb: 2 , bgcolor: '#3e2680', p: 2, color: '#fff' }}
                        >
                            Iniciar Sesión
                        </Button>
                        
                        {/* Enlaces adicionales */}
                        <Grid container>
                            <Grid item xs>
                                <Link to="/usuarios/recuperar-password" variant="body2">
                                    Olvidó su Password?
                                </Link>
                            </Grid>
                        </Grid>
                    </Box>
                </Box>
            </Container>
        </ThemeProvider>
    );
};

export default UsuarioLogin;