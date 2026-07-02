import { logout } from "../../services/authService";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function Navbar() {
  const navigate = useNavigate();
  const { profile } = useAuth();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <nav className="navbar-custom">
      <div className="navbar-title">Sistema de Gestión de Activos</div>

      <div className="d-flex align-items-center gap-3">
        <span>{profile?.nombre || "Usuario"}</span>
        <span className="badge bg-info text-dark">{profile?.rol || "Rol"}</span>
        <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
          Salir
        </button>
      </div>
    </nav>
  );
}