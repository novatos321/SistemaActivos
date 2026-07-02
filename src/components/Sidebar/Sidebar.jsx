import { NavLink } from "react-router-dom";

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-title">MENÚ PRINCIPAL</div>

      <NavLink to="/dashboard">Dashboard</NavLink>
      <NavLink to="/usuarios">Usuarios</NavLink>
      <NavLink to="/clientes">Clientes</NavLink>
      <NavLink to="/categorias">Categorías</NavLink>
      <NavLink to="/activos">Activos</NavLink>
      <NavLink to="/alquileres">Alquileres</NavLink>
      <NavLink to="/mantenimientos">Mantenimientos</NavLink>
      <NavLink to="/reportes">Reportes</NavLink>
    </aside>
  );
}