import LockIcon from '@mui/icons-material/Lock';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import { useTheme } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import useUsuario from '../hooks/useUsuario';
import { hasAccess } from '../utils/planUtils';

const PLAN_LABELS = { STARTER: 'Starter', PLUS: 'Plus', MAX: 'Max' };

/**
 * Envuelve contenido que requiere un plan específico.
 * Siempre renderiza children.
 * Si el usuario no tiene acceso:
 *   - Muestra un banner sticky arriba con CTA para mejorar el plan.
 *   - El contenido queda visible pero atenuado y no interactivo.
 */
export default function PlanGuard({ requiredPlan, permiso, children }) {
  const { usuario } = useUsuario();
  const navigate = useNavigate();
  const theme = useTheme();

  const accessible = hasAccess(usuario, requiredPlan);

  const tienePermiso = () => {
    if (!permiso) return true;
    try {
      const jwt = localStorage.getItem('token');
      const decoded = JSON.parse(atob(jwt.split('.')[1]));
      const isAppUser = Boolean(decoded.id2);
      if (!isAppUser) return true;
      const appUser = usuario?.appUsers;
      if (!appUser) return true;
      if (appUser.rol === 'Admin') return true;
      if ((appUser.permisos || []).length === 0) return true;
      return (appUser.permisos || []).includes(permiso);
    } catch (_) { return true; }
  };

  const conPermiso = tienePermiso();

  const planLabel = PLAN_LABELS[requiredPlan] ?? requiredPlan;

  const bloqueado = !accessible || !conPermiso;

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {bloqueado && (
        <Box sx={{ position: 'sticky', top: 0, zIndex: 10, mb: 2 }}>
          <Alert
            icon={<LockIcon fontSize="inherit" />}
            action={
              <Button
                size="small"
                variant="outlined"
                onClick={() => navigate('/app/cuenta')}
                sx={{ color: 'warning.main', borderColor: alpha(theme.palette.warning.main, 0.4) }}
              >
                Mejorar plan
              </Button>
            }
            sx={{
              borderRadius: 0,
              bgcolor: alpha(theme.palette.warning.main, 0.08),
              border: `1px solid ${alpha(theme.palette.warning.main, 0.15)}`,
              '& .MuiAlert-icon': { color: 'warning.main' },
            }}
          >
            <Typography variant="body2">
              {!accessible ? (
                <>Esta función requiere el plan{' '}
                <Typography component="span" variant="body2" fontWeight={700}>
                  {planLabel}
                </Typography>
                . Mejorá tu plan para acceder a esta sección.</>
              ) : (
                <>No tenés permisos para acceder a esta sección.</>
              )}
            </Typography>
          </Alert>
        </Box>
      )}
      <Box
        sx={bloqueado
            ? { flex: 1, minHeight: 0, opacity: 0.35, pointerEvents: 'none', userSelect: 'none', filter: 'grayscale(0.6)' }
            : { flex: 1, minHeight: 0 }
        }
      >
        {children}
      </Box>
    </Box>
  );
}