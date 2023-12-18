import { Outlet, Navigate } from "react-router-dom";
import useUsuario from "../hooks/useUsuario";


const RutaProtegida = () => {
    const { usuario, loading } = useUsuario();
    

    if (loading) return <CircularProgress color="secondary" />


    return (
        <>
            {usuario?._id ? <Outlet /> : <div>No Autorizado</div> }
        </>
    )
}

export default RutaProtegida