import { useState, useEffect } from 'react';
import { Joyride, STATUS } from 'react-joyride';
import { useTheme, alpha } from '@mui/material/styles';
import useUsuario from '../hooks/useUsuario';

// TODO: cambiar a true cuando se revisen los textos del tour
const TOUR_HABILITADO = false;

const PASOS = [
  {
    target: 'body',
    title: '¡Bienvenido a YoBot!',
    content: 'Este es tu panel de control. Aquí verás en tiempo real las métricas de preguntas y ventas de tu tienda en MercadoLibre.',
    placement: 'center',
    disableBeacon: true,
  },
  {
    target: '[data-tour="nav-dashboard"]',
    title: 'Panel de métricas',
    content: 'Desde aquí accedés al dashboard con los indicadores de rendimiento de tu tienda: tiempos de respuesta, preguntas y ventas.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="nav-preguntas"]',
    title: 'Sección Preguntas',
    content: 'Todas las preguntas de tus compradores: las pendientes de respuesta y las ya gestionadas por el bot.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="nav-respuestas"]',
    title: 'Respuesta con IA',
    content: 'YoBot usa inteligencia artificial para redactar respuestas automáticas. Acá podés ver el historial de respuestas generadas.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="nav-configuracion"]',
    title: 'Configuración del bot',
    content: 'El paso más importante: configurá los horarios de actividad, el tono y el comportamiento del bot para tu tienda.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: 'body',
    title: '¡Todo listo!',
    content: 'Ya conocés lo esencial de YoBot. Podés volver a este tour en cualquier momento haciendo clic en "Ayuda" al final del menú lateral.',
    placement: 'center',
    disableBeacon: true,
  },
];

export default function OnboardingTour({ run, setRun }) {
  const theme = useTheme();
  const { usuario } = useUsuario();

  // Garantiza la transición false→true que react-joyride necesita
  const [internalRun, setInternalRun] = useState(false);
  useEffect(() => {
    if (!TOUR_HABILITADO) return;
    if (run) {
      const t = setTimeout(() => setInternalRun(true), 100);
      return () => clearTimeout(t);
    } else {
      setInternalRun(false);
    }
  }, [run]);

  const handleCallback = ({ status }) => {
    if (status === STATUS.FINISHED || status === STATUS.SKIPPED) {
      setRun(false);
      if (usuario?._id) {
        localStorage.setItem(`onboarding_${usuario._id}`, 'done');
      }
    }
  };

  const isDark = theme.palette.mode === 'dark';
  const primary = theme.palette.primary.main;
  const bg = theme.palette.background.paper;

  const styles = {
    options: {
      primaryColor: primary,
      backgroundColor: bg,
      textColor: theme.palette.text.primary,
      arrowColor: bg,
      // Overlay más oscuro para mayor contraste y foco
      overlayColor: isDark ? 'rgba(0,0,0,0.82)' : 'rgba(0,0,0,0.62)',
      zIndex: 10000,
      width: 370,
    },
    // Spotlight: resalta el elemento objetivo con un halo brillante
    spotlight: {
      borderRadius: 10,
      boxShadow: [
        `0 0 0 2px ${primary}`,
        `0 0 0 6px ${alpha(primary, 0.28)}`,
        `0 0 40px 8px ${alpha(primary, 0.32)}`,
      ].join(', '),
    },
    // Tooltip sin padding propio: cada sección maneja el suyo
    tooltip: {
      borderRadius: 16,
      padding: 0,
      overflow: 'hidden',
      boxShadow: [
        `0 24px 48px ${alpha('#000', isDark ? 0.7 : 0.35)}`,
        `0 0 0 1px ${alpha(primary, 0.18)}`,
      ].join(', '),
      border: `1px solid ${alpha(primary, 0.15)}`,
      backgroundColor: bg,
    },
    tooltipContainer: {
      textAlign: 'left',
    },
    tooltipTitle: {
      fontSize: 15,
      fontWeight: 700,
      letterSpacing: '-0.01em',
      color: primary,
      padding: '18px 20px 10px',
    },
    tooltipContent: {
      fontSize: 13.5,
      lineHeight: 1.65,
      color: theme.palette.text.secondary,
      padding: '0 20px 14px',
    },
    tooltipFooter: {
      padding: '10px 16px 16px',
      borderTop: `1px solid ${theme.palette.divider}`,
    },
    buttonNext: {
      borderRadius: 8,
      fontSize: 13,
      fontWeight: 600,
      padding: '8px 20px',
      backgroundColor: primary,
      color: theme.palette.primary.contrastText,
      letterSpacing: '0.01em',
      boxShadow: `0 4px 14px ${alpha(primary, 0.45)}`,
      outline: 'none',
      border: 'none',
      cursor: 'pointer',
    },
    buttonBack: {
      borderRadius: 8,
      fontSize: 13,
      padding: '8px 14px',
      color: theme.palette.text.secondary,
      marginRight: 6,
      outline: 'none',
      border: 'none',
      backgroundColor: 'transparent',
    },
    buttonSkip: {
      fontSize: 12,
      color: theme.palette.text.disabled,
      outline: 'none',
    },
    buttonClose: {
      color: theme.palette.text.secondary,
      outline: 'none',
    },
  };

  return (
    <>
      {/* Estilos CSS del tour: overlay, spotlight pulsante y botones */}
      <style>{`
        @keyframes tourSpotlightPulse {
          0%   { box-shadow: 0 0 0 2px ${primary}, 0 0 0 6px ${alpha(primary, 0.28)}, 0 0 40px 8px ${alpha(primary, 0.32)}; }
          50%  { box-shadow: 0 0 0 2px ${primary}, 0 0 0 10px ${alpha(primary, 0.18)}, 0 0 55px 12px ${alpha(primary, 0.22)}; }
          100% { box-shadow: 0 0 0 2px ${primary}, 0 0 0 6px ${alpha(primary, 0.28)}, 0 0 40px 8px ${alpha(primary, 0.32)}; }
        }
        .__floater__open { animation: none; }
        .react-joyride__spotlight {
          animation: tourSpotlightPulse 2.2s ease-in-out infinite !important;
        }
        /* Fuerza el overlay oscuro independientemente del tema */
        .react-joyride__overlay {
          background-color: ${isDark ? 'rgba(0,0,0,0.82)' : 'rgba(0,0,0,0.62)'} !important;
        }
        /* Botón primario (Siguiente / ¡Listo!) */
        button[data-action="primary"] {
          border-radius: 8px !important;
          background-color: ${primary} !important;
          color: ${theme.palette.primary.contrastText} !important;
          border: none !important;
          cursor: pointer !important;
          font-weight: 600 !important;
          box-shadow: 0 4px 14px ${alpha(primary, 0.45)} !important;
        }
        button[data-action="primary"]:hover {
          opacity: 0.88 !important;
        }
        /* Botón Volver */
        button[data-action="back"] {
          border-radius: 8px !important;
          background: transparent !important;
          border: none !important;
          cursor: pointer !important;
        }
        /* Botón Saltar y Cerrar */
        button[data-action="skip"],
        button[data-action="close"] {
          cursor: pointer !important;
          background: transparent !important;
          border: none !important;
        }
      `}</style>
      <Joyride
        steps={PASOS}
        run={internalRun}
        continuous
        showSkipButton
        showProgress
        disableOverlayClose
        scrollToFirstStep
        spotlightPadding={8}
        floaterProps={{
          styles: {
            floater: {
              filter: `drop-shadow(0 8px 24px ${alpha(primary, 0.30)})`,
            },
          },
        }}
        callback={handleCallback}
        styles={styles}
        locale={{
          back: 'Anterior',
          close: 'Cerrar',
          last: '¡Listo!',
          next: 'Siguiente →',
          skip: 'Saltar tour',
        }}
      />
    </>
  );
}
