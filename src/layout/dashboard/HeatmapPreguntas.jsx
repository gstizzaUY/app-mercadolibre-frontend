import { useEffect, useState } from 'react';
import { Box, Paper, Typography, Skeleton, Tooltip } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import useUsuario from '../../hooks/useUsuario';
import clienteAxios from '../../config/axios';

const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const HORAS = Array.from({ length: 24 }, (_, i) => i);

// Interpola entre gris muy claro (#ebedf0) → azul vivo (#1565C0) pasando por un tono medio
const interpolateColor = (ratio, theme) => {
    if (ratio === 0) {
        // En modo oscuro usar un tono más oscuro para los ceros
        return theme.palette.mode === 'dark' ? '#1e2a38' : '#ebedf0';
    }
    // Paradas: low=celeste suave, high=azul intenso
    const stops = [
        [0.001, [196, 219, 249]],  // #c4dbf9 casi blanco-azul
        [0.35,  [91,  141, 230]],  // #5B8DE6 azul medio
        [0.70,  [30,  100, 200]],  // #1e64c8 azul fuerte
        [1.0,   [10,  60,  160]],  // #0a3ca0 azul oscuro intenso
    ];

    let lower = stops[0];
    let upper = stops[stops.length - 1];
    for (let i = 0; i < stops.length - 1; i++) {
        if (ratio >= stops[i][0] && ratio <= stops[i + 1][0]) {
            lower = stops[i];
            upper = stops[i + 1];
            break;
        }
    }

    const range = upper[0] - lower[0];
    const t = range === 0 ? 1 : (ratio - lower[0]) / range;
    const r = Math.round(lower[1][0] + (upper[1][0] - lower[1][0]) * t);
    const g = Math.round(lower[1][1] + (upper[1][1] - lower[1][1]) * t);
    const b = Math.round(lower[1][2] + (upper[1][2] - lower[1][2]) * t);
    return `rgb(${r},${g},${b})`;
};

export default function HeatmapPreguntas() {
    const { usuario } = useUsuario();
    const theme = useTheme();
    const [matrix, setMatrix] = useState(null);
    const [loading, setLoading] = useState(true);
    const [maxVal, setMaxVal] = useState(1);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const { data: res } = await clienteAxios.get(
                    `/metricas/heatmap-preguntas/${usuario.mercadolibre.user.user_id}`
                );
                setMatrix(res.matrix);
                const max = Math.max(...res.matrix.flat());
                setMaxVal(max || 1);
            } catch {
                setMatrix(Array.from({ length: 7 }, () => Array(24).fill(0)));
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const GAP = 3;
    const LABEL_W = 38;

    const LEGEND_STOPS = [0, 0.25, 0.5, 0.75, 1];

    return (
        <Paper
            elevation={0}
            sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}
        >
            <Typography variant="subtitle1" fontWeight={700} color="text.primary" mb={0.5}>
                Densidad de preguntas por hora
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" mb={2}>
                Últimos 30 días · cada cuadro = franja de 1 hora en un día de la semana
            </Typography>

            {loading ? (
                <Skeleton variant="rectangular" width="100%" height={230} sx={{ borderRadius: 1 }} />
            ) : (
                <Box sx={{ pb: 1 }}>
                    {/* ---- Encabezado de horas ---- */}
                    <Box sx={{ display: 'flex', ml: `${LABEL_W}px`, mb: `${GAP}px`, gap: `${GAP}px` }}>
                        {HORAS.map((h) => (
                            <Box
                                key={h}
                                sx={{ flex: 1, minWidth: 0, textAlign: 'center' }}
                            >
                                {h % 3 === 0 && (
                                    <Typography
                                        component="span"
                                        sx={{ fontSize: 10, color: 'text.secondary', lineHeight: 1 }}
                                    >
                                        {h}h
                                    </Typography>
                                )}
                            </Box>
                        ))}
                    </Box>

                    {/* ---- Filas (días) ---- */}
                    {matrix.map((row, dayIdx) => (
                        <Box
                            key={dayIdx}
                            sx={{ display: 'flex', alignItems: 'center', mb: `${GAP}px`, gap: `${GAP}px` }}
                        >
                            {/* Etiqueta del día */}
                            <Box sx={{ width: LABEL_W, flexShrink: 0, textAlign: 'right', pr: 1 }}>
                                <Typography
                                    component="span"
                                    sx={{ fontSize: 11, color: 'text.secondary', fontWeight: 500 }}
                                >
                                    {DIAS[dayIdx]}
                                </Typography>
                            </Box>

                            {/* Celdas por hora — flex: 1 + aspectRatio para llenar el ancho */}
                            {row.map((val, hourIdx) => {
                                const ratio = val / maxVal;
                                const bg = interpolateColor(ratio, theme);
                                return (
                                    <Tooltip
                                        key={hourIdx}
                                        title={`${DIAS[dayIdx]} ${hourIdx}:00–${hourIdx + 1}:00 · ${val} pregunta${val !== 1 ? 's' : ''}`}
                                        placement="top"
                                        arrow
                                        disableInteractive
                                    >
                                        <Box
                                            sx={{
                                                flex: 1,
                                                minWidth: 0,
                                                aspectRatio: '1',
                                                bgcolor: bg,
                                                borderRadius: 0.6,
                                                cursor: 'default',
                                                transition: 'transform 0.1s, opacity 0.1s',
                                                '&:hover': {
                                                    transform: 'scale(1.15)',
                                                    opacity: 0.9,
                                                    zIndex: 1,
                                                },
                                            }}
                                        />
                                    </Tooltip>
                                );
                            })}
                        </Box>
                    ))}

                    {/* ---- Leyenda de color ---- */}
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            mt: 1.5,
                            ml: `${LABEL_W}px`,
                            gap: 0.5,
                        }}
                    >
                        <Typography sx={{ fontSize: 10, color: 'text.secondary', mr: 0.5 }}>
                            Menos
                        </Typography>
                        {LEGEND_STOPS.map((r) => (
                            <Box
                                key={r}
                                sx={{
                                    width: 14,
                                    height: 14,
                                    bgcolor: interpolateColor(r, theme),
                                    borderRadius: 0.3,
                                    border: '1px solid',
                                    borderColor: 'divider',
                                }}
                            />
                        ))}
                        <Typography sx={{ fontSize: 10, color: 'text.secondary', ml: 0.5 }}>
                            Más
                        </Typography>
                        <Typography sx={{ fontSize: 10, color: 'text.secondary', ml: 2 }}>
                            (máx: {maxVal})
                        </Typography>
                    </Box>
                </Box>
            )}
        </Paper>
    );
}
