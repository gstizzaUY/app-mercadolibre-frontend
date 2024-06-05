import { Outlet } from "react-router-dom";
import useUsuario from "../hooks/useUsuario";
import CircularProgress from '@mui/material/CircularProgress';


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