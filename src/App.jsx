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
import MostrarProductsDocsV2 from './paginas/MostrarProductsDocsV2';
import MostrarVentas from './paginas/MostrarVentas';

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
              <Route path="respuestas" element={<RespuestasChatGPT />} />
              <Route path="documentos" element={<MostrarProductsDocsV2 />} />
              <Route path="ventas" element={<MostrarVentas />} />
              <Route path="informes" element={<PreguntasDetalladas />} />
              <Route path="configuracion" element={<MostrarConfiguracion />} />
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