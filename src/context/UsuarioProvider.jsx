import { useState, useEffect, createContext } from "react";
import clienteAxios from "../config/axios";
import { useParams } from "react-router-dom";

const UsuarioContext = createContext();
const UsuarioProvider = ({ children }) => {
    const [usuario, setUsuario] = useState({});
    const [loading, setLoading] = useState(true);
    const [preguntasPorResponder, setPreguntasPorResponder] = useState([]);
    const [preguntasRespondidas, setPreguntasRespondidas] = useState([]);
    const [numNot, setNumNot] = useState(0);

    const { token } = useParams();
    console.log(token);
    useEffect(() => {
        const obtenerUsuario = async () => {
            // Obtener el token y decodificarlo
            // Decodificar el token según esta codificacion en el servidor: Buffer.from(token).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
            const decodedToken = Buffer.from(token.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('binary');
            console.log(decodedToken);
            // Si existe la cookie jwt
            if (decodedToken) {
                // Obtener el token jwt
                const jwt = decodedToken;
                // Obtener el usuario autenticado
                const { data } = await clienteAxios.get('/auth-app/usuario-app', {
                    headers: {
                        Authorization: `Bearer ${jwt}`
                    }
                });
                // Guardar el usuario autenticado en el estado
                setUsuario(data);
                // Obtener las preguntas por responder del usuario autenticado
                const preguntasResponder = await clienteAxios.get(`/obtener-preguntas/por-responder/${data._id}`);
                // Guardar las preguntas por responder del usuario autenticado en el estado
                setPreguntasPorResponder(preguntasResponder.data);
                // obtener el número de preguntas por responder
                setNumNot(preguntasResponder.data.length);
                // Obtener las preguntas respondidas del usuario autenticado
                const respuestas = await clienteAxios.get(`/obtener-preguntas/respondidas/${data._id}`);
                // Guardar las preguntas respondidas del usuario autenticado en el estado
                setPreguntasRespondidas(respuestas.data);
            } else {
                // Si no existe la cookie jwt, el usuario no está autenticado
                setUsuario({});
                setPreguntasPorResponder([]);
                setPreguntasRespondidas([]);
            }
            // Desactivar el indicador de carga
            setLoading(false);
        }
        obtenerUsuario();
    }, []);

    if (loading) return null;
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
            setNumNot
        }}>
            {children}
        </UsuarioContext.Provider>
    )
};

export { UsuarioProvider };
export default UsuarioContext;



