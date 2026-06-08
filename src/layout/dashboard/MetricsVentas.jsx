import { useEffect, useState } from 'react';
import { Box, Paper, Typography, Skeleton, Grid, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TrendingFlatIcon from '@mui/icons-material/TrendingFlat';
import useUsuario from '../../hooks/useUsuario';
import clienteAxios from '../../config/axios';

const formatIngresos = (amount) => {
    if (!amount) return '$0';
    if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
    if (amount >= 1_000) return `$${(amount / 1_000).toFixed(0)}k`;
    return `$${Math.round(amount).toLocaleString('es-AR')}`;
};

const trendProps = (delta) => ({
    Icon: delta > 0 ? TrendingUpIcon : delta < 0 ? TrendingDownIcon : TrendingFlatIcon,
    color: delta > 0 ? 'success.main' : delta < 0 ? 'error.main' : 'text.secondary',
});

export default function MetricsVentas() {
    const { usuario } = useUsuario();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const obtenerMetricas = async () => {
            try {
                const { data: res } = await clienteAxios.get(
                    `/metricas/ventas/${usuario.mercadolibre.user.user_id}`
                );
                setData(res);
            } catch {
                setData({ hoy: 0, semana: 0, mes: 0, mes_anterior: 0, ingresos_mes: 0, ingresos_mes_anterior: 0, currency: '' });
            } finally {
                setLoading(false);
            }
        };
        obtenerMetricas();
    }, []);

    const deltaVentas = data ? data.mes - data.mes_anterior : 0;
    const deltaIngresos = data ? data.ingresos_mes - data.ingresos_mes_anterior : 0;

    const { Icon: VentasIcon, color: ventasColor } = trendProps(deltaVentas);
    const { Icon: IngresosIcon, color: ingresosColor } = trendProps(deltaIngresos);

    const ventasLabel =
        deltaVentas > 0 ? `+${Math.abs(deltaVentas)} vs mes anterior (${data?.mes_anterior})` :
        deltaVentas < 0 ? `-${Math.abs(deltaVentas)} vs mes anterior (${data?.mes_anterior})` :
        'igual al mes anterior';

    const ingresosLabel =
        deltaIngresos > 0 ? `+${formatIngresos(Math.abs(deltaIngresos))} vs mes anterior` :
        deltaIngresos < 0 ? `-${formatIngresos(Math.abs(deltaIngresos))} vs mes anterior` :
        'igual al mes anterior';

    const cardSx = {
        p: 1.5,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
        gap: 0.5,
        minHeight: { xs: 110, sm: 150 },
    };

    const TrendBadge = ({ Icon, color, label }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1, px: 1, py: 0.5, borderRadius: 1, bgcolor: 'action.hover', maxWidth: '100%', overflow: 'hidden' }}>
        <Icon sx={{ fontSize: 15, color, flexShrink: 0 }} />
        <Typography variant="caption" noWrap sx={{ color, fontWeight: 500 }}>{label}</Typography>
    </Box>
);

    return (
        <Grid container spacing={2}>
            {/* Hoy */}
            <Grid item xs={6} sm={3}>
                <Paper elevation={0} sx={cardSx}>
                    <Typography variant="subtitle2" color="text.secondary" fontWeight={500}>
                        Hoy
                    </Typography>
                    {loading ? (
                        <Skeleton variant="rectangular" width={60} height={52} sx={{ borderRadius: 1 }} />
                    ) : (
                        <Typography variant={isMobile ? "h5" : "h4"} fontWeight={700} color="primary.main">
                            {data?.hoy ?? 0}
                        </Typography>
                    )}
                    <Typography variant="caption" color="text.secondary">ventas</Typography>
                </Paper>
            </Grid>

            {/* Últimos 7 días */}
            <Grid item xs={6} sm={3}>
                <Paper elevation={0} sx={cardSx}>
                    <Typography variant="subtitle2" color="text.secondary" fontWeight={500} textAlign="center">
                        Últimos 7 días
                    </Typography>
                    {loading ? (
                        <Skeleton variant="rectangular" width={60} height={52} sx={{ borderRadius: 1 }} />
                    ) : (
                        <Typography variant={isMobile ? "h5" : "h4"} fontWeight={700} color="primary.main">
                            {data?.semana ?? 0}
                        </Typography>
                    )}
                    <Typography variant="caption" color="text.secondary">ventas</Typography>
                </Paper>
            </Grid>

            {/* Este mes */}
            <Grid item xs={6} sm={3}>
                <Paper elevation={0} sx={cardSx}>
                    <Typography variant="subtitle2" color="text.secondary" fontWeight={500}>
                        Este mes
                    </Typography>
                    {loading ? (
                        <Skeleton variant="rectangular" width={60} height={52} sx={{ borderRadius: 1 }} />
                    ) : (
                        <Typography variant={isMobile ? "h5" : "h4"} fontWeight={700} color="primary.main">
                            {data?.mes ?? 0}
                        </Typography>
                    )}
                    <Typography variant="caption" color="text.secondary">ventas</Typography>
                    {!loading && <TrendBadge Icon={VentasIcon} color={ventasColor} label={ventasLabel} />}
                </Paper>
            </Grid>

            {/* Ingresos del mes */}
            <Grid item xs={6} sm={3}>
                <Paper elevation={0} sx={cardSx}>
                    <Typography variant="subtitle2" color="text.secondary" fontWeight={500} textAlign="center">
                        Ingresos del mes
                    </Typography>
                    {loading ? (
                        <Skeleton variant="rectangular" width={80} height={52} sx={{ borderRadius: 1 }} />
                    ) : (
                        <Typography variant={isMobile ? "h5" : "h4"} fontWeight={700} color="primary.main">
                            {formatIngresos(data?.ingresos_mes ?? 0)}
                        </Typography>
                    )}
                    <Typography variant="caption" color="text.secondary">
                        {data?.currency || 'total'}
                    </Typography>
                    {!loading && <TrendBadge Icon={IngresosIcon} color={ingresosColor} label={ingresosLabel} />}
                </Paper>
            </Grid>
        </Grid>
    );
}
