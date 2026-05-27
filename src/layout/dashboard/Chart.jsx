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

  return null;
}