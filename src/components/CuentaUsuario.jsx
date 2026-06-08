import { useState } from 'react';
import useUsuario from '../hooks/useUsuario';
import clienteAxios from '../config/axios';
import {
    Button, CircularProgress, Typography, Grid, Link, Paper,
    useTheme, useMediaQuery, Chip, Box, Divider, List, ListItem,
    ListItemIcon, ListItemText, ToggleButtonGroup, ToggleButton,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PageLayout from '../layout/PageLayout';
import Alerta from './Alerta';
import { getUserPlanName, getEffectivePlan, PLAN_FEATURES, PLAN_PRICES, PAYPAL_PLAN_IDS } from '../utils/planUtils';

const PLAN_META = {
    TRIAL:   { label: 'Trial',   color: 'default' },
    STARTER: { label: 'Starter', color: 'primary' },
    PLUS:    { label: 'Plus',    color: 'secondary' },
    MAX:     { label: 'Max',     color: 'warning' },
};

const STATUS_COLOR = { ACTIVE: 'success.main', TRIAL: 'warning.main', SUSPENDED: 'error.main', EXPIRED: 'text.disabled' };

const PLANES = ['STARTER', 'PLUS', 'MAX'];

const CuentaUsuario = () => {
    const { usuario } = useUsuario();
    const [billingCycle, setBillingCycle] = useState('monthly');
    const [loadingPlan, setLoadingPlan] = useState(null);
    const [alerta, setAlerta] = useState({});
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const planName = getUserPlanName(usuario);
    const effectivePlan = getEffectivePlan(usuario);
    const status = usuario.paypal?.suscription?.status;

    const formatDate = (date) => {
        if (!date) return '—';
        return new Date(date).toLocaleDateString('es-ES', {
            year: 'numeric', month: 'long', day: 'numeric',
        });
    };

    const handleContratar = async (plan) => {
        const planId = PAYPAL_PLAN_IDS[plan]?.[billingCycle];
        if (!planId) return;
        setLoadingPlan(plan);
        setAlerta({});
        try {
            const { data } = await clienteAxios.post('/payment/create-suscription', {
                payer: usuario._id,
                plan: planId,
            });
            window.location.href = data.urlRedirect;
        } catch (error) {
            const detail = error.response?.data?.detail || error.response?.data?.message || error.message;
            setAlerta({ msg: `No se pudo iniciar el proceso de pago: ${detail}`, error: true });
            setLoadingPlan(null);
        }
    };

    return (
        <PageLayout>
            {alerta.msg && <Alerta alerta={alerta} />}

            {/* Cuenta Vinculada */}
            <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h5" fontWeight={700} color="primary" gutterBottom>
                    Cuenta Vinculada
                </Typography>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="text.secondary">Usuario MercadoLibre</Typography>
                        <Link href={usuario.mercadolibre.user.permalink} target="_blank" rel="noopener">
                            <Typography variant="body1" fontWeight={700} color="primary">
                                {usuario.mercadolibre.user.nickname}
                            </Typography>
                        </Link>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="text.secondary">País</Typography>
                        <Typography variant="body1" fontWeight={700} color="primary">
                            {usuario.mercadolibre.user.country_id}
                        </Typography>
                    </Grid>
                </Grid>
            </Paper>

            {/* Suscripción actual */}
            <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2, flexWrap: 'wrap' }}>
                    <Typography variant="h5" fontWeight={700} color="primary">
                        Suscripción
                    </Typography>
                    <Chip
                        label={PLAN_META[planName]?.label ?? planName}
                        color={PLAN_META[planName]?.color ?? 'default'}
                        size="small"
                        sx={{ fontWeight: 700 }}
                    />
                    {status === 'TRIAL' && (
                        <Chip label="Período de prueba — acceso completo" size="small" variant="outlined" color="warning" />
                    )}
                </Box>
                <Grid container spacing={1}>
                    <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="text.secondary">Estado</Typography>
                        <Typography variant="body1" fontWeight={700} sx={{ color: STATUS_COLOR[status] ?? 'text.primary' }}>
                            {status ?? '—'}
                        </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="text.secondary">Fecha de inicio</Typography>
                        <Typography variant="body1">{formatDate(usuario.paypal?.suscription?.start_time)}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="text.secondary">Fecha de vencimiento</Typography>
                        <Typography variant="body1">{formatDate(usuario.paypal?.suscription?.finish_time)}</Typography>
                    </Grid>
                </Grid>

                {planName !== 'TRIAL' && PLAN_FEATURES[effectivePlan ?? planName] && (
                    <Box sx={{ mt: 2 }}>
                        <Divider sx={{ mb: 1.5 }} />
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                            Tu plan incluye:
                        </Typography>
                        <List dense disablePadding>
                            {PLAN_FEATURES[effectivePlan ?? planName].map((f) => (
                                <ListItem key={f} disablePadding sx={{ py: 0.25 }}>
                                    <ListItemIcon sx={{ minWidth: 28 }}>
                                        <CheckCircleIcon fontSize="small" color="success" />
                                    </ListItemIcon>
                                    <ListItemText primary={f} primaryTypographyProps={{ variant: 'body2' }} />
                                </ListItem>
                            ))}
                        </List>
                    </Box>
                )}
            </Paper>

            {/* Planes disponibles */}
            <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h5" fontWeight={700} color="primary" gutterBottom>
                    Planes disponibles
                </Typography>

                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
                    <ToggleButtonGroup
                        value={billingCycle}
                        exclusive
                        onChange={(_, v) => v && setBillingCycle(v)}
                        size="small"
                    >
                        <ToggleButton value="monthly">Mensual</ToggleButton>
                        <ToggleButton value="yearly">Anual (ahorrá hasta 25%)</ToggleButton>
                    </ToggleButtonGroup>
                </Box>

                <Grid container spacing={2} justifyContent="center">
                    {PLANES.map((plan) => {
                        const isCurrent = plan === planName;
                        const price = billingCycle === 'monthly'
                            ? PLAN_PRICES[plan].monthly
                            : PLAN_PRICES[plan].yearlyMonthly;
                        const isDowngrade = !isCurrent &&
                            (PLAN_PRICES[plan].monthly < (PLAN_PRICES[planName]?.monthly ?? 0));

                        return (
                            <Grid item xs={12} sm={4} key={plan}>
                                <Paper
                                    elevation={isCurrent ? 3 : 0}
                                    sx={{
                                        p: 2.5,
                                        borderRadius: 2,
                                        border: '2px solid',
                                        borderColor: isCurrent ? 'primary.main' : 'divider',
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: 1.5,
                                    }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <Typography variant="h6" fontWeight={700}>
                                            {PLAN_META[plan].label}
                                        </Typography>
                                        {isCurrent && (
                                            <Chip label="Tu plan actual" size="small" color="primary" />
                                        )}
                                    </Box>

                                    <Box>
                                        <Typography variant="h4" fontWeight={800} component="span">
                                            ${price.toLocaleString('es-AR')}
                                        </Typography>
                                        <Typography variant="body2" component="span" color="text.secondary">
                                            {' '}/mes
                                        </Typography>
                                        {billingCycle === 'yearly' && (
                                            <Typography variant="caption" display="block" color="text.secondary">
                                                ${PLAN_PRICES[plan].yearly.toLocaleString('es-AR')} facturado anualmente
                                            </Typography>
                                        )}
                                    </Box>

                                    <List dense disablePadding sx={{ flexGrow: 1 }}>
                                        {PLAN_FEATURES[plan].map((f) => (
                                            <ListItem key={f} disablePadding sx={{ py: 0.25 }}>
                                                <ListItemIcon sx={{ minWidth: 28 }}>
                                                    <CheckCircleIcon fontSize="small" color="success" />
                                                </ListItemIcon>
                                                <ListItemText
                                                    primary={f}
                                                    primaryTypographyProps={{ variant: 'body2' }}
                                                />
                                            </ListItem>
                                        ))}
                                    </List>

                                    <Button
                                        variant={isCurrent ? 'outlined' : 'contained'}
                                        fullWidth
                                        disabled={isCurrent || isDowngrade || loadingPlan !== null}
                                        onClick={() => handleContratar(plan)}
                                        startIcon={loadingPlan === plan ? <CircularProgress size={16} /> : null}
                                    >
                                        {isCurrent
                                            ? 'Plan actual'
                                            : isDowngrade
                                                ? 'Downgrade'
                                                : loadingPlan === plan
                                                    ? 'Redirigiendo…'
                                                    : 'Contratar'}
                                    </Button>
                                </Paper>
                            </Grid>
                        );
                    })}
                </Grid>
            </Paper>

            {usuario.appUsers.length !== 0 && (
                <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="h5" fontWeight={700} color="primary" gutterBottom>
                        Usuario
                    </Typography>
                    <Grid container spacing={2}>
                        <Grid item xs={12}>
                            <Typography variant="body1">Nombre: {usuario.appUsers[0].nombre}</Typography>
                            <Typography variant="body1">Apellido: {usuario.appUsers[0].apellido}</Typography>
                            <Typography variant="body1">Email: {usuario.appUsers[0].email}</Typography>
                            <Typography variant="body1">Rol: {usuario.appUsers[0].rol}</Typography>
                        </Grid>
                        <Grid item xs={12}>
                            <Button variant="contained" color="primary" size="large" onClick={() => {}}>
                                Cambiar Password
                            </Button>
                        </Grid>
                    </Grid>
                </Paper>
            )}
        </PageLayout>
    );
};

export default CuentaUsuario;
