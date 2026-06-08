import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import useUsuario from '../hooks/useUsuario';
import clienteAxios from '../config/axios';
import { getUserPlanName } from '../utils/planUtils';

const SuscripcionExitosa = () => {
    const { usuario, setUsuario } = useUsuario();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [refreshing, setRefreshing] = useState(true);

    // Refrescar datos del usuario para obtener el plan_name actualizado
    useEffect(() => {
        const refreshUser = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) return;
                const { data } = await clienteAxios.get('/auth-app/usuario-app', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setUsuario(data);
            } catch (_) {
                // Si falla el refresh, continuar con los datos existentes
            } finally {
                setRefreshing(false);
            }
        };
        refreshUser();
    }, []);

    const planName = getUserPlanName(usuario);
    const status = usuario?.paypal?.suscription?.status;
    const isActive = status === 'ACTIVE';

    if (refreshing) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                py: 10,
                px: 2,
                gap: 2,
                textAlign: 'center',
            }}
        >
            <CheckCircleIcon sx={{ fontSize: 80, color: 'success.main' }} />

            <Typography variant="h4" fontWeight={700}>
                {isActive ? '¡Suscripción activada!' : '¡Proceso completado!'}
            </Typography>

            {isActive ? (
                <Typography variant="h6" color="primary" fontWeight={600}>
                    Plan {planName.charAt(0) + planName.slice(1).toLowerCase()}
                </Typography>
            ) : (
                <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 400 }}>
                    Tu plan se activará en los próximos minutos una vez que PayPal confirme el pago.
                    Podés verificar el estado en <strong>Mi Cuenta</strong>.
                </Typography>
            )}

            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 400 }}>
                {isActive
                    ? 'Ya tenés acceso a todas las funciones de tu plan.'
                    : 'Si el pago fue procesado, el sistema se actualizará automáticamente.'}
            </Typography>

            <Button variant="contained" size="large" onClick={() => navigate('/app')}>
                Ir al Dashboard
            </Button>
        </Box>
    );
};

export default SuscripcionExitosa;
