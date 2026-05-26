import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import MetricsResponseTotal from './MetricsResponseTotal';
import MetricsResponseWorkingHours from './MetricsResponseWorkingHours';
import MetricsResponseNworkingHours from './MetricsResponseNworkingHours';
import MetricsResponseWeekend from './MetricsResponseWeekend';
import MetricsPreguntas from './MetricsPreguntas';
import MetricsVentas from './MetricsVentas';
import Chart from './Chart';
import ChartEvolucion from './ChartEvolucion';
import HeatmapPreguntas from './HeatmapPreguntas';

export default function DashboardHome() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Container maxWidth="xl" sx={{ mt: 2, mb: 1 }}>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Chart />
        </Grid>

        <Grid item xs={12}>
          <ChartEvolucion />
        </Grid>

        <Grid item xs={12}>
          <Typography
            variant={isMobile ? 'body1' : 'h6'}
            color="primary"
            fontWeight={700}
            gutterBottom
            mt={2}
          >
            Tiempos de Respuesta Promedios:
          </Typography>
        </Grid>

        <Grid item xs={6} md={4} lg={3}>
          <Paper elevation={0} sx={{ p: 1, display: 'flex', flexDirection: 'column', height: 200, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <MetricsResponseTotal />
          </Paper>
        </Grid>

        <Grid item xs={6} md={4} lg={3}>
          <Paper elevation={0} sx={{ p: 1, display: 'flex', flexDirection: 'column', height: 200, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <MetricsResponseWorkingHours />
          </Paper>
        </Grid>

        <Grid item xs={6} md={4} lg={3}>
          <Paper elevation={0} sx={{ p: 1, display: 'flex', flexDirection: 'column', height: 200, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <MetricsResponseNworkingHours />
          </Paper>
        </Grid>

        <Grid item xs={6} md={4} lg={3}>
          <Paper elevation={0} sx={{ p: 1, display: 'flex', flexDirection: 'column', height: 200, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <MetricsResponseWeekend />
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Typography
            variant={isMobile ? 'body1' : 'h6'}
            color="primary"
            fontWeight={700}
            gutterBottom
            mt={2}
          >
            Volumen de Preguntas:
          </Typography>
        </Grid>

        <Grid item xs={12}>
          <MetricsPreguntas />
        </Grid>

        <Grid item xs={12}>
          <HeatmapPreguntas />
        </Grid>

        <Grid item xs={12}>
          <Typography
            variant={isMobile ? 'body1' : 'h6'}
            color="primary"
            fontWeight={700}
            gutterBottom
            mt={2}
          >
            Ventas del Período:
          </Typography>
        </Grid>

        <Grid item xs={12}>
          <MetricsVentas />
        </Grid>
      </Grid>
    </Container>
  );
}
