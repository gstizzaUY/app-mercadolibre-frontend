import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import clienteAxios from '../config/axios';
import Alerta from '../components/Alerta';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import CircularProgress from '@mui/material/CircularProgress';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const NuevoPassword = () => {
    const [tokenValido, setTokenValido] = useState(false);
    const [cargando, setCargando] = useState(true);
    const [alerta, setAlerta] = useState({});
    const [password, setPassword] = useState('');
    const [confirmarPassword, setConfirmarPassword] = useState('');
    const [passwordCambiado, setPasswordCambiado] = useState(false);

    const { token } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        const validarToken = async () => {
            try {
                await clienteAxios.get(`/app-user/olvide-password/${token}`);
                setTokenValido(true);
            } catch (error) {
                setAlerta({
                    msg: error.response?.data?.message || 'El enlace no es válido o ya expiró',
                    error: true
                });
            }
            setCargando(false);
        };
        validarToken();
    }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if ([password, confirmarPassword].includes('')) {
            setAlerta({ msg: 'Todos los campos son obligatorios', error: true });
            return;
        }
        if (password !== confirmarPassword) {
            setAlerta({ msg: 'Las contraseñas no coinciden', error: true });
            return;
        }
        if (password.length < 6) {
            setAlerta({ msg: 'La contraseña debe tener al menos 6 caracteres', error: true });
            return;
        }

        try {
            const { data } = await clienteAxios.post(`/app-user/olvide-password/${token}`, { password });
            setAlerta({ msg: data.message, error: false });
            setPasswordCambiado(true);
            setTimeout(() => navigate('/app/login'), 3000);
        } catch (error) {
            setAlerta({
                msg: error.response?.data?.message || 'Hubo un error, intenta nuevamente',
                error: true
            });
        }
    };

    const { msg } = alerta;

    return (
        <Container component="main" maxWidth="xs">
            <Box
                sx={{
                    marginTop: 8,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                }}
            >
                <Avatar sx={{ m: 1, bgcolor: 'primary.main' }}>
                    <img
                        src="https://img.auctiva.com/imgdata/1/5/5/1/4/3/4/webimg/1135276689_o.png"
                        alt="logo-yobot"
                        border="0"
                        width="50"
                        height="50"
                    />
                </Avatar>
                <Typography component="h1" variant="h5">
                    Nueva contraseña
                </Typography>

                {cargando && (
                    <Box sx={{ mt: 4 }}>
                        <CircularProgress color="primary" />
                    </Box>
                )}

                {!cargando && msg && <Alerta alerta={alerta} />}

                {!cargando && tokenValido && !passwordCambiado && (
                    <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 2, width: '100%' }}>
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            name="password"
                            label="Nueva contraseña"
                            type="password"
                            id="password"
                            autoFocus
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            name="confirmarPassword"
                            label="Confirmar contraseña"
                            type="password"
                            id="confirmarPassword"
                            value={confirmarPassword}
                            onChange={(e) => setConfirmarPassword(e.target.value)}
                        />
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            color="primary"
                            sx={{ mt: 3, mb: 2, p: 2 }}
                        >
                            Guardar nueva contraseña
                        </Button>
                    </Box>
                )}

                {!cargando && passwordCambiado && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
                        Redirigiendo al inicio de sesión...
                    </Typography>
                )}

                <Box sx={{ mt: 1 }}>
                    <Link to="/app/login" style={{ display: 'flex', alignItems: 'center', gap: 4, textDecoration: 'none', color: 'inherit', fontSize: '0.875rem' }}>
                        <ArrowBackIcon fontSize="small" />
                        Volver al inicio de sesión
                    </Link>
                </Box>
            </Box>
        </Container>
    );
};

export default NuevoPassword;
