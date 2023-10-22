import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './paginas/Home';
import { UsuarioProvider } from './context/UsuarioProvider';
import Denegado from './paginas/Denegado';
import RutaProtegida from './layout/RutaProtegida';
import SuscripcionExitosa from './paginas/SuscripcionExitosa';
import Autenticar from './paginas/Autenticar';

function App() {

  return (
    <BrowserRouter>
      <UsuarioProvider>
        <Routes>
        <Route path='/singUp' element={<div>Servidor</div>} >
        <Route path="/signUp/:token" element={<Autenticar />} />
        </Route>
          <Route path="/" element={<div>Servidor Funcionando</div>} />
          <Route path="/denegado" element={<Denegado />} >
          </Route>
          <Route path="/app" element={<RutaProtegida />} >
            <Route index element={< Home />} />
            <Route path="/app/suscripcion-exitosa" element={<SuscripcionExitosa />} />
          </Route>
        </Routes>
      </UsuarioProvider>
    </BrowserRouter>
  );
}

export default App
