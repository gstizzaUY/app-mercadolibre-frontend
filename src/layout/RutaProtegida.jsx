import { Outlet, Navigate } from "react-router-dom";
import useUsuario from "../hooks/useUsuario";
import { CircularProgress } from '@mui/material';

const RutaProtegida = () => {
    const { usuario, loading } = useUsuario();

    if (loading) return <CircularProgress color="secondary" />

    return (
        <>
            {usuario?._id ? <Outlet /> : <Navigate to="/denegado" />}
        </>
    )
}

export default RutaProtegida