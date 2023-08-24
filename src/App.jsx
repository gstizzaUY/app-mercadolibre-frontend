import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './paginas/Home';
import { UsuarioProvider } from './context/UsuarioProvider';
import Denegado from './paginas/Denegado';
import RutaProtegida from './layout/RutaProtegida';
import SuscripcionExitosa from './paginas/SuscripcionExitosa';

function App() {

  return (
    <BrowserRouter>
      <UsuarioProvider>
        <Routes>
          <Route path="/denegado" element={<Denegado />} ></Route>
          <Route path="/" element={<Denegado />} ></Route>

          <Route path="/app/:token" element={<RutaProtegida />} >
            {/* <Route index element={< Home />} /> */}
            <Route path="/app/suscripcion-exitosa" element={<SuscripcionExitosa />} />

          </Route>
        </Routes>
      </UsuarioProvider>
    </BrowserRouter>
  );
}

export default App
