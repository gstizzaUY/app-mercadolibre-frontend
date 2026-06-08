import { useState, useEffect } from 'react';
import { Joyride, STATUS } from 'react-joyride';
import { useTheme, alpha } from '@mui/material/styles';
import useUsuario from '../hooks/useUsuario';

const TOUR_HABILITADO = true;

const PASOS = [
  // ── Bienvenida ──────────────────────────────────────────────
  {
    target: 'body',
    title: '¡Bienvenido a YoBot!',
    content:
      'YoBot automatiza la atención al cliente de tu tienda en MercadoLibre usando inteligencia artificial. Este recorrido te mostrará todas las funciones disponibles.',
    placement: 'center',
    disableBeacon: true,
  },
  // ── Barra superior ──────────────────────────────────────────
  {
    target: '[data-tour="bienvenida"]',
    title: 'Barra de navegación',
    content:
      'Acá ves el título de la sección en la que estás, tu nickname, y los accesos rápidos. A la derecha están las notificaciones, el toggle de tema claro/oscuro y tu avatar. El ícono de sonido solo aparece cuando las respuestas automáticas están desactivadas: te avisa con un sonido cuando entra una pregunta nueva que requiere tu atención.',
    placement: 'bottom',
    disableBeacon: true,
  },
  // ── Notificaciones ──────────────────────────────────────────
  {
    target: '[data-tour="notificaciones"]',
    title: 'Preguntas pre-venta pendientes',
    content:
      'Este badge muestra la cantidad de preguntas de compradores que todavía no fueron respondidas. Hacé clic para ir al chat de pre-venta. Disponible en todos los planes.',
    placement: 'bottom',
    disableBeacon: true,
  },
  {
    target: '[data-tour="notificaciones-postventa"]',
    title: 'Mensajes post-venta pendientes',
    content:
      'Este badge muestra los mensajes de compradores después de la venta que esperan tu respuesta. ⚡ Requiere plan MAX. Con STARTER o PLUS el badge aparece pero la sección está bloqueada.',
    placement: 'bottom',
    disableBeacon: true,
  },

  // ── Sidebar: Principal ──────────────────────────────────────
  {
    target: '[data-tour="nav-dashboard"]',
    title: 'Dashboard — Métricas',
    content:
      'Panel principal con indicadores de rendimiento: tiempos de respuesta, evolución diaria de preguntas y ventas, y un heatmap de actividad. Disponible para todos los planes.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="nav-preguntas-pre-venta"]',
    title: 'Chat de pre-venta',
    content:
      'Acá respondés las preguntas de tus compradores antes de la venta. YoBot sugiere respuestas con IA; vos las revisás, editás y enviás. Disponible en todos los planes.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="nav-mensajes"]',
    title: 'Mensajes post-venta',
    content:
      'Chat con compradores después de la venta: coordiná envíos, respondé consultas y gestioná devoluciones. ⚡ Requiere plan MAX. Si tenés STARTER o PLUS, podés ampliar tu plan para acceder.',
    placement: 'right',
    disableBeacon: true,
  },

  // ── Sidebar: Entrenar ───────────────────────────────────────
  {
    target: '[data-tour="nav-documentos"]',
    title: 'Documentos — Entrená a YoBot',
    content:
      'Subí PDFs, manuales, políticas de garantía y más. YoBot los usa como contexto para generar respuestas precisas. ⚡ Requiere plan PLUS o superior.',
    placement: 'right',
    disableBeacon: true,
  },

  // ── Sidebar: Informes ───────────────────────────────────────
  {
    target: '[data-tour="nav-ventas"]',
    title: 'Ventas',
    content:
      'Listado completo de tus ventas en MercadoLibre con filtros por fecha, comprador y estado. ⚡ Requiere plan PLUS o superior.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="nav-preguntas-pendientes"]',
    title: 'Preguntas Pendientes',
    content:
      'Tabla con el listado de todas las preguntas que aún no tienen respuesta. Podés editarlas manualmente y enviarlas a MercadoLibre. Disponible en todos los planes.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="nav-preguntas-respondidas"]',
    title: 'Preguntas Respondidas',
    content:
      'Historial de respuestas generadas por la IA y enviadas a tus compradores. Ideal para auditar la calidad del bot. Disponible en todos los planes.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="nav-exportar"]',
    title: 'Exportar Preguntas',
    content:
      'Descargá todas las preguntas a Excel para análisis externo. Disponible en todos los planes.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="nav-mejorar-publicaciones"]',
    title: 'Mejorar Publicaciones',
    content:
      'Identificá productos donde la IA no tuvo suficiente información para responder. ⚡ Requiere plan PLUS o superior.',
    placement: 'right',
    disableBeacon: true,
  },

  // ── Sidebar: Configuración ──────────────────────────────────
  {
    target: '[data-tour="nav-configuracion"]',
    title: 'Ajustes — El corazón de YoBot',
    content:
      'Acá configurás todo el comportamiento del bot: prompts por tipo de pregunta, horarios, saludos y más. Disponible en todos los planes. Al terminar el recorrido del menú, te sugerimos ir a Ajustes para ver cada sección en detalle.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="nav-cuenta"]',
    title: 'Mi Cuenta',
    content:
      'Panel de suscripción: consultá tu plan actual, compará los planes disponibles y mejorá tu plan desde acá. Disponible en todos los planes.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="nav-usuarios"]',
    title: 'Usuarios',
    content:
      'Gestioná colaboradores que pueden acceder a tu cuenta de YoBot. Creá, editá y eliminá usuarios con diferentes roles. Solo visible para el administrador de la cuenta.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="nav-ayuda"]',
    title: 'Ayuda — Repetir el tour',
    content:
      'Hacé clic acá en cualquier momento para volver a ver este recorrido guiado.',
    placement: 'right',
    disableBeacon: true,
  },

  // ── Transición a Configuración ──────────────────────────────
  {
    target: '[data-tour="nav-configuracion"]',
    title: 'Ahora explorá la Configuración',
    content:
      'Hacé clic en Ajustes en el menú lateral para ver todas las opciones de personalización de YoBot. Una vez ahí, el tour continuará automaticamente mostrándote cada sección.',
    placement: 'right',
    disableBeacon: true,
  },

  // ── Página de Configuración ─────────────────────────────────
  {
    target: '[data-tour="config-titulo"]',
    title: 'Página de Configuración',
    content:
      'Esta página concentra todas las opciones para personalizar YoBot. Cada sección está pensada para un aspecto específico de la atención. Vamos a recorrerlas una por una.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="config-respuestas-auto"]',
    title: 'Respuestas Automáticas',
    content:
      'Activá o desactivá ChatGPT para que responda automáticamente las preguntas de tus publicaciones. Si lo desactivás, YoBot te sugerirá respuestas pero no las enviará sin tu revisión — y aparecerá el ícono de sonido en la barra superior para avisarte de nuevas preguntas. Disponible en todos los planes.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="config-retardo"]',
    title: 'Retardo de respuesta',
    content:
      'Agregá una pausa antes de enviar respuestas automáticas (hasta 15 minutos). Esto hace que el bot parezca más humano y te da tiempo de revisar si querés. Disponible en todos los planes.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="config-confianza"]',
    title: 'Control de confianza',
    content:
      'Activá el control global con el switch principal. Debajo, podés configurarlo por categoría: activalo solo para las categorías donde necesitás precisión (ej: electrónicos) y desactivalo en las que preferís respuestas más flexibles. La configuración por categoría sobrescribe la global. ⚡ Requiere plan PLUS o superior.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="config-programacion"]',
    title: 'Programación Horaria del Bot',
    content:
      'Definí en qué días y horarios querés que YoBot responda automáticamente. Ideal para desactivarlo en horario laboral y activarlo fuera de hora. ⚡ Requiere plan PLUS o superior.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="config-tiendas"]',
    title: 'Tiendas Oficiales',
    content:
      'Si vendés con múltiples tiendas oficiales en MercadoLibre, configurá un saludo personalizado para cada una. ⚡ Requiere plan PLUS o superior.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="config-prompts"]',
    title: 'Prompts personalizados',
    content:
      'El alma de YoBot. Acá le das instrucciones a la IA sobre cómo responder preguntas de precio, medios de pago, garantía, envíos, condición del producto y más. Disponible en todos los planes.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="config-envios-tipo"]',
    title: 'Instrucciones por tipo de envío',
    content:
      'Dentro de la sección de envíos podés dar instrucciones distintas según el método de entrega: ME1 (encomienda), ME2 (courier), Full, retiro en local y envíos personalizados. ⚡ Requiere plan PLUS o superior.',
    placement: 'right',
    disableBeacon: true,
  },
  {
    target: '[data-tour="config-postventa"]',
    title: 'Mensaje post-venta automático',
    content:
      'Este mensaje se envía automáticamente al comprador después de una venta con envío ME1. ⚡ Requiere plan MAX. Con STARTER o PLUS podés ampliar tu plan para habilitarlo.',
    placement: 'top-start',
    disableBeacon: true,
  },
  {
    target: '[data-tour="config-prueba"]',
    title: 'Probá tu configuración',
    content:
      'Escribí una URL de producto y una pregunta de prueba para ver cómo respondería YoBot con tu configuración actual. Tenés 100 pruebas diarias. Disponible en todos los planes.',
    placement: 'top-start',
    disableBeacon: true,
  },

  // ── Final ───────────────────────────────────────────────────
  {
    target: 'body',
    title: '¡Todo listo!',
    content:
      'Ya conocés todas las funciones de YoBot. Las secciones con el ícono 🔒 requieren un plan superior. Podés mejorar tu plan desde "Mi Cuenta" en el menú lateral. Volvé a este tour cuando quieras desde "Ayuda".',
    placement: 'center',
    disableBeacon: true,
  },
];

export default function OnboardingTour({ run, setRun }) {
  const theme = useTheme();
  const { usuario } = useUsuario();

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
      overlayColor: 'rgba(0,0,0,0.35)',
      zIndex: 10000,
      width: typeof window !== 'undefined' && window.innerWidth < 500 ? 290 : 370,
    },
    spotlight: {
      borderRadius: 10,
      boxShadow: [
        `0 0 0 2px ${primary}`,
        `0 0 0 6px ${alpha(primary, 0.28)}`,
        `0 0 40px 8px ${alpha(primary, 0.32)}`,
      ].join(', '),
    },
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
        .react-joyride__overlay {
          background-color: rgba(0,0,0,0.35) !important;
        }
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
        button[data-action="back"] {
          border-radius: 8px !important;
          background: transparent !important;
          border: none !important;
          cursor: pointer !important;
        }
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
        scrollOffset={200}
        spotlightPadding={8}
        floaterProps={{
          styles: {
            floater: {
              filter: `drop-shadow(0 8px 24px ${alpha(primary, 0.30)})`,
              maxWidth: 'calc(100vw - 48px)',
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
