import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './paginas/Home';
import { UsuarioProvider } from './context/UsuarioProvider';
import Denegado from './paginas/Denegado';
import RutaProtegida from './layout/RutaProtegida';
import SuscripcionExitosa from './paginas/SuscripcionExitosa';
import Autenticar from './paginas/Autenticar';
import Login from './paginas/Login';
import ConfirmarCuentaAppUser from './paginas/ConfirmarCuentaAppUser';
//import Informes from './paginas/Informes'; // Nueva importación

function App() {

  return (
    <BrowserRouter>

      <UsuarioProvider>
        <Routes>

          <Route path="/" element={<div>Servidor Funcionando</div>} />
          <Route path="/:token" element={<Autenticar />} />
          <Route path="/denegado" element={<Denegado />} />

          <Route path="/app" element={<RutaProtegida />} >
            <Route index element={< Home />} />
            <Route path="/app/suscripcion-exitosa" element={<SuscripcionExitosa />} />
            {/* <Route path="/app/informes" element={<Informes />} /> Nueva ruta */}
          </Route>

          <Route path="/app/login" element={<Login />} />
          <Route path="/confirmar-cuenta-app-user/:token" element={<ConfirmarCuentaAppUser />} />

        </Routes>
      </UsuarioProvider>
    </BrowserRouter>
  );
}


export default App