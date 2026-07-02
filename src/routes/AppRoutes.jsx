import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/Login/Login";
import Dashboard from "../pages/Dashboard/Dashboard";
import Usuarios from "../pages/Usuarios/Usuarios";
import Clientes from "../pages/Clientes/Clientes";
import Categorias from "../pages/Categorias/Categorias";
import Activos from "../pages/Activos/Activos";
import Alquileres from "../pages/Alquileres/Alquileres";
import Mantenimientos from "../pages/Mantenimientos/Mantenimientos";
import Reportes from "../pages/Reportes/Reportes";

import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<Login />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/usuarios"
          element={
            <ProtectedRoute>
              <Usuarios />
            </ProtectedRoute>
          }
        />

        <Route
          path="/clientes"
          element={
            <ProtectedRoute>
              <Clientes />
            </ProtectedRoute>
          }
        />
        <Route
            path="/categorias"
            element={
                <ProtectedRoute>
                <Categorias />
                </ProtectedRoute>
            }
        />
        <Route
          path="/activos"
          element={
            <ProtectedRoute>
              <Activos />
            </ProtectedRoute>
          }
        />

        <Route
          path="/alquileres"
          element={
            <ProtectedRoute>
              <Alquileres />
            </ProtectedRoute>
          }
        />

        <Route
          path="/mantenimientos"
          element={
            <ProtectedRoute>
              <Mantenimientos />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reportes"
          element={
            <ProtectedRoute>
              <Reportes />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}