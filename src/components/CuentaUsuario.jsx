import { useState } from 'react';
import useUsuario from '../hooks/useUsuario';
import clienteAxios from "../config/axios";
import { darkTheme, mdTheme } from '../layout/dashboard/Dashboard';
import { Button, CircularProgress, Container, Typography, Grid, Link, Paper, ThemeProvider, colors } from '@mui/material';

const CuentaUsuario = ({ userData }) => {
    const { usuario, setUsuario } = useUsuario();
    const [loading, setLoading] = useState(false);
    const [userTheme, setUserTheme] = useState(usuario.config.theme);

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: 'numeric',
            minute: 'numeric',
            second: 'numeric'
        });
    };

    return (
        <>
            <ThemeProvider theme={userTheme === 'dark' ? darkTheme : mdTheme}>
                <Container maxWidth="lg" style={{ marginTop: "30px" }}>
                    <Paper elevation={0} style={{ padding: "20px" }}>
                        <Typography variant="h4" gutterBottom color={'primary'}>
                            Cuenta Vinculada
                        </Typography>
                        <Grid container spacing={2} alignItems="center">
                            <Grid item xs={12} sm={6}>
                                <Typography variant="body1">Usuario Mercadolibre:</Typography>
                                <Link href={usuario.mercadolibre.user.permalink}>
                                    <Typography variant="body2">{usuario.mercadolibre.user.nickname}</Typography>
                                </Link>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="body1">País:&nbsp;</Typography>
                                <Typography variant="body2">{usuario.mercadolibre.user.country_id}</Typography>
                            </Grid>
                        </Grid>
                    </Paper>

                </Container>
                <Container maxWidth="lg" style={{ marginTop: "30px" }}>
                    <Paper elevation={0} style={{ padding: "20px" }}>
                        <Typography variant="h4" gutterBottom color={'primary'}>
                            Suscripción
                        </Typography>
                        <Grid container spacing={2}>
                            <Grid item xs={12}>
                                <Typography variant="body1">Status: {' '}
                                    <span style={{ color: '#01B574', fontWeight: 700, fontFamily: 'DM Sans, sans-serif' }}>{usuario.paypal.suscription.status}</span>
                                </Typography>
                                <Typography variant="body1">Plan:{' '}{usuario.paypal.suscription.plan_id}</Typography>
                                <Typography variant="body1">Fecha Inicio: {' '}{formatDate(usuario.paypal.suscription.start_time)}</Typography>
                                <Typography variant="body1">Fecha Fin: {' '}{formatDate(usuario.paypal.suscription.finish_time)}</Typography>
                            </Grid>
                        </Grid>
                        {/* Mostrar Botón Actualizar Suscripción si el usuario tiene una suscripción activa o finalizó su período free*/}
                        {(usuario.paypal.suscription.status !== 'ACTIVE' || usuario.paypal.suscription.status == 'TRIAL') && (
                            <Grid container spacing={2} >
                                <Grid item xs={12}>
                                    <br />
                                    {/* Mostrar botón de Actualizar Suscripción Mensual */}
                                    <Button sx={{ background: '#2E86C1' }} variant="contained" onClick={async () => {
                                        setLoading(true);
                                        const crearSuscripcion = await clienteAxios.post('/payment/create-suscription', {
                                            payer: usuario._id,
                                            plan: import.meta.env.VITE_PAYPAL_PLAN_MENSUAL_ID
                                        });
                                        if (crearSuscripcion.status === 200) {
                                            setLoading(false);
                                            window.location.href = crearSuscripcion.data.urlRedirect, '_blank';
                                        } else {
                                            console.log(crearSuscripcion);
                                        }
                                    }
                                    }>
                                        Suscribite por U$S 49,99 al mes
                                        {loading && <CircularProgress size={24} style={{ marginLeft: 10, color: "white" }} />}
                                    </Button>
                                </Grid>
                                <Grid item xs={12}>
                                    {/* Mostrar botón de Actualizar Suscripción Anual */}
                                    <Button variant="contained" color="primary" onClick={async () => {
                                        setLoading(true);
                                        const crearSuscripcion = await clienteAxios.post('/payment/create-suscription', {
                                            payer: usuario._id,
                                            plan: import.meta.env.VITE_PAYPAL_PLAN_ANUAL_ID
                                        });
                                        if (crearSuscripcion.status === 200) {
                                            setLoading(false);
                                            window.location.href = crearSuscripcion.data.urlRedirect, '_blank';
                                        } else {
                                            console.log(crearSuscripcion);
                                        }
                                    }
                                    }>
                                        Suscribite por U$S 499,99 al año
                                        {loading && <CircularProgress size={24} style={{ marginLeft: 10, color: "white" }} />}
                                    </Button>
                                </Grid>
                            </Grid>
                        )}

                    </Paper>
                </Container>
            </ThemeProvider >
        </>
    );
};

export default CuentaUsuario;
