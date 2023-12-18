import { useState, useEffect, createContext } from "react";
import clienteAxios from "../config/axios";

const UsuarioContext = createContext();
const UsuarioProvider = ({ children }) => {
    const [usuario, setUsuario] = useState({});
    const [loading, setLoading] = useState(true);
    const [preguntasPorResponder, setPreguntasPorResponder] = useState([]);
    const [preguntasRespondidas, setPreguntasRespondidas] = useState([]);
    const [numNot, setNumNot] = useState(0);


    useEffect(() => {
        const obtenerUsuario = async () => {
            // Obtener el usuario de localStorage
            const jwt = localStorage.getItem('token');
            // Si existe el token jwt o no es nulo o no está vacío o undefined
            if (jwt && jwt !== 'null' && jwt !== 'undefined' && jwt !== '') {

                // decodificar el token
                const decodedToken = atob(jwt.split('.')[1]);
                const token = JSON.parse(decodedToken);

                if (token.id) {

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
                }

                if (token.id2) {
                    // es un usuario de la app, obtener el usuario de la app
                    const { data } = await clienteAxios.get('/app-user/perfil', {
                        headers: {
                            Authorization: `Bearer ${jwt}`
                        }
                    });
                    // Guardar el usuario autenticado en el estado
                    console.log('data', data);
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
                }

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