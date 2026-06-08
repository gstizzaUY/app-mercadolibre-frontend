// ─── Usuario base ──────────────────────────────────────────────────────────
export const mockUsuario = {
  _id: 'user123',
  nombre: 'Vendedor Test',
  mercadolibre: {
    user: {
      user_id: 12345,
      nickname: 'VENDEDOR_TEST',
    },
  },
  config: { chatGPTEnabled: true, theme: 'light' },
  paypal: { suscription: { status: 'ACTIVE' } },
  appUsers: [],
};

export const mockUsuarioSinIA = {
  ...mockUsuario,
  config: { chatGPTEnabled: false, theme: 'light' },
};

// ─── Preguntas Pre-Venta ────────────────────────────────────────────────────

/** Genera una pregunta pendiente (UNANSWERED) */
export const makePregunta = (overrides = {}) => ({
  _id: `q_${Math.random().toString(36).slice(2)}`,
  id: Math.floor(Math.random() * 1_000_000),
  seller_id: 12345,
  status: 'UNANSWERED',
  text: '¿El producto viene con garantía?',
  createdAt: '2026-05-28T10:00:00.000Z',
  updatedAt: '2026-05-28T10:00:00.000Z',
  from: { id: 99001, nickname: 'COMPRADOR_UNO' },
  item: {
    id: 'MLU10001',
    title: 'Notebook Lenovo IdeaPad',
    price: 45000,
    currency_id: 'UYU',
    available_quantity: 5,
    secure_thumbnail: 'https://http2.mlstatic.com/notebook.jpg',
    permalink: 'https://www.mercadolibre.com.uy/notebook',
  },
  answer: null,
  ...overrides,
});

/** Genera una pregunta con sugerencia de respuesta IA */
export const makePreguntaConIA = (overrides = {}) =>
  makePregunta({
    answer: { text: 'Sí, cuenta con 12 meses de garantía oficial del fabricante.' },
    ...overrides,
  });

/** Genera una pregunta ya respondida (ANSWERED) */
export const makePreguntaRespondida = (overrides = {}) =>
  makePregunta({
    status: 'ANSWERED',
    answer: { text: 'Sí, tiene garantía.', date_created: '2026-05-28T11:00:00.000Z' },
    ...overrides,
  });

/** Dos preguntas del mismo comprador sobre el mismo ítem (forman una conversación) */
export const makeConversacionDobleComprador = () => {
  const base = { from: { id: 88001, nickname: 'COMPRADOR_DOS' }, item: { id: 'MLU20002', title: 'Monitor Samsung 27"', price: 20000, currency_id: 'UYU', available_quantity: 3, secure_thumbnail: '', permalink: '' } };
  return [
    makePregunta({ ...base, text: '¿Tiene salida HDMI?', createdAt: '2026-05-28T09:00:00.000Z' }),
    makePregunta({ ...base, text: '¿Resolución 4K?', createdAt: '2026-05-28T09:30:00.000Z' }),
  ];
};

// ─── Ventas Post-Venta ──────────────────────────────────────────────────────

export const makeVenta = (overrides = {}) => ({
  _id: `sale_${Math.random().toString(36).slice(2)}`,
  sale_id: Math.floor(Math.random() * 1_000_000),
  date_created: '2026-05-28T09:00:00.000Z',
  buyer: {
    id: 77001,
    nickname: 'COMPRADOR_VENTA',
    first_name: 'María',
    last_name: 'López',
  },
  item: {
    id: 'MLU30003',
    title: 'Colchón Tempur Pro',
    price: 80000,
    quantity: 1,
    currency_id: 'UYU',
    secure_thumbnail: 'https://http2.mlstatic.com/colchon.jpg',
    permalink: 'https://www.mercadolibre.com.uy/colchon',
  },
  payment: { total_paid_amount: 80000 },
  shipping: { shipping_mode: 'me2', status: 'ready_to_ship' },
  message_sent: false,
  ...overrides,
});

/** Genera un mensaje de venta enviado por el comprador */
export const makeMensajeComprador = (saleId, overrides = {}) => ({
  id: `msg_${Math.random().toString(36).slice(2)}`,
  date: '2026-05-28T10:00:00.000Z',
  from: { user_id: 77001, role: 'buyer' },
  to: { user_id: 12345, role: 'seller' },
  text: '¿Cuándo llega mi pedido?',
  message_resources: null,
  ...overrides,
});

/** Genera un mensaje de venta enviado por el vendedor */
export const makeMensajeVendedor = (saleId, overrides = {}) => ({
  id: `msg_${Math.random().toString(36).slice(2)}`,
  date: '2026-05-28T11:00:00.000Z',
  from: { user_id: 12345, role: 'seller' },
  to: { user_id: 77001, role: 'buyer' },
  text: 'Tu pedido llega en 3 días hábiles.',
  message_resources: null,
  ...overrides,
});
