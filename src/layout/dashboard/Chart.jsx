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
import { darkTheme, mdTheme } from '../../theme';
import useUsuario from '../../hooks/useUsuario';

export default function Chart() {
  const { usuario, setUsuario } = useUsuario();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [userTheme, setUserTheme] = useState(usuario.config.theme);

  const specificUserIds = [153220560, 312330654]; // Agrega aquí los IDs que necesites
  const isSpecificUser = specificUserIds.includes(usuario.mercadolibre.user.user_id);

  return (
    <ThemeProvider theme={userTheme === 'dark' ? darkTheme : mdTheme}>
        <Grid>
          <Grid item xs={12} md={12} lg={12}>
              <Typography
                variant= {isMobile ? 'h4' : 'h3'}
                fontWeight={700}
                color="primary"
                align= 'left'
                mt={2}
                mb={2}
              >
                {isSpecificUser ? '' : 'Bienvenidos a YoBot!'}
              </Typography>
          </Grid>
          <Grid item xs={12} md={12} lg={12} xl={12}>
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
                {isSpecificUser 
                  ? 'Responde las preguntas al instante y de forma automática, sin necesidad de que estés conectado. Además, te permite crear respuestas personalizadas para tus publicaciones. Puedes configurar la aplicación para responder automáticamente o en modo sugerencia, para que tú puedas revisar y editar las respuestas antes de que se publiquen. La aplicación te permite mejorar el tiempo de respuesta y la calidad de tus respuestas, lo que te ayudará a vender más y a mejorar tu reputación en MercadoLibre.'
                  : 'YoBot responde las preguntas al instante y de forma automática, sin necesidad de que estés conectado. Además, te permite crear respuestas personalizadas para tus publicaciones. Puedes configurar YoBot para responder automáticamente o en modo sugerencia, para que tú puedas revisar y editar las respuestas antes de que se publiquen. YoBot te permite mejorar el tiempo de respuesta y la calidad de tus respuestas, lo que te ayudará a vender más y a mejorar tu reputación en MercadoLibre.'
                }
                </Typography>
              </AccordionDetails>
            </Accordion>
          </Grid>
        </Grid>
    </ThemeProvider>
  );
}