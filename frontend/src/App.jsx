import { BrowserRouter, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";

import Administracion from "./pages/Administracion";
import Dashboard from "./pages/Dashboard";
import Docentes from "./pages/Docentes";
import Horarios from "./pages/Horarios";
import Login from "./pages/Login";
import Monitor from "./pages/Monitor";
import Reportes from "./pages/Reportes";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/docentes"
            element={
              <ProtectedRoute adminOnly>
                <Docentes />
              </ProtectedRoute>
            }
          />

          <Route
            path="/reportes"
            element={
              <ProtectedRoute adminOnly>
                <Reportes />
              </ProtectedRoute>
            }
          />

          <Route
            path="/monitor"
            element={
              <ProtectedRoute>
                <Monitor />
              </ProtectedRoute>
            }
          />

          <Route
            path="/horarios"
            element={
              <ProtectedRoute adminOnly>
                <Horarios />
              </ProtectedRoute>
            }
          />

          <Route
            path="/administracion"
            element={
              <ProtectedRoute adminOnly>
                <Administracion />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
