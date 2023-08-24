import React from 'react';
import { useParams } from 'react-router-dom';
import { Buffer } from 'buffer';


const Autenticar = () => {

    const { encodedToken } = useParams();
    console.log(encodedToken);
    const decodedToken = Buffer.from(encodedToken.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();
    // Guardar una cookie con el token jwt
    localStorage.setItem('token', decodedToken);
    // Redireccionar al usuario a la página principal
    window.location.href = '/app';

    return (
        <div>Autenticando ...</div>
    )
}

export default Autenticar