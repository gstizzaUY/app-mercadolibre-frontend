import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './layout/dashboard/Dashboard';
import DashboardHome from './layout/dashboard/DashboardHome';
import { UsuarioProvider } from './context/UsuarioProvider';
import Denegado from './paginas/Denegado';
import RutaProtegida from './layout/RutaProtegida';
import SuscripcionExitosa from './paginas/SuscripcionExitosa';
import Autenticar from './paginas/Autenticar';
import Login from './paginas/Login';
import ConfirmarCuentaAppUser from './paginas/ConfirmarCuentaAppUser';
import OlvidePassword from './paginas/OlvidePassword';
import NuevoPassword from './paginas/NuevoPassword';
import ThemeWrapper from './layout/ThemeWrapper';
import MostrarPreguntas from './paginas/MostrarPreguntas';
import MostrarConfiguracion from './paginas/MostrarConfiguracion';
import RespuestasChatGPT from './components/RespuestasChatGPT';
import CuentaUsuario from './components/CuentaUsuario';
import AppUsers from './components/AppUsers';
import PreguntasDetalladas from './components/Informes/PreguntasDetalladas';
import PublicacionesSinInfo from './components/Informes/PublicacionesSinInfo';
import MostrarProductsDocsV2 from './paginas/MostrarProductsDocsV2';
import MostrarVentas from './paginas/MostrarVentas';
import PreguntasPreVenta from './paginas/Chat/PreguntasPreVenta';
import MensajesPostVenta from './paginas/Chat/MensajesPostVenta';
import MostrarReclamos from './paginas/MostrarReclamos';
import PlanGuard from './components/PlanGuard';

function App() {

  return (
    <BrowserRouter>
      <UsuarioProvider>
        <ThemeWrapper>
        <Routes>

          <Route path="/" element={<div>Servidor Funcionando</div>} />
          <Route path="/:token" element={<Autenticar />} />
          <Route path="/denegado" element={<Denegado />} />

          <Route path="/app" element={<RutaProtegida />}>
            <Route element={<Dashboard />}>
              <Route index element={<DashboardHome />} />
              <Route path="preguntas" element={<MostrarPreguntas />} />
              <Route path="preguntas-pre-venta" element={<PreguntasPreVenta />} />
              <Route path="mensajes-post-venta" element={<PlanGuard requiredPlan="MAX"><MensajesPostVenta /></PlanGuard>} />
              <Route path="respuestas" element={<RespuestasChatGPT />} />
              <Route path="documentos" element={<PlanGuard requiredPlan="PLUS"><MostrarProductsDocsV2 /></PlanGuard>} />
              <Route path="ventas" element={<PlanGuard requiredPlan="PLUS"><MostrarVentas /></PlanGuard>} />
              <Route path="informes" element={<PreguntasDetalladas />} />
              <Route path="mejorar-publicaciones" element={<PlanGuard requiredPlan="PLUS"><PublicacionesSinInfo /></PlanGuard>} />
              <Route path="configuracion" element={<MostrarConfiguracion />} />
              <Route path="reclamos/:claim_id?" element={<PlanGuard requiredPlan="MAX"><MostrarReclamos /></PlanGuard>} />
              <Route path="cuenta" element={<CuentaUsuario />} />
              <Route path="usuarios" element={<AppUsers />} />
              <Route path="suscripcion-exitosa" element={<SuscripcionExitosa />} />
            </Route>
          </Route>

          <Route path="/app/login" element={<Login />} />
          <Route path="/confirmar-cuenta-app-user/:token" element={<ConfirmarCuentaAppUser />} />
          <Route path="/usuarios/recuperar-password" element={<OlvidePassword />} />
          <Route path="/usuarios/olvide-password/:token" element={<NuevoPassword />} />

        </Routes>
        </ThemeWrapper>
      </UsuarioProvider>
    </BrowserRouter>
  );
}

export default App