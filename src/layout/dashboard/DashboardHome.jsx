import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import TiemposRespuesta from './TiemposRespuesta';
import MetricsPreguntas from './MetricsPreguntas';
import MetricsVentas from './MetricsVentas';
import ChartEvolucion from './ChartEvolucion';
import HeatmapPreguntas from './HeatmapPreguntas';

export default function DashboardHome() {
  return (
    <Container
      maxWidth="xl"
      sx={{
        mt: { xs: 4, md: 2 },
        mb: { xs: 4, md: 4 },
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
      }}
    >
      {/* Gráfico evolución — ancho completo */}
      <Box sx={{ width: '100%', height: { xs: 300, md: 360 }, display: 'flex', overflow: 'hidden' }}>
        <ChartEvolucion />
      </Box>

      {/* Tiempos de respuesta */}
      <TiemposRespuesta />

      {/* Volumen de Preguntas */}
      <MetricsPreguntas />

      {/* Heatmap — ancho completo, altura natural según contenido */}
      <HeatmapPreguntas />

      {/* Ventas */}
      <MetricsVentas />
    </Container>
  );
}
