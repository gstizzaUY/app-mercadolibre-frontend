import useUsuario from './useUsuario';
import { sumarRespondidas } from '../helpers/preguntasRespondidas';

/** Pasa una pregunta recién respondida de pendientes a respondidas, sin volver a pedir las listas. */
const useAplicarRespondida = () => {
    const { setPreguntasPorResponder, setPreguntasRespondidas } = useUsuario();
    return (respondida) => {
        setPreguntasPorResponder((actuales) => actuales.filter((p) => p._id !== respondida._id));
        setPreguntasRespondidas((actuales) => sumarRespondidas(actuales, [respondida]));
    };
};

export default useAplicarRespondida;
