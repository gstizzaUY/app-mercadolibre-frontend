import { useEffect, useState } from 'react';
import { Box, Grid, Paper, Typography, Skeleton, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TrendingFlatIcon from '@mui/icons-material/TrendingFlat';
import useUsuario from '../../hooks/useUsuario';
import clienteAxios from '../../config/axios';

export default function MetricsPreguntas() {
    const { usuario } = useUsuario();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const obtenerMetricas = async () => {
            try {
                const { data: res } = await clienteAxios.get(
                    `/metricas/preguntas/${usuario.mercadolibre.user.user_id}`
                );
                setData(res);
            } catch {
                setData({ hoy: 0, semana: 0, mes: 0, mes_anterior: 0 });
            } finally {
                setLoading(false);
            }
        };
        obtenerMetricas();
    }, []);

    const delta = data ? data.mes - data.mes_anterior : 0;
    const deltaAbs = Math.abs(delta);

    const TrendIcon =
        delta > 0 ? TrendingUpIcon :
        delta < 0 ? TrendingDownIcon :
        TrendingFlatIcon;

    const trendColor =
        delta > 0 ? 'success.main' :
        delta < 0 ? 'error.main' :
        'text.secondary';

    const trendLabel =
        delta > 0 ? `+${deltaAbs} vs mes anterior (${data?.mes_anterior})` :
        delta < 0 ? `-${deltaAbs} vs mes anterior (${data?.mes_anterior})` :
        `igual al mes anterior`;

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

    return (
        <Grid container spacing={2}>
            {/* Hoy */}
            <Grid item xs={6} sm={4}>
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
                    <Typography variant="caption" color="text.secondary">
                        preguntas
                    </Typography>
                </Paper>
            </Grid>

            {/* Últimos 7 días */}
            <Grid item xs={6} sm={4}>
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
                    <Typography variant="caption" color="text.secondary">
                        preguntas
                    </Typography>
                </Paper>
            </Grid>

            {/* Este mes con comparación */}
            <Grid item xs={12} sm={4}>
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
                    <Typography variant="caption" color="text.secondary">
                        preguntas
                    </Typography>
                    {!loading && (
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.5,
                                mt: 1,
                                px: 1,
                                py: 0.5,
                                borderRadius: 1,
                                bgcolor: 'action.hover',
                                maxWidth: '100%',
                                overflow: 'hidden',
                            }}
                        >
                            <TrendIcon sx={{ fontSize: 15, color: trendColor, flexShrink: 0 }} />
                            <Typography variant="caption" noWrap sx={{ color: trendColor, fontWeight: 500 }}>
                                {trendLabel}
                            </Typography>
                        </Box>
                    )}
                </Paper>
            </Grid>
        </Grid>
    );
}
