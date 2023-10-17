import * as React from 'react';
import { useState } from 'react';
import { ThemeProvider, useTheme } from '@mui/material/styles';
import { Container, Typography, useMediaQuery } from '@mui/material';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { darkTheme, mdTheme } from './Dashboard';
import useUsuario from '../../hooks/useUsuario';

export default function Chart() {
  const { usuario, setUsuario } = useUsuario();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [userTheme, setUserTheme] = useState(usuario.config.theme);

  return (
    <ThemeProvider theme={userTheme === 'dark' ? darkTheme : mdTheme}>
      <Container maxWidth="lg" style={{ marginTop: "5px" }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={12} lg={12}>
            <Paper
              sx={{
                display: 'flex',
                flexDirection: 'column',
                // modificar la altura del paper según el tamaño de la pantalla
                height: 50,
              }}
            >
              <Typography
                variant="h4"
                color="primary"
                gutterBottom
                align={isMobile ? 'center' : 'left'} // Center on mobile, left on larger screens7
                mt={3}
              >
                Bienvenidos a YoBot!
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} md={12} lg={12}>
          <Accordion>
              <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                aria-controls="panel1a-content"
                id="panel1a-header"
              >
                <Typography>Responde automáticamente con tecnología de ChatGPT</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography>
                YoBot responde las preguntas al instante y de forma automática, sin necesidad de que estés conectado. Además, te permite crear respuestas personalizadas para tus publicaciones. Puedes configurar YoBot para respoder automáticamente o en modo sugerencia, para que tú puedas revisar y editar las respuestas antes de que se publiquen. YoBot te permite mejorar el tiempo de respuesta y la calidad de tus respuestas, lo que te ayudará a vender más y a mejorar tu reputación en MercadoLibre.
                </Typography>
              </AccordionDetails>
            </Accordion>

          </Grid>
        </Grid>
      </Container>
    </ThemeProvider>
  );
}