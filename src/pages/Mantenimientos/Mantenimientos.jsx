import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar/Navbar";
import Sidebar from "../../components/Sidebar/Sidebar";
import { supabase } from "../../services/supabase";

export default function Mantenimientos() {
  const [activos, setActivos] = useState([]);
  const [mantenimientos, setMantenimientos] = useState([]);
  const [editando, setEditando] = useState(null);

  const [form, setForm] = useState({
    id_activo: "",
    tipo: "Preventivo",
    descripcion: "",
    costo: "",
    fecha_programada: "",
    fecha_realizada: "",
    finalizado: false,
  });

  useEffect(() => {
    cargarActivos();
    cargarMantenimientos();
  }, []);

  async function cargarActivos() {
    const { data } = await supabase.from("activos_fijos").select("*");
    setActivos(data || []);
  }

  async function cargarMantenimientos() {
    const { data, error } = await supabase
      .from("mantenimientos")
      .select("*, activos_fijos(nombre_activo, codigo_qr)")
      .order("id_mantenimiento", { ascending: false });

    if (!error) setMantenimientos(data || []);
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  }

  async function guardarMantenimiento(e) {
    e.preventDefault();

    const datos = {
      id_activo: Number(form.id_activo),
      tipo: form.tipo,
      descripcion: form.descripcion,
      costo: Number(form.costo || 0),
      fecha_programada: form.fecha_programada || null,
      fecha_realizada: form.fecha_realizada || null,
      finalizado: form.finalizado,
    };

    let error;

    if (editando) {
      const respuesta = await supabase
        .from("mantenimientos")
        .update(datos)
        .eq("id_mantenimiento", editando);

      error = respuesta.error;
    } else {
      const respuesta = await supabase.from("mantenimientos").insert([datos]);
      error = respuesta.error;
    }

    if (error) {
      alert(error.message);
      return;
    }

    if (datos.finalizado) {
      await supabase
        .from("activos_fijos")
        .update({ estado: "Disponible" })
        .eq("id_activo", datos.id_activo);
    } else {
      await supabase
        .from("activos_fijos")
        .update({ estado: "Mantenimiento" })
        .eq("id_activo", datos.id_activo);
    }

    limpiarFormulario();
    cargarActivos();
    cargarMantenimientos();
  }

  function editarMantenimiento(m) {
    setEditando(m.id_mantenimiento);

    setForm({
      id_activo: m.id_activo || "",
      tipo: m.tipo || "Preventivo",
      descripcion: m.descripcion || "",
      costo: m.costo || "",
      fecha_programada: m.fecha_programada || "",
      fecha_realizada: m.fecha_realizada || "",
      finalizado: m.finalizado || false,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function limpiarFormulario() {
    setEditando(null);

    setForm({
      id_activo: "",
      tipo: "Preventivo",
      descripcion: "",
      costo: "",
      fecha_programada: "",
      fecha_realizada: "",
      finalizado: false,
    });
  }

  async function marcarFinalizado(m) {
    const fechaHoy = new Date().toISOString().split("T")[0];

    const { error } = await supabase
      .from("mantenimientos")
      .update({
        finalizado: true,
        fecha_realizada: m.fecha_realizada || fechaHoy,
      })
      .eq("id_mantenimiento", m.id_mantenimiento);

    if (error) {
      alert(error.message);
      return;
    }

    await supabase
      .from("activos_fijos")
      .update({ estado: "Disponible" })
      .eq("id_activo", m.id_activo);

    cargarActivos();
    cargarMantenimientos();
  }

  async function eliminarMantenimiento(id) {
    if (!confirm("¿Eliminar mantenimiento?")) return;

    const { error } = await supabase
      .from("mantenimientos")
      .delete()
      .eq("id_mantenimiento", id);

    if (error) {
      alert(error.message);
      return;
    }

    cargarMantenimientos();
  }

  return (
    <>
      <Navbar />

      <div className="app-layout">
        <Sidebar />

        <main className="content">
          <h1 className="page-title">Mantenimientos</h1>

          <div className="table-card mb-4">
            <h4>
              {editando ? "Editar mantenimiento" : "Registrar mantenimiento"}
            </h4>

            <form onSubmit={guardarMantenimiento} className="row g-3">
              <div className="col-md-4">
                <label className="form-label">Activo</label>
                <select
                  className="form-select"
                  name="id_activo"
                  value={form.id_activo}
                  onChange={handleChange}
                  required
                >
                  <option value="">Seleccione activo</option>
                  {activos.map((a) => (
                    <option key={a.id_activo} value={a.id_activo}>
                      {a.codigo_qr} - {a.nombre_activo}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-3">
                <label className="form-label">Tipo</label>
                <select
                  className="form-select"
                  name="tipo"
                  value={form.tipo}
                  onChange={handleChange}
                >
                  <option>Preventivo</option>
                  <option>Correctivo</option>
                </select>
              </div>

              <div className="col-md-2">
                <label className="form-label">Costo</label>
                <input
                  className="form-control"
                  name="costo"
                  type="number"
                  value={form.costo}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">Fecha programada</label>
                <input
                  className="form-control"
                  name="fecha_programada"
                  type="date"
                  value={form.fecha_programada}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">Fecha realizada</label>
                <input
                  className="form-control"
                  name="fecha_realizada"
                  type="date"
                  value={form.fecha_realizada}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-3 d-flex align-items-end gap-2">
                <input
                  type="checkbox"
                  name="finalizado"
                  checked={form.finalizado}
                  onChange={handleChange}
                />
                <label>Finalizado</label>
              </div>

              <div className="col-12">
                <label className="form-label">Descripción</label>
                <textarea
                  className="form-control"
                  name="descripcion"
                  value={form.descripcion}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-12 d-flex gap-2">
                <button className="btn btn-cyan">
                  {editando ? "Actualizar mantenimiento" : "Guardar"}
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
            <h4>Historial de mantenimientos</h4>

            <table className="table table-hover mt-3">
              <thead>
                <tr>
                  <th>Activo</th>
                  <th>Tipo</th>
                  <th>Descripción</th>
                  <th>Costo</th>
                  <th>Programada</th>
                  <th>Realizada</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {mantenimientos.map((m) => (
                  <tr key={m.id_mantenimiento}>
                    <td>{m.activos_fijos?.nombre_activo || "-"}</td>
                    <td>{m.tipo}</td>
                    <td>{m.descripcion}</td>
                    <td>{m.costo} Bs</td>
                    <td>{m.fecha_programada || "-"}</td>
                    <td>{m.fecha_realizada || "-"}</td>
                    <td>
                      {m.finalizado ? (
                        <span className="badge bg-success">Finalizado</span>
                      ) : (
                        <span className="badge bg-warning text-dark">
                          Pendiente
                        </span>
                      )}
                    </td>
                    <td className="d-flex gap-2">
                      {!m.finalizado && (
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => marcarFinalizado(m)}
                        >
                          Finalizar
                        </button>
                      )}

                      <button
                        className="btn btn-warning btn-sm"
                        onClick={() => editarMantenimiento(m)}
                      >
                        Editar
                      </button>

                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => eliminarMantenimiento(m.id_mantenimiento)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {mantenimientos.length === 0 && (
              <p className="text-muted text-center mt-3">
                No existen mantenimientos registrados.
              </p>
            )}
          </div>
        </main>
      </div>
    </>
  );
}