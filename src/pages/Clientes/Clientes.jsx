import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar/Navbar";
import Sidebar from "../../components/Sidebar/Sidebar";
import { supabase } from "../../services/supabase";

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [editando, setEditando] = useState(null);

  const [form, setForm] = useState({
    nombre_empresa: "",
    nit: "",
    direccion: "",
    telefono: "",
    correo: "",
  });

  useEffect(() => {
    cargarClientes();
  }, []);

  async function cargarClientes() {
    const { data, error } = await supabase
      .from("clientes")
      .select("*")
      .order("id_cliente", { ascending: false });

    if (!error) setClientes(data || []);
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function guardarCliente(e) {
    e.preventDefault();

    let error;

    if (editando) {
      const respuesta = await supabase
        .from("clientes")
        .update(form)
        .eq("id_cliente", editando);

      error = respuesta.error;
    } else {
      const respuesta = await supabase.from("clientes").insert([form]);
      error = respuesta.error;
    }

    if (error) {
      alert(error.message);
      return;
    }

    limpiarFormulario();
    cargarClientes();
  }

  function editarCliente(cliente) {
    setEditando(cliente.id_cliente);

    setForm({
      nombre_empresa: cliente.nombre_empresa || "",
      nit: cliente.nit || "",
      direccion: cliente.direccion || "",
      telefono: cliente.telefono || "",
      correo: cliente.correo || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function limpiarFormulario() {
    setEditando(null);

    setForm({
      nombre_empresa: "",
      nit: "",
      direccion: "",
      telefono: "",
      correo: "",
    });
  }

  async function eliminarCliente(id) {
    if (!confirm("¿Eliminar cliente?")) return;

    const { error } = await supabase
      .from("clientes")
      .delete()
      .eq("id_cliente", id);

    if (error) {
      alert("No se puede eliminar si el cliente tiene alquileres registrados.");
      return;
    }

    cargarClientes();
  }

  return (
    <>
      <Navbar />

      <div className="app-layout">
        <Sidebar />

        <main className="content">
          <h1 className="page-title">Clientes</h1>

          <div className="table-card mb-4">
            <h4>{editando ? "Editar cliente" : "Registrar cliente"}</h4>

            <form onSubmit={guardarCliente} className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Nombre empresa</label>
                <input
                  className="form-control"
                  name="nombre_empresa"
                  value={form.nombre_empresa}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">NIT</label>
                <input
                  className="form-control"
                  name="nit"
                  value={form.nit}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">Teléfono</label>
                <input
                  className="form-control"
                  name="telefono"
                  value={form.telefono}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Correo</label>
                <input
                  className="form-control"
                  name="correo"
                  type="email"
                  value={form.correo}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Dirección</label>
                <input
                  className="form-control"
                  name="direccion"
                  value={form.direccion}
                  onChange={handleChange}
                />
              </div>

              <div className="col-12 d-flex gap-2">
                <button className="btn btn-cyan">
                  {editando ? "Actualizar cliente" : "Guardar cliente"}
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
            <h4>Listado de clientes</h4>

            <table className="table table-hover mt-3">
              <thead>
                <tr>
                  <th>Empresa</th>
                  <th>NIT</th>
                  <th>Teléfono</th>
                  <th>Correo</th>
                  <th>Dirección</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {clientes.map((c) => (
                  <tr key={c.id_cliente}>
                    <td>{c.nombre_empresa}</td>
                    <td>{c.nit || "-"}</td>
                    <td>{c.telefono || "-"}</td>
                    <td>{c.correo || "-"}</td>
                    <td>{c.direccion || "-"}</td>
                    <td className="d-flex gap-2">
                      <button
                        className="btn btn-warning btn-sm"
                        onClick={() => editarCliente(c)}
                      >
                        Editar
                      </button>

                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => eliminarCliente(c.id_cliente)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {clientes.length === 0 && (
              <p className="text-muted text-center mt-3">
                No existen clientes registrados.
              </p>
            )}
          </div>
        </main>
      </div>
    </>
  );
}