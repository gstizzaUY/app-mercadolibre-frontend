import React, { useEffect, useState } from 'react';
import { Container, Typography, Grid, Paper, CircularProgress } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import useUsuario from '../hooks/useUsuario';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const Informes = () => {
    const { usuario, preguntasRespondidas, preguntasPorResponder } = useUsuario();
    const [preguntasPorProducto, setPreguntasPorProducto] = useState([]);
    const [tiemposDeRespuesta, setTiemposDeRespuesta] = useState([]);
    const [respuestasPorDia, setRespuestasPorDia] = useState([]);
    const [tiempoPromedioPorDia, setTiempoPromedioPorDia] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        try {
            // Calcular preguntas por producto
            const preguntasPorProductoMap = {};
            preguntasRespondidas.forEach(pregunta => {
                if (!preguntasPorProductoMap[pregunta.producto]) {
                    preguntasPorProductoMap[pregunta.producto] = 0;
                }
                preguntasPorProductoMap[pregunta.producto]++;
            });
            const preguntasPorProductoData = Object.keys(preguntasPorProductoMap).map(producto => ({
                title: producto,
                cantidad: preguntasPorProductoMap[producto]
            }));
            setPreguntasPorProducto(preguntasPorProductoData);

            // Calcular tiempos de respuesta
            const tiemposDeRespuestaMap = {};
            preguntasRespondidas.forEach(pregunta => {
                const tiempoRespuesta = (new Date(pregunta.fechaRespuesta) - new Date(pregunta.fechaPregunta)) / (1000 * 60); // en minutos
                if (!tiemposDeRespuestaMap[tiempoRespuesta]) {
                    tiemposDeRespuestaMap[tiempoRespuesta] = 0;
                }
                tiemposDeRespuestaMap[tiempoRespuesta]++;
            });
            const tiemposDeRespuestaData = Object.keys(tiemposDeRespuestaMap).map(tiempo => ({
                name: `${tiempo} min`,
                value: tiemposDeRespuestaMap[tiempo]
            }));
            setTiemposDeRespuesta(tiemposDeRespuestaData);

            // Calcular respuestas por día
            const respuestasPorDiaMap = {};
            preguntasRespondidas.forEach(pregunta => {
                const fecha = new Date(pregunta.fechaRespuesta).toLocaleDateString();
                if (!respuestasPorDiaMap[fecha]) {
                    respuestasPorDiaMap[fecha] = 0;
                }
                respuestasPorDiaMap[fecha]++;
            });
            const respuestasPorDiaData = Object.keys(respuestasPorDiaMap).map(fecha => ({
                date: fecha,
                respuestas: respuestasPorDiaMap[fecha]
            }));
            setRespuestasPorDia(respuestasPorDiaData);

            // Calcular tiempo promedio de respuesta por día
            const tiempoPromedioPorDiaMap = {};
            preguntasRespondidas.forEach(pregunta => {
                const fecha = new Date(pregunta.fechaRespuesta).toLocaleDateString();
                const tiempoRespuesta = (new Date(pregunta.fechaRespuesta) - new Date(pregunta.fechaPregunta)) / (1000 * 60); // en minutos
                if (!tiempoPromedioPorDiaMap[fecha]) {
                    tiempoPromedioPorDiaMap[fecha] = { totalTiempo: 0, count: 0 };
                }
                tiempoPromedioPorDiaMap[fecha].totalTiempo += tiempoRespuesta;
                tiempoPromedioPorDiaMap[fecha].count++;
            });
            const tiempoPromedioPorDiaData = Object.keys(tiempoPromedioPorDiaMap).map(fecha => ({
                date: fecha,
                tiempoPromedio: tiempoPromedioPorDiaMap[fecha].totalTiempo / tiempoPromedioPorDiaMap[fecha].count
            }));
            setTiempoPromedioPorDia(tiempoPromedioPorDiaData);

            setCargando(false);
        } catch (error) {
            setError(error);
            setCargando(false);
        }
    }, [preguntasRespondidas, preguntasPorResponder]);

    if (cargando) {
        return <CircularProgress />;
    }

    if (error) {
        return <Typography variant="h6" color="error">Error al cargar los datos: {error.message}</Typography>;
    }

    return (
        <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" fontWeight={700} color="primary" gutterBottom>
                Informes de Preguntas y Respuestas
            </Typography>
            <Grid container spacing={4}>
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" fontWeight={700} color="primary" gutterBottom>
                            Publicaciones con más preguntas
                        </Typography>
                        <BarChart
                            width={500}
                            height={300}
                            data={preguntasPorProducto}
                            margin={{
                                top: 5, right: 30, left: 20, bottom: 5,
                            }}
                        >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="title" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="cantidad" fill="#8884d8" />
                        </BarChart>
                    </Paper>
                </Grid>
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" fontWeight={700} color="primary" gutterBottom>
                            Tiempos de Respuesta
                        </Typography>
                        <PieChart width={400} height={400}>
                            <Pie
                                data={tiemposDeRespuesta}
                                cx={200}
                                cy={200}
                                labelLine={false}
                                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {tiemposDeRespuesta.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </Paper>
                </Grid>
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" fontWeight={700} color="primary" gutterBottom>
                            Respuestas por Día
                        </Typography>
                        <LineChart
                            width={500}
                            height={300}
                            data={respuestasPorDia}
                            margin={{
                                top: 5, right: 30, left: 20, bottom: 5,
                            }}
                        >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey="respuestas" stroke="#8884d8" />
                        </LineChart>
                    </Paper>
                </Grid>
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" fontWeight={700} color="primary" gutterBottom>
                            Tiempo Promedio de Respuesta por Día
                        </Typography>
                        <LineChart
                            width={500}
                            height={300}
                            data={tiempoPromedioPorDia}
                            margin={{
                                top: 5, right: 30, left: 20, bottom: 5,
                            }}
                        >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey="tiempoPromedio" stroke="#82ca9d" />
                        </LineChart>
                    </Paper>
                </Grid>
            </Grid>
        </Container>
    );
};

export default Informes;