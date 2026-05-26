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

  const specificUserIds = [
    425901767,
    312330654,
    227892423,
    256324891,
    256189964,
    2587221833,
    189600743,
    430009374
  ];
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
                {isSpecificUser
                  ? `Hola, ${usuario.mercadolibre.user.nickname}`
                  : `Bienvenido a YoBot, ${usuario.mercadolibre.user.nickname}`}
              </Typography>
          </Grid>
          <Grid item xs={12} md={12} lg={12} xl={12}>
          <Accordion>
              <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                aria-controls="panel1a-content"
                id="panel1a-header"
              >
                <Typography>Automatización inteligente de preguntas para MercadoLibre</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography>
                {isSpecificUser 
                  ? 'Esta plataforma responde las preguntas de tus compradores de forma automática, las 24 horas del día, usando inteligencia artificial. Podés configurar el modo de respuesta —automático o sugerido— y personalizar las respuestas por publicación. Cuanto más rápido respondés, mejor es tu reputación en MercadoLibre.'
                  : 'YoBot responde las preguntas de tus compradores de forma automática, las 24 horas del día, usando inteligencia artificial. Podés configurar el modo de respuesta —automático o sugerido— y personalizar las respuestas por publicación. Cuanto más rápido respondés, mejor es tu reputación en MercadoLibre.'
                }
                </Typography>
              </AccordionDetails>
            </Accordion>
          </Grid>
        </Grid>
    </ThemeProvider>
  );
}