import { useState } from 'react';
import useUsuario from '../hooks/useUsuario';
import clienteAxios from "../config/axios";
import { Button, CircularProgress, Typography, Grid, Link, Paper, colors, useTheme, useMediaQuery } from '@mui/material';
import PageLayout from '../layout/PageLayout';

const CuentaUsuario = ({ userData }) => {
    const { usuario, setUsuario } = useUsuario();
    const [loading, setLoading] = useState(false);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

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
        <PageLayout>
                    <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                        <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom>
                            Cuenta Vinculada
                        </Typography>
                        <Grid container spacing={2} alignItems="center">
                            <Grid item xs={12} sm={6}>
                                <Typography variant="body1">Usuario Mercadolibre:</Typography>
                                <Link href={usuario.mercadolibre.user.permalink}>
                                    <Typography variant="body1" fontWeight={700} color={'primary'}>{usuario.mercadolibre.user.nickname}</Typography>
                                </Link>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography variant="body1">País:&nbsp;</Typography>
                                <Typography variant="body1" fontWeight={700} color={'primary'}>{usuario.mercadolibre.user.country_id}</Typography>
                            </Grid>
                        </Grid>
                    </Paper>
                    <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                        <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom>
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
                    </Paper>

                {usuario.appUsers.length !== 0 ?
                    <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                            <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom>
                                Usuario
                            </Typography>
                            <Grid container spacing={2}>
                                <Grid item xs={12}>
                                    <Typography variant="body1">Nombre: {' '}{usuario.appUsers[0].nombre}</Typography>
                                    <Typography variant="body1">Apellido: {' '}{usuario.appUsers[0].apellido}</Typography>
                                    <Typography variant="body1">Email: {' '}{usuario.appUsers[0].email}</Typography>
                                    <Typography variant="body1">Rol: {' '}{usuario.appUsers[0].rol}</Typography>
                                </Grid>
                                {/* Agregar botón cambiar password */}
                                <Grid item xs={12}>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        size="large"
                                        onClick={() => {

                                        }}
                                    >
                                        Cambiar Password
                                    </Button>
                                </Grid>
                            </Grid>
                        </Paper>
                : null}
        </PageLayout>
    );
};

export default CuentaUsuario;
