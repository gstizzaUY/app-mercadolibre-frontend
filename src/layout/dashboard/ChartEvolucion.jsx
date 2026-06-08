import { useEffect, useState } from 'react';
import { Box, Paper, Typography, Skeleton, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import useUsuario from '../../hooks/useUsuario';
import clienteAxios from '../../config/axios';

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

const formatFecha = (fechaStr) => {
    const [, mes, dia] = fechaStr.split('-');
    return `${parseInt(dia)} ${MESES[parseInt(mes) - 1]}`;
};

export default function ChartEvolucion() {
    const { usuario } = useUsuario();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const { data: res } = await clienteAxios.get(
                    `/metricas/evolucion-diaria/${usuario.mercadolibre.user.user_id}`
                );
                setData(res.serie.map(d => ({ ...d, label: formatFecha(d.fecha) })));
            } catch {
                setData([]);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const CustomTooltip = ({ active, payload, label }) => {
        if (!active || !payload?.length) return null;
        return (
            <Box
                sx={{
                    bgcolor: 'background.paper',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    p: 1.5,
                    minWidth: 140,
                    boxShadow: 2,
                }}
            >
                <Typography variant="caption" fontWeight={700} display="block" mb={0.5}>
                    {label}
                </Typography>
                {payload.map((entry) => (
                    <Box key={entry.dataKey} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: entry.color, flexShrink: 0 }} />
                        <Typography variant="caption" color="text.secondary">
                            {entry.name}:
                        </Typography>
                        <Typography variant="caption" fontWeight={700} ml={0.25}>
                            {entry.value}
                        </Typography>
                    </Box>
                ))}
            </Box>
        );
    };

    return (
        <Paper
            elevation={0}
            sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', flex: 1, minWidth: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
        >
            <Typography variant="subtitle1" fontWeight={700} color="text.primary" mb={2}>
                Evolución diaria — últimos 30 días
            </Typography>
            {loading ? (
                <Skeleton variant="rectangular" width="100%" sx={{ borderRadius: 1, flex: 1, minHeight: 260 }} />
            ) : (
                <Box sx={{ flex: 1, minHeight: { xs: 260, md: 0 }, minWidth: 0 }}>
                    <ResponsiveContainer width="100%" height={isMobile ? 260 : '100%'}>
                    <LineChart data={data} margin={{ top: 4, right: isMobile ? 5 : 10, left: 0, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                        <XAxis
                            dataKey="label"
                            tick={{ fontSize: isMobile ? 9 : 11, fill: theme.palette.text.secondary }}
                            interval={isMobile ? 6 : 4}
                        />
                        <YAxis
                            yAxisId="preguntas"
                            orientation="left"
                            tick={{ fontSize: isMobile ? 9 : 11, fill: theme.palette.primary.main }}
                            width={isMobile ? 26 : 36}
                            allowDecimals={false}
                        />
                        <YAxis
                            yAxisId="ventas"
                            orientation="right"
                            tick={{ fontSize: isMobile ? 9 : 11, fill: theme.palette.secondary.main }}
                            width={isMobile ? 26 : 36}
                            allowDecimals={false}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend
                            wrapperStyle={{ fontSize: isMobile ? 10 : 12, paddingTop: 8 }}
                            formatter={(value) => (
                                <span style={{ color: theme.palette.text.secondary }}>{value}</span>
                            )}
                        />
                        <Line
                            yAxisId="preguntas"
                            type="monotone"
                            dataKey="preguntas"
                            stroke={theme.palette.primary.main}
                            strokeWidth={2}
                            dot={false}
                            activeDot={{ r: 4 }}
                            name="Preguntas"
                        />
                        <Line
                            yAxisId="ventas"
                            type="monotone"
                            dataKey="ventas"
                            stroke={theme.palette.secondary.main}
                            strokeWidth={2}
                            dot={false}
                            activeDot={{ r: 4 }}
                            name="Ventas"
                        />
                    </LineChart>
                </ResponsiveContainer>
                </Box>
            )}
        </Paper>
    );
}
