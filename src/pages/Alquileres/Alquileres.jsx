import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar/Navbar";
import Sidebar from "../../components/Sidebar/Sidebar";
import { supabase } from "../../services/supabase";
import { useAuth } from "../../hooks/useAuth";

export default function Alquileres() {
  const { user } = useAuth();

  const [clientes, setClientes] = useState([]);
  const [activos, setActivos] = useState([]);
  const [alquileres, setAlquileres] = useState([]);
  const [editando, setEditando] = useState(null);

  const [filtro, setFiltro] = useState({
    texto: "",
    estado: "",
  });

  const [form, setForm] = useState({
    id_cliente: "",
    id_activo: "",
    fecha_inicio: "",
    fecha_fin: "",
    precio: "",
    observaciones: "",
  });

  useEffect(() => {
    cargarClientes();
    cargarActivos();
    cargarAlquileres();
  }, []);

  async function cargarClientes() {
    const { data } = await supabase.from("clientes").select("*");
    setClientes(data || []);
  }

  async function cargarActivos() {
    const { data } = await supabase
      .from("activos_fijos")
      .select("*")
      .order("nombre_activo", { ascending: true });

    setActivos(data || []);
  }

  async function cargarAlquileres() {
    const { data, error } = await supabase
      .from("alquileres")
      .select(
        "*, clientes(nombre_empresa), detalle_alquileres(*, activos_fijos(nombre_activo, codigo_qr))"
      )
      .order("id_alquiler", { ascending: false });

    if (!error) setAlquileres(data || []);
  }

  function handleChange(e) {
    const nuevoForm = { ...form, [e.target.name]: e.target.value };

    if (e.target.name === "id_activo") {
      const activo = activos.find((a) => String(a.id_activo) === e.target.value);
      if (activo) nuevoForm.precio = activo.precio_diario || "";
    }

    setForm(nuevoForm);
  }

  function handleFiltro(e) {
    setFiltro({ ...filtro, [e.target.name]: e.target.value });
  }

  function calcularDias() {
    if (!form.fecha_inicio || !form.fecha_fin) return 0;

    const inicio = new Date(form.fecha_inicio);
    const fin = new Date(form.fecha_fin);
    const dias = (fin - inicio) / (1000 * 60 * 60 * 24) + 1;

    return dias > 0 ? dias : 0;
  }

  async function guardarAlquiler(e) {
    e.preventDefault();

    const dias = calcularDias();
    const precio = Number(form.precio || 0);
    const total = dias * precio;

    if (dias <= 0) {
      alert("La fecha final debe ser mayor o igual a la fecha inicial.");
      return;
    }

    if (!editando) {
      const activoSeleccionado = activos.find(
        (a) => String(a.id_activo) === String(form.id_activo)
      );

      if (activoSeleccionado?.estado !== "Disponible") {
        alert("Este activo no está disponible para alquilar.");
        return;
      }
    }

    if (editando) {
      const { error } = await supabase
        .from("alquileres")
        .update({
          id_cliente: Number(form.id_cliente),
          fecha_inicio: form.fecha_inicio,
          fecha_fin: form.fecha_fin,
          total,
          observaciones: form.observaciones,
        })
        .eq("id_alquiler", editando.id_alquiler);

      if (error) {
        alert(error.message);
        return;
      }

      await supabase
        .from("detalle_alquileres")
        .update({
          precio,
          subtotal: total,
        })
        .eq("id_detalle", editando.detalle_alquileres?.[0]?.id_detalle);
    } else {
      const { data: alquilerCreado, error: errorAlquiler } = await supabase
        .from("alquileres")
        .insert([
          {
            id_cliente: Number(form.id_cliente),
            id_usuario: user.id,
            fecha_inicio: form.fecha_inicio,
            fecha_fin: form.fecha_fin,
            estado: "Reservado",
            total,
            observaciones: form.observaciones,
          },
        ])
        .select()
        .single();

      if (errorAlquiler) {
        alert(errorAlquiler.message);
        return;
      }

      const { error: errorDetalle } = await supabase
        .from("detalle_alquileres")
        .insert([
          {
            id_alquiler: alquilerCreado.id_alquiler,
            id_activo: Number(form.id_activo),
            cantidad: 1,
            precio,
            subtotal: total,
          },
        ]);

      if (errorDetalle) {
        alert(errorDetalle.message);
        return;
      }

      await supabase
        .from("activos_fijos")
        .update({ estado: "Alquilado" })
        .eq("id_activo", Number(form.id_activo));
    }

    limpiarFormulario();
    cargarActivos();
    cargarAlquileres();
  }

  function editarAlquiler(alquiler) {
    const detalle = alquiler.detalle_alquileres?.[0];

    setEditando(alquiler);

    setForm({
      id_cliente: alquiler.id_cliente || "",
      id_activo: detalle?.id_activo || "",
      fecha_inicio: alquiler.fecha_inicio || "",
      fecha_fin: alquiler.fecha_fin || "",
      precio: detalle?.precio || "",
      observaciones: alquiler.observaciones || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function limpiarFormulario() {
    setEditando(null);

    setForm({
      id_cliente: "",
      id_activo: "",
      fecha_inicio: "",
      fecha_fin: "",
      precio: "",
      observaciones: "",
    });
  }

  async function marcarEntregado(alquiler) {
    await supabase
      .from("alquileres")
      .update({ estado: "Entregado" })
      .eq("id_alquiler", alquiler.id_alquiler);

    cargarAlquileres();
  }

  async function marcarDevuelto(alquiler) {
    if (!confirm("¿Marcar este alquiler como devuelto?")) return;

    await supabase
      .from("alquileres")
      .update({ estado: "Devuelto" })
      .eq("id_alquiler", alquiler.id_alquiler);

    const activo = alquiler.detalle_alquileres?.[0]?.id_activo;

    if (activo) {
      await supabase
        .from("activos_fijos")
        .update({ estado: "Disponible" })
        .eq("id_activo", activo);
    }

    cargarActivos();
    cargarAlquileres();
  }

  async function cancelarAlquiler(alquiler) {
    if (!confirm("¿Cancelar este alquiler?")) return;

    await supabase
      .from("alquileres")
      .update({ estado: "Cancelado" })
      .eq("id_alquiler", alquiler.id_alquiler);

    const activo = alquiler.detalle_alquileres?.[0]?.id_activo;

    if (activo) {
      await supabase
        .from("activos_fijos")
        .update({ estado: "Disponible" })
        .eq("id_activo", activo);
    }

    cargarActivos();
    cargarAlquileres();
  }

  const alquileresFiltrados = alquileres.filter((a) => {
    const texto = filtro.texto.toLowerCase();

    const cliente = a.clientes?.nombre_empresa?.toLowerCase() || "";
    const activo =
      a.detalle_alquileres?.[0]?.activos_fijos?.nombre_activo?.toLowerCase() ||
      "";

    const coincideTexto = cliente.includes(texto) || activo.includes(texto);
    const coincideEstado = filtro.estado === "" || a.estado === filtro.estado;

    return coincideTexto && coincideEstado;
  });

  const activosDisponibles = editando
    ? activos
    : activos.filter((a) => a.estado === "Disponible");

  return (
    <>
      <Navbar />

      <div className="app-layout">
        <Sidebar />

        <main className="content">
          <h1 className="page-title">Alquileres</h1>

          <div className="table-card mb-4">
            <h4>{editando ? "Editar alquiler" : "Registrar alquiler"}</h4>

            <form onSubmit={guardarAlquiler} className="row g-3">
              <div className="col-md-4">
                <label className="form-label">Cliente</label>
                <select
                  className="form-select"
                  name="id_cliente"
                  value={form.id_cliente}
                  onChange={handleChange}
                  required
                >
                  <option value="">Seleccione cliente</option>
                  {clientes.map((c) => (
                    <option key={c.id_cliente} value={c.id_cliente}>
                      {c.nombre_empresa}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-4">
                <label className="form-label">Activo</label>
                <select
                  className="form-select"
                  name="id_activo"
                  value={form.id_activo}
                  onChange={handleChange}
                  required
                  disabled={editando}
                >
                  <option value="">Seleccione activo disponible</option>
                  {activosDisponibles.map((a) => (
                    <option key={a.id_activo} value={a.id_activo}>
                      {a.codigo_qr} - {a.nombre_activo} ({a.estado})
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-2">
                <label className="form-label">Inicio</label>
                <input
                  className="form-control"
                  type="date"
                  name="fecha_inicio"
                  value={form.fecha_inicio}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-2">
                <label className="form-label">Fin</label>
                <input
                  className="form-control"
                  type="date"
                  name="fecha_fin"
                  value={form.fecha_fin}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">Precio diario</label>
                <input
                  className="form-control"
                  type="number"
                  name="precio"
                  value={form.precio}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">Días</label>
                <input
                  className="form-control"
                  value={`${calcularDias()} día(s)`}
                  disabled
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">Total</label>
                <input
                  className="form-control"
                  value={`${calcularDias() * Number(form.precio || 0)} Bs`}
                  disabled
                />
              </div>

              <div className="col-12">
                <label className="form-label">Observaciones</label>
                <textarea
                  className="form-control"
                  name="observaciones"
                  value={form.observaciones}
                  onChange={handleChange}
                />
              </div>

              <div className="col-12 d-flex gap-2">
                <button className="btn btn-cyan">
                  {editando ? "Actualizar alquiler" : "Guardar alquiler"}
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

          <div className="table-card mb-4">
            <h4>Filtros</h4>

            <div className="row g-3">
              <div className="col-md-6">
                <input
                  className="form-control"
                  name="texto"
                  placeholder="Buscar por cliente o activo"
                  value={filtro.texto}
                  onChange={handleFiltro}
                />
              </div>

              <div className="col-md-4">
                <select
                  className="form-select"
                  name="estado"
                  value={filtro.estado}
                  onChange={handleFiltro}
                >
                  <option value="">Todos los estados</option>
                  <option value="Reservado">Reservado</option>
                  <option value="Entregado">Entregado</option>
                  <option value="Devuelto">Devuelto</option>
                  <option value="Cancelado">Cancelado</option>
                </select>
              </div>

              <div className="col-md-2">
                <button
                  className="btn btn-secondary w-100"
                  onClick={() => setFiltro({ texto: "", estado: "" })}
                >
                  Limpiar
                </button>
              </div>
            </div>
          </div>

<div className="table-card">

  <h4>Historial de alquileres</h4>

  <div className="table-responsive">

    <table className="table table-hover align-middle">

      <thead>
        <tr>
          <th>Cliente</th>
          <th>Activo</th>
          <th>Inicio</th>
          <th>Fin</th>
          <th>Total</th>
          <th>Estado</th>
          <th style={{ width: "260px" }}>Acciones</th>
        </tr>
      </thead>

      <tbody>

        {alquileresFiltrados.map((a) => (

          <tr key={a.id_alquiler}>

            <td>{a.clientes?.nombre_empresa}</td>

            <td>
              {a.detalle_alquileres?.[0]?.activos_fijos?.nombre_activo}
            </td>

            <td>{a.fecha_inicio}</td>

            <td>{a.fecha_fin}</td>

            <td>{a.total} Bs</td>

            <td>
              <span className="badge bg-info text-dark">
                {a.estado}
              </span>
            </td>

            <td>

              <div className="acciones-tabla">

                {a.estado === "Reservado" && (
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => marcarEntregado(a)}
                  >
                    Entregar
                  </button>
                )}

                {a.estado !== "Devuelto" &&
                  a.estado !== "Cancelado" && (
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => marcarDevuelto(a)}
                    >
                      Devolver
                    </button>
                  )}

                {a.estado !== "Devuelto" &&
                  a.estado !== "Cancelado" && (
                    <button
                      className="btn btn-warning btn-sm"
                      onClick={() => editarAlquiler(a)}
                    >
                      Editar
                    </button>
                  )}

                {a.estado !== "Devuelto" &&
                  a.estado !== "Cancelado" && (
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => cancelarAlquiler(a)}
                    >
                      Cancelar
                    </button>
                  )}

              </div>

            </td>

          </tr>

        ))}

      </tbody>

    </table>

  </div>

  {alquileresFiltrados.length === 0 && (
    <p className="text-muted text-center mt-3">
      No existen alquileres con los filtros aplicados.
    </p>
  )}

</div>

</main>

</div>

</>

);

}