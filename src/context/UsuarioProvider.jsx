import { useState, useEffect, createContext } from "react";
import PropTypes from 'prop-types';
import clienteAxios from "../config/axios";
import { pedirRespondidas, refrescarRespondidas } from '../helpers/preguntasRespondidas';

/**
 * Contexto para manejar el estado del usuario autenticado
 * @type {React.Context}
 */
const UsuarioContext = createContext();

/**
 * Proveedor del contexto de usuario que maneja la autenticación y datos del usuario
 * @param {Object} props - Propiedades del componente
 * @param {React.ReactNode} props.children - Componentes hijos que tendrán acceso al contexto
 * @returns {JSX.Element} Proveedor del contexto con el estado del usuario
 */
const UsuarioProvider = ({ children }) => {
    /**
     * Estado del usuario autenticado
     * @type {[Object, Function]}
     */
    const [usuario, setUsuario] = useState({});
    
    /**
     * Estado de carga para mostrar loading mientras se obtienen los datos
     * @type {[boolean, Function]}
     */
    const [loading, setLoading] = useState(true);
    
    /**
     * Array de preguntas pendientes por responder del usuario
     * @type {[Array, Function]}
     */
    const [preguntasPorResponder, setPreguntasPorResponder] = useState([]);
    
    /**
     * Array de preguntas ya respondidas por el usuario
     * @type {[Array, Function]}
     */
    const [preguntasRespondidas, setPreguntasRespondidas] = useState([]);
    
    /**
     * Número de notificaciones pendientes (preguntas por responder)
     * @type {[number, Function]}
     */
    const [numNot, setNumNot] = useState(0);

    // AGREGAR: Estado para controlar el sonido globalmente
    const [soundEnabled, setSoundEnabled] = useState(() => localStorage.getItem('yobot_sound') === 'true');
    const [numPostVentaNot, setNumPostVentaNot] = useState(0);
    const [numClaimsPending, setNumClaimsPending] = useState(0);

    /**
     * Efecto que se ejecuta al montar el componente para obtener los datos del usuario autenticado
     * Verifica si existe un token válido en localStorage y carga los datos correspondientes
     */
    useEffect(() => {
        /**
         * Función asíncrona que obtiene los datos del usuario autenticado
         * Maneja dos tipos de tokens: token.id (usuario app) y token.id2 (usuario perfil)
         * @async
         * @function obtenerUsuario
         * @returns {Promise<void>}
         */
        const obtenerUsuario = async () => {
            const jwt = localStorage.getItem('token');
            
            // Verificar si existe un token válido
            if (!jwt || jwt === 'null' || jwt === 'undefined' || jwt === '') {
                setUsuario({});
                setPreguntasPorResponder([]);
                setPreguntasRespondidas([]);
                setNumNot(0);
                setLoading(false);
                return;
            }

            let userData = null;

            try {
                // Decodificar el token JWT para obtener la información del usuario
                const decodedToken = atob(jwt.split('.')[1]);
                const token = JSON.parse(decodedToken);

                // Manejo para usuarios de tipo "app" (token.id)
                if (token.id) {
                    const { data } = await clienteAxios.get('/auth-app/usuario-app', {
                        headers: { Authorization: `Bearer ${jwt}` }
                    });
                    if (data) userData = data;
                }

                // Manejo para usuarios de tipo "perfil" (token.id2)
                if (token.id2) {
                    const { data } = await clienteAxios.get('/app-user/perfil', {
                        headers: { Authorization: `Bearer ${jwt}` }
                    });
                    if (data) userData = data;
                }

                if (userData) {
                    setUsuario(userData);
                    // Guardar preferencia de tema en localStorage para evitar flash en la próxima carga
                    if (userData.config?.theme) {
                        localStorage.setItem('yobot_theme', userData.config.theme);
                    }
                }
            } catch (error) {
                console.error('Error al obtener usuario:', error);
                setUsuario({});
            } finally {
                // Desbloquear la UI en cuanto el perfil está listo,
                // sin esperar la carga de preguntas
                setLoading(false);
            }

            // Cargar preguntas en segundo plano (paralelo, no bloquea el dashboard)
            if (userData?._id) {
                try {
                    const [preguntasResponder, respuestas] = await Promise.all([
                        clienteAxios.get(`/obtener-preguntas/por-responder/${userData._id}`),
                        pedirRespondidas(userData._id)
                    ]);
                    setPreguntasPorResponder(preguntasResponder.data || []);
                    setNumNot(preguntasResponder.data?.length || 0);
                    setPreguntasRespondidas((actuales) => refrescarRespondidas(actuales, respuestas));
                } catch (error) {
                    console.error('Error al cargar preguntas:', error);
                    setPreguntasPorResponder([]);
                    setPreguntasRespondidas([]);
                    setNumNot(0);
                }
            }
        };
        
        obtenerUsuario();
    }, []);

    return (
        <UsuarioContext.Provider value={{
            usuario,
            setUsuario,
            loading,
            preguntasPorResponder,
            setPreguntasPorResponder,
            preguntasRespondidas,
            setPreguntasRespondidas,
            numNot,
            setNumNot,
            soundEnabled,
            setSoundEnabled,
            numPostVentaNot,
            setNumPostVentaNot,
            numClaimsPending,
            setNumClaimsPending
        }}>
            {children}
        </UsuarioContext.Provider>
    )
};

// Agregar la validación de PropTypes
UsuarioProvider.propTypes = {
    children: PropTypes.node.isRequired
};

export { UsuarioProvider };
export default UsuarioContext;