import { useState } from 'react';
import useUsuario from './useUsuario';
import { PAGINA_RESPONDIDAS, pedirRespondidas, sumarRespondidas } from '../helpers/preguntasRespondidas';

/** Estado y acción del botón "Cargar más" de las preguntas respondidas. */
const useCargarMasRespondidas = () => {
    const { usuario, preguntasRespondidas, setPreguntasRespondidas } = useUsuario();
    const [cargando, setCargando] = useState(false);
    const [llegoAlFinal, setLlegoAlFinal] = useState(false);
    const [error, setError] = useState(false);

    const cargarMas = async () => {
        if (cargando) return;
        setCargando(true);
        setError(false);
        try {
            const pagina = await pedirRespondidas(usuario._id, preguntasRespondidas[preguntasRespondidas.length - 1]);
            setPreguntasRespondidas((actuales) => sumarRespondidas(actuales, pagina));
            setLlegoAlFinal(pagina.length < PAGINA_RESPONDIDAS);
        } catch (e) {
            console.error('Error al cargar más preguntas respondidas:', e.message);
            setError(true);
        } finally {
            setCargando(false);
        }
    };

    return {
        cargarMas,
        cargando,
        error,
        hayMas: !llegoAlFinal && preguntasRespondidas.length >= PAGINA_RESPONDIDAS,
    };
};

export default useCargarMasRespondidas;
