import { io } from 'socket.io-client';

/**
 * Único punto para abrir sockets con el backend.
 * `auth` es una función para que cada reconexión envíe el token vigente.
 */
const crearSocket = (userId) => io(import.meta.env.VITE_BACKEND_URL || window.location.origin, {
    transports: ['websocket'],
    auth: (enviar) => enviar({ userId, token: localStorage.getItem('token') }),
});

export default crearSocket;
