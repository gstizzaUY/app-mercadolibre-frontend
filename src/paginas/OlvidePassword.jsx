import { useState } from 'react';
import { Link } from 'react-router-dom';
import clienteAxios from '../config/axios';
import Alerta from '../components/Alerta';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const OlvidePassword = () => {
    const [email, setEmail] = useState('');
    const [alerta, setAlerta] = useState({});
    const [enviado, setEnviado] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email.trim()) {
            setAlerta({ msg: 'El email es obligatorio', error: true });
            return;
        }

        try {
            const { data } = await clienteAxios.post('/app-user/olvide-password', { email });
            setAlerta({ msg: data.message, error: false });
            setEnviado(true);
        } catch (error) {
            setAlerta({
                msg: error.response?.data?.message || 'Hubo un error, intenta nuevamente',
                error: true
            });
        }
    };

    const { msg } = alerta;

    return (
        <Container component="main" maxWidth="xs">
            <Box
                sx={{
                    marginTop: 8,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                }}
            >
                <Avatar sx={{ m: 1, bgcolor: 'primary.main' }}>
                    <img
                        src="https://img.auctiva.com/imgdata/1/5/5/1/4/3/4/webimg/1135276689_o.png"
                        alt="logo-yobot"
                        border="0"
                        width="50"
                        height="50"
                    />
                </Avatar>
                <Typography component="h1" variant="h5">
                    Recuperar contraseña
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, textAlign: 'center' }}>
                    Ingresá tu email y te enviaremos un enlace para restablecer tu contraseña.
                </Typography>

                {msg && <Alerta alerta={alerta} />}

                {!enviado && (
                    <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 2, width: '100%' }}>
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            id="email"
                            label="Email"
                            name="email"
                            autoComplete="email"
                            autoFocus
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            color="primary"
                            sx={{ mt: 3, mb: 2, p: 2 }}
                        >
                            Enviar instrucciones
                        </Button>
                    </Box>
                )}

                <Box sx={{ mt: 1 }}>
                    <Link to="/app/login" style={{ display: 'flex', alignItems: 'center', gap: 4, textDecoration: 'none', color: 'inherit', fontSize: '0.875rem' }}>
                        <ArrowBackIcon fontSize="small" />
                        Volver al inicio de sesión
                    </Link>
                </Box>
            </Box>
        </Container>
    );
};

export default OlvidePassword;
