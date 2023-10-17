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
                height: isMobile ? 400 : 240,
              }}
            >
              <Typography
                variant="h4"
                color="primary"
                gutterBottom
                align={isMobile ? 'center' : 'left'} // Center on mobile, left on larger screens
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
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse
                  malesuada lacus ex, sit amet blandit leo lobortis eget.
                </Typography>
              </AccordionDetails>
            </Accordion>

          </Grid>
        </Grid>
      </Container>
    </ThemeProvider>
  );
}