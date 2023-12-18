import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import clienteAxios from "../config/axios";
import Alerta from "../components/Alerta";
import Container from '@mui/material/Container';
import CssBaseline from '@mui/material/CssBaseline';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { createTheme, ThemeProvider } from '@mui/material/styles';

const theme = createTheme();

const ConfirmarCuentaAppUser = () => {
    const [cuentaConfirmada, setCuentaConfirmada] = useState(false);
    const [cargando, setCargando] = useState(true);
    const [alerta, setAlerta] = useState({});

    const { token } = useParams();

    useEffect(() => {
        const confirmarCuenta = async () => {
            try {
                const { data } = await clienteAxios.get(`/app-user/confirmar/${token}`);
                setCuentaConfirmada(true);
                setAlerta({
                    msg: data.message,
                    error: false
                });
            } catch (error) {
                setAlerta({
                    msg: error.response.data.message,
                    error: true
                });
            }
            setCargando(false);
        }
        confirmarCuenta();
    }, []);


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
                        YoBot - Confirma tu cuenta
                    </Typography>
                    {!cargando && <Alerta alerta={alerta} />}
                    <Box component="form" sx={{ mt: 1 }}>
                        {cuentaConfirmada && (
                            <Button
                                type="submit"
                                fullWidth
                                variant="contained"
                                sx={{ mt: 3, mb: 2, bgcolor: '#3e2680', p: 2, color: '#fff' }}
                                component={Link}
                                to="/app/login"
                                
                            >
                                Iniciar Sesión
                            </Button>

                        )}
                    </Box>
                </Box>
            </Container>
        </ThemeProvider>
    );

}

export default ConfirmarCuentaAppUser