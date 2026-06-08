import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import MetricsResponseTotal from './MetricsResponseTotal';
import MetricsResponseWorkingHours from './MetricsResponseWorkingHours';
import MetricsResponseNworkingHours from './MetricsResponseNworkingHours';
import MetricsResponseWeekend from './MetricsResponseWeekend';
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
      <Grid container spacing={2}>
        <Grid item xs={6} md={3}>
          <Paper elevation={0} sx={{ p: 1.5, display: 'flex', flexDirection: 'column', minHeight: { xs: 100, sm: 130 }, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <MetricsResponseTotal />
          </Paper>
        </Grid>
        <Grid item xs={6} md={3}>
          <Paper elevation={0} sx={{ p: 1.5, display: 'flex', flexDirection: 'column', minHeight: { xs: 100, sm: 130 }, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <MetricsResponseWorkingHours />
          </Paper>
        </Grid>
        <Grid item xs={6} md={3}>
          <Paper elevation={0} sx={{ p: 1.5, display: 'flex', flexDirection: 'column', minHeight: { xs: 100, sm: 130 }, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <MetricsResponseNworkingHours />
          </Paper>
        </Grid>
        <Grid item xs={6} md={3}>
          <Paper elevation={0} sx={{ p: 1.5, display: 'flex', flexDirection: 'column', minHeight: { xs: 100, sm: 130 }, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <MetricsResponseWeekend />
          </Paper>
        </Grid>
      </Grid>

      {/* Volumen de Preguntas */}
      <MetricsPreguntas />

      {/* Heatmap — ancho completo, altura natural según contenido */}
      <HeatmapPreguntas />

      {/* Ventas */}
      <MetricsVentas />
    </Container>
  );
}
