import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Buffer } from 'buffer';

const Autenticar = () => {
    const { token } = useParams();

    useEffect(() => {
        const decodedToken = Buffer.from(token.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();

        if (decodedToken) {
            localStorage.setItem('token', decodedToken);
            setTimeout(() => {
                window.location.href = '/app';
            }, 3000);
        }
    }, []);

    

    return (
        <div>Autenticando...</div>
    )
}



export default Autenticar