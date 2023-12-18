import React from 'react';
import { useParams } from 'react-router-dom';
import { Buffer } from 'buffer';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import TextField from '@mui/material/TextField';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Link from '@mui/material/Link';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { Select } from '@mui/material';
import MenuItem from '@mui/material/MenuItem';
import clienteAxios from '../config/axios';

const defaultTheme = createTheme();

const Autenticar = () => {
    const { token } = useParams();
    localStorage.setItem('jwt64', token);
    const [rol, setRol] = React.useState('administrador');

    const decodedToken = Buffer.from(token.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();
    // Guardar jwt en localStorage
    localStorage.setItem('token', decodedToken);


    const handleChange = (event) => {
        setRol(event.target.value);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        console.log(data);

        try {
            const respuesta = await clienteAxios.post('/registrar-cuenta', {
                firstName: data.get('firstName'),
                lastName: data.get('lastName'),
                email: data.get('email'),
                password: data.get('password'),
                rol: data.get('rol')
            });
            console.log(respuesta);
            // window.location.href = '/app';
        } catch (error) {
            if (error.response) {
                // La solicitud fue realizada y el servidor respondió con un código de estado fuera del rango 2xx
                console.log('Respuesta del servidor:', error.response.data);
                console.log('Código de estado:', error.response.status);
            } else if (error.request) {
                // La solicitud fue realizada pero no se recibió respuesta
                console.log('No se recibió respuesta del servidor');
            } else {
                // Hubo un error al configurar la solicitud
                console.log('Error al configurar la solicitud:', error.message);
            }
        }
    }


    return (
        <ThemeProvider theme={defaultTheme}>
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
                        {/* <LockOutlinedIcon /> */}
                        <img src="https://img.auctiva.com/imgdata/1/5/5/1/4/3/4/webimg/1135276689_o.png" alt="logo-yobot" border="0" width="50" height="50" />
                    </Avatar>
                    <Typography component="h1" variant="h5">
                        Registra la cuenta de Administrador
                    </Typography>
                    <Box component="form" noValidate onSubmit={handleSubmit} sx={{ mt: 3 }}>
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    autoComplete="given-name"
                                    name="firstName"
                                    required
                                    fullWidth
                                    id="firstName"
                                    label="Nombre"
                                    autoFocus
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    required
                                    fullWidth
                                    id="lastName"
                                    label="Apellido"
                                    name="lastName"
                                    autoComplete="family-name"
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    required
                                    fullWidth
                                    id="email"
                                    label="Correo Electrónico"
                                    name="email"
                                    autoComplete="email"
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    required
                                    fullWidth
                                    name="password"
                                    label="Contraseña"
                                    type="password"
                                    id="password"
                                    autoComplete="new-password"
                                />
                            </Grid>
                            <Grid item xs={12}>
                                {/*Implementar select de rol */}
                                <Select
                                    labelId="demo-simple-select-label"
                                    fullWidth
                                    id="demo-simple-select"
                                    name= "rol"
                                    value={rol}
                                    onChange={handleChange}

                                >
                                    <MenuItem value={'administrador'}>administrador</MenuItem>
                                    <MenuItem value={'usuario'}>usuario</MenuItem>
                                </Select>
                            </Grid>
                        </Grid>
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            sx={{ mt: 3, mb: 2, backgroundColor: '#3E2680' }}
                        >
                            Registrar
                        </Button>
                        {/* <Grid container justifyContent="flex-end">
                            <Grid item>
                                <Link href="#" variant="body2">
                                    Ya te registraste? Ingresa Aquí
                                </Link>
                            </Grid>
                        </Grid> */}
                    </Box>
                </Box>
            </Container>
        </ThemeProvider>
    );
}

export default Autenticar