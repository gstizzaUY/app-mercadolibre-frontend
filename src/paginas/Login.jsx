import * as React from 'react';
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useUsuario from '../hooks/useUsuario';
import Alerta from '../components/Alerta';
import clienteAxios from '../config/axios';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import TextField from '@mui/material/TextField';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import { createTheme, ThemeProvider } from '@mui/material/styles';



const theme = createTheme();

const UsuarioLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [alerta, setAlerta] = useState({});
    const { usuario, setUsuario } = useUsuario();
    const navigate = useNavigate();

    localStorage.removeItem('token');

    const handleSubmit = async e => {
        e.preventDefault();

        if ([email, password].includes('')) {
            setAlerta({
                msg: 'Todos los campos son obligatorios',
                error: true
            });
            return;
        }

        try {
            const { data } = await clienteAxios.post('/app-user/autenticar', { email, password });
            localStorage.setItem('token', data.token);
            obtenerUsuarioAutenticado(data.token);
        } catch (error) {
            console.log(error);
            setAlerta({
                msg: error.response.data.message,
                error: true
            });
        }
    }

    const obtenerUsuarioAutenticado = async token => {
        const { data } = await clienteAxios.get('/app-user/perfil', {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        setUsuario(data);
        navigate('/app');
    }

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
                    <Avatar sx={{ m: 1, bgcolor: 'secondary.main' }}>
                        <img src="https://img.auctiva.com/imgdata/1/5/5/1/4/3/4/webimg/1135276689_o.png" alt="logo-yobot" border="0" width="50" height="50" />
                    </Avatar>
                    <Typography component="h1" variant="h5">
                        YoBot - Iniciar Sesión
                    </Typography>
                    {msg && <Alerta alerta={alerta} />}
                    <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            id="email"
                            label="Email"
                            name="email"
                            autoComplete="email"
                            autoFocus
                            value={email} onChange={e => setEmail(e.target.value)}
                        />
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            name="password"
                            label="Password"
                            type="password"
                            id="password"
                            autoComplete="current-password"
                            value={password} onChange={e => setPassword(e.target.value)}
                        />
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            sx={{ mt: 3, mb: 2 , bgcolor: '#3e2680', p: 2, color: '#fff' }}
                        >
                            Iniciar Sesión
                        </Button>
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

export default UsuarioLogin