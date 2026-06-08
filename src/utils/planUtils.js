// Niveles de plan: mayor número = más features
export const PLAN_LEVELS = { TRIAL: 0, STARTER: 1, PLUS: 2, MAX: 3 };

// Features incluidas por plan (espejo del backend/config/plans.js)
export const PLAN_FEATURES = {
  STARTER: [
    'Preguntas pre-venta ilimitadas',
    'Respuestas con IA ilimitadas',
    'Retraso programado en respuestas',
    'Reportes básicos',
    'Soporte por correo electrónico',
  ],
  PLUS: [
    'Todo lo de STARTER',
    'Programación horaria del bot',
    'Mensaje post-venta ME1 automático',
    'Documentos como contexto de IA',
    'Control de confianza en respuestas',
    'Reportes avanzados',
    'Soporte prioritario',
  ],
  MAX: [
    'Todo lo de PLUS',
    'Mensajes post-venta manuales y con IA',
    'Soporte prioritario 24/7',
  ],
};

// Precios en USD
export const PLAN_PRICES = {
  STARTER: { monthly: 100, yearly: 1020, yearlyMonthly: 85 },
  PLUS:    { monthly: 199, yearly: 1910.4, yearlyMonthly: 159.2 },
  MAX:     { monthly: 299, yearly: 2691, yearlyMonthly: 224.25 },
};

// IDs de PayPal producción (espejo del backend/config/plans.js)
export const PAYPAL_PLAN_IDS = {
  STARTER: { monthly: 'P-5VD61646DP163012ENINHL6A', yearly: 'P-9WY02555W92282647NINHQFY' },
  PLUS:    { monthly: 'P-315990007B729682ENINHQQI', yearly: 'P-73L46456SA235691RNINHQYQ' },
  MAX:     { monthly: 'P-357997217P147224FNINHRCQ', yearly: 'P-79G94626KP263632VNINHRJY' },
};

/**
 * Devuelve el plan efectivo del usuario para evaluar acceso:
 * - status === 'TRIAL'  → 'MAX'  (acceso completo durante el período de prueba)
 * - status === 'ACTIVE' → plan_name real del usuario
 * - cualquier otro      → null   (sin acceso a features de pago)
 */
export function getEffectivePlan(usuario) {
  const status = usuario?.paypal?.suscription?.status;
  if (status === 'TRIAL') return 'MAX';
  if (status === 'ACTIVE') return usuario?.paypal?.suscription?.plan_name ?? null;
  return null;
}

/**
 * Devuelve true si el usuario tiene acceso al plan requerido.
 */
export function hasAccess(usuario, requiredPlan) {
  const effective = getEffectivePlan(usuario);
  if (!effective) return false;
  return (PLAN_LEVELS[effective] ?? 0) >= (PLAN_LEVELS[requiredPlan] ?? 0);
}

/**
 * Devuelve el nombre del plan real del usuario (lo que se muestra en UI).
 * No toma en cuenta el TRIAL boost.
 */
export function getUserPlanName(usuario) {
  return usuario?.paypal?.suscription?.plan_name ?? 'TRIAL';
}
