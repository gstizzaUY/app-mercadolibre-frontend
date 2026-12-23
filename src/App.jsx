import { Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './layout/dashboard/Dashboard';
import DashboardHome from './layout/dashboard/DashboardHome';
import { UsuarioProvider } from './context/UsuarioProvider';
import Denegado from './paginas/Denegado';
import RutaProtegida from './layout/RutaProtegida';
import Autenticar from './paginas/Autenticar';
import Login from './paginas/Login';
import ThemeWrapper from './layout/ThemeWrapper';
import PlanGuard from './components/PlanGuard';
import { cargarPagina, Cargando } from './helpers/cargarPagina';

// Cada página se descarga recién al abrirla
const MostrarPreguntas = cargarPagina(() => import('./paginas/MostrarPreguntas'));
const MostrarConfiguracion = cargarPagina(() => import('./paginas/MostrarConfiguracion'));
const RespuestasChatGPT = cargarPagina(() => import('./components/RespuestasChatGPT'));
const CuentaUsuario = cargarPagina(() => import('./components/CuentaUsuario'));
const AppUsers = cargarPagina(() => import('./components/AppUsers'));
const PreguntasDetalladas = cargarPagina(() => import('./components/Informes/PreguntasDetalladas'));
const PublicacionesSinInfo = cargarPagina(() => import('./components/Informes/PublicacionesSinInfo'));
const MostrarProductsDocsV2 = cargarPagina(() => import('./paginas/MostrarProductsDocsV2'));
const MostrarVentas = cargarPagina(() => import('./paginas/MostrarVentas'));
const PreguntasPreVenta = cargarPagina(() => import('./paginas/Chat/PreguntasPreVenta'));
const MensajesPostVenta = cargarPagina(() => import('./paginas/Chat/MensajesPostVenta'));
const MostrarReclamos = cargarPagina(() => import('./paginas/MostrarReclamos'));
const SuscripcionExitosa = cargarPagina(() => import('./paginas/SuscripcionExitosa'));
const ConfirmarCuentaAppUser = cargarPagina(() => import('./paginas/ConfirmarCuentaAppUser'));
const OlvidePassword = cargarPagina(() => import('./paginas/OlvidePassword'));
const NuevoPassword = cargarPagina(() => import('./paginas/NuevoPassword'));

function App() {

  return (
    <BrowserRouter>
      <UsuarioProvider>
        <ThemeWrapper>
        <Suspense fallback={<Cargando />}>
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
        </Suspense>
        </ThemeWrapper>
      </UsuarioProvider>
    </BrowserRouter>
  );
}

export default App