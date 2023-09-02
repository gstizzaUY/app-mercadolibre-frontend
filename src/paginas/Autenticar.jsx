import React from 'react';
import { useParams } from 'react-router-dom';
import { Buffer } from 'buffer';


const Autenticar = () => {
    const { token } = useParams();
    localStorage.setItem('jwt64', token)

    const decodedToken = Buffer.from(token.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();
    // Guardar jwt en localStorage
    localStorage.setItem('token', decodedToken);
    // Redireccionar al usuario a la página principal
    setTimeout(() => {
        window.location.href = '/app';
    }, 3000);




    return (
        <div>Autenticando ...</div>
    )
}

export default Autenticar