import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar/Navbar";
import Sidebar from "../../components/Sidebar/Sidebar";
import { supabase } from "../../services/supabase";

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [editando, setEditando] = useState(null);

  const [form, setForm] = useState({
    nombre: "",
    email: "",
    telefono: "",
    rol: "Operario",
  });

  useEffect(() => {
    cargarUsuarios();
  }, []);

  async function cargarUsuarios() {
    const { data, error } = await supabase
      .from("usuarios")
      .select("*")
      .order("fecha_creacion", { ascending: false });

    if (!error) setUsuarios(data || []);
  }

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  function editarUsuario(usuario) {
    setEditando(usuario.id_usuario);

    setForm({
      nombre: usuario.nombre || "",
      email: usuario.email || "",
      telefono: usuario.telefono || "",
      rol: usuario.rol || "Operario",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function actualizarUsuario(e) {
    e.preventDefault();

    if (!editando) {
      alert("Seleccione un usuario para editar.");
      return;
    }

    const { error } = await supabase
      .from("usuarios")
      .update({
        nombre: form.nombre,
        telefono: form.telefono,
        rol: form.rol,
      })
      .eq("id_usuario", editando);

    if (error) {
      alert(error.message);
      return;
    }

    limpiarFormulario();
    cargarUsuarios();
  }

  function limpiarFormulario() {
    setEditando(null);

    setForm({
      nombre: "",
      email: "",
      telefono: "",
      rol: "Operario",
    });
  }

  return (
    <>
      <Navbar />

      <div className="app-layout">
        <Sidebar />

        <main className="content">
          <h1 className="page-title">Usuarios</h1>

          <div className="table-card mb-4">
            <h4>Editar usuario</h4>

            <p className="text-muted">
              Los usuarios se crean primero desde Supabase Authentication. En
              este módulo se actualiza el nombre, teléfono y rol del perfil.
            </p>

            <form onSubmit={actualizarUsuario} className="row g-3">
              <div className="col-md-4">
                <label className="form-label">Nombre</label>
                <input
                  className="form-control"
                  name="nombre"
                  value={form.nombre}
                  onChange={handleChange}
                  disabled={!editando}
                  required
                />
              </div>

              <div className="col-md-4">
                <label className="form-label">Correo</label>
                <input
                  className="form-control"
                  name="email"
                  value={form.email}
                  disabled
                />
              </div>

              <div className="col-md-2">
                <label className="form-label">Teléfono</label>
                <input
                  className="form-control"
                  name="telefono"
                  value={form.telefono}
                  onChange={handleChange}
                  disabled={!editando}
                />
              </div>

              <div className="col-md-2">
                <label className="form-label">Rol</label>
                <select
                  className="form-select"
                  name="rol"
                  value={form.rol}
                  onChange={handleChange}
                  disabled={!editando}
                >
                  <option>Administrador</option>
                  <option>Operario</option>
                </select>
              </div>

              <div className="col-12 d-flex gap-2">
                <button className="btn btn-cyan" disabled={!editando}>
                  Actualizar usuario
                </button>

                {editando && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={limpiarFormulario}
                  >
                    Cancelar edición
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="table-card">
            <h4>Usuarios registrados</h4>

            <table className="table table-hover mt-3">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Email</th>
                  <th>Teléfono</th>
                  <th>Rol</th>
                  <th>Fecha creación</th>
                  <th>Acción</th>
                </tr>
              </thead>

              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.id_usuario}>
                    <td>{u.nombre}</td>
                    <td>{u.email}</td>
                    <td>{u.telefono || "-"}</td>
                    <td>
                      <span
                        className={
                          u.rol === "Administrador"
                            ? "badge bg-primary"
                            : "badge bg-secondary"
                        }
                      >
                        {u.rol}
                      </span>
                    </td>
                    <td>
                      {u.fecha_creacion
                        ? new Date(u.fecha_creacion).toLocaleDateString()
                        : "-"}
                    </td>
                    <td>
                      <button
                        className="btn btn-warning btn-sm"
                        onClick={() => editarUsuario(u)}
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {usuarios.length === 0 && (
              <p className="text-muted text-center mt-3">
                No existen usuarios registrados.
              </p>
            )}
          </div>
        </main>
      </div>
    </>
  );
}