import { useEffect, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import Navbar from "../../components/Navbar/Navbar";
import Sidebar from "../../components/Sidebar/Sidebar";
import { supabase } from "../../services/supabase";
import { generateCode } from "../../utils/helpers";
import { ESTADOS_ACTIVO } from "../../utils/constants";

export default function Activos() {
  const [activos, setActivos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [activoQR, setActivoQR] = useState(null);
  const [editando, setEditando] = useState(null);

  const [filtro, setFiltro] = useState({
    texto: "",
    categoria: "",
    estado: "",
  });

  const [form, setForm] = useState({
    codigo_qr: generateCode("ACT"),
    nombre_activo: "",
    marca: "",
    modelo: "",
    numero_serie: "",
    id_categoria: "",
    estado: "Disponible",
    ubicacion: "",
    precio_diario: "",
    fecha_adquisicion: "",
    descripcion: "",
  });

  useEffect(() => {
    cargarActivos();
    cargarCategorias();
  }, []);

  async function cargarCategorias() {
    const { data } = await supabase.from("categorias_activos").select("*");
    setCategorias(data || []);
  }

  async function cargarActivos() {
    const { data, error } = await supabase
      .from("activos_fijos")
      .select("*, categorias_activos(nombre_categoria)")
      .order("id_activo", { ascending: false });

    if (!error) setActivos(data || []);
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleFiltro(e) {
    setFiltro({ ...filtro, [e.target.name]: e.target.value });
  }

  function generarNuevoCodigo() {
    setForm({ ...form, codigo_qr: generateCode("ACT") });
  }

  async function guardarActivo(e) {
    e.preventDefault();

    const datos = {
      ...form,
      id_categoria: form.id_categoria || null,
      precio_diario: Number(form.precio_diario || 0),
      fecha_adquisicion: form.fecha_adquisicion || null,
    };

    let error;

    if (editando) {
      const respuesta = await supabase
        .from("activos_fijos")
        .update(datos)
        .eq("id_activo", editando);

      error = respuesta.error;
    } else {
      const respuesta = await supabase.from("activos_fijos").insert([datos]);
      error = respuesta.error;
    }

    if (error) {
      alert(error.message);
      return;
    }

    limpiarFormulario();
    cargarActivos();
  }

  function editarActivo(activo) {
    setEditando(activo.id_activo);

    setForm({
      codigo_qr: activo.codigo_qr || "",
      nombre_activo: activo.nombre_activo || "",
      marca: activo.marca || "",
      modelo: activo.modelo || "",
      numero_serie: activo.numero_serie || "",
      id_categoria: activo.id_categoria || "",
      estado: activo.estado || "Disponible",
      ubicacion: activo.ubicacion || "",
      precio_diario: activo.precio_diario || "",
      fecha_adquisicion: activo.fecha_adquisicion || "",
      descripcion: activo.descripcion || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function limpiarFormulario() {
    setEditando(null);

    setForm({
      codigo_qr: generateCode("ACT"),
      nombre_activo: "",
      marca: "",
      modelo: "",
      numero_serie: "",
      id_categoria: "",
      estado: "Disponible",
      ubicacion: "",
      precio_diario: "",
      fecha_adquisicion: "",
      descripcion: "",
    });
  }

  async function eliminarActivo(id) {
    if (!confirm("¿Eliminar este activo?")) return;

    const { error } = await supabase
      .from("activos_fijos")
      .delete()
      .eq("id_activo", id);

    if (error) {
      alert("No se puede eliminar si está relacionado con alquileres o mantenimientos.");
      return;
    }

    cargarActivos();
  }

  async function cambiarEstado(id, estado) {
    const { error } = await supabase
      .from("activos_fijos")
      .update({ estado })
      .eq("id_activo", id);

    if (error) alert(error.message);
    cargarActivos();
  }

  const activosFiltrados = activos.filter((a) => {
    const texto = filtro.texto.toLowerCase();

    const coincideTexto =
      a.codigo_qr?.toLowerCase().includes(texto) ||
      a.nombre_activo?.toLowerCase().includes(texto) ||
      a.marca?.toLowerCase().includes(texto) ||
      a.modelo?.toLowerCase().includes(texto);

    const coincideCategoria =
      filtro.categoria === "" || String(a.id_categoria) === filtro.categoria;

    const coincideEstado = filtro.estado === "" || a.estado === filtro.estado;

    return coincideTexto && coincideCategoria && coincideEstado;
  });

  function imprimirQR() {
    window.print();
  }

  return (
    <>
      <Navbar />

      <div className="app-layout">
        <Sidebar />

        <main className="content">
          <h1 className="page-title">Activos</h1>

          <div className="table-card mb-4">
            <h4>{editando ? "Editar activo" : "Registrar activo"}</h4>

            <form onSubmit={guardarActivo} className="row g-3">
              <div className="col-md-4">
                <label className="form-label">Código QR</label>
                <div className="input-group">
                  <input
                    className="form-control"
                    name="codigo_qr"
                    value={form.codigo_qr}
                    onChange={handleChange}
                    required
                  />
                  <button
                    type="button"
                    className="btn btn-outline-info"
                    onClick={generarNuevoCodigo}
                    disabled={editando}
                  >
                    Generar
                  </button>
                </div>
              </div>

              <div className="col-md-5">
                <label className="form-label">Nombre del activo</label>
                <input
                  className="form-control"
                  name="nombre_activo"
                  value={form.nombre_activo}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">Categoría</label>
                <select
                  className="form-select"
                  name="id_categoria"
                  value={form.id_categoria}
                  onChange={handleChange}
                >
                  <option value="">Seleccione categoría</option>
                  {categorias.map((cat) => (
                    <option key={cat.id_categoria} value={cat.id_categoria}>
                      {cat.nombre_categoria}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-3">
                <label className="form-label">Marca</label>
                <input
                  className="form-control"
                  name="marca"
                  value={form.marca}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">Modelo</label>
                <input
                  className="form-control"
                  name="modelo"
                  value={form.modelo}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">N° Serie</label>
                <input
                  className="form-control"
                  name="numero_serie"
                  value={form.numero_serie}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">Precio diario</label>
                <input
                  className="form-control"
                  name="precio_diario"
                  type="number"
                  value={form.precio_diario}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label">Ubicación</label>
                <input
                  className="form-control"
                  name="ubicacion"
                  value={form.ubicacion}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label">Fecha adquisición</label>
                <input
                  className="form-control"
                  type="date"
                  name="fecha_adquisicion"
                  value={form.fecha_adquisicion}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label">Estado</label>
                <select
                  className="form-select"
                  name="estado"
                  value={form.estado}
                  onChange={handleChange}
                >
                  {ESTADOS_ACTIVO.map((estado) => (
                    <option key={estado}>{estado}</option>
                  ))}
                </select>
              </div>

              <div className="col-12">
                <label className="form-label">Descripción / uso</label>
                <textarea
                  className="form-control"
                  name="descripcion"
                  value={form.descripcion}
                  onChange={handleChange}
                  placeholder="Ej: Uso recomendado, características, observaciones del activo..."
                />
              </div>

              <div className="col-12 d-flex gap-2">
                <button className="btn btn-cyan">
                  {editando ? "Actualizar activo" : "Guardar activo"}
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

          {activoQR && (
            <div className="qr-print table-card mb-4 text-center">
              <button
                className="btn btn-danger btn-sm no-print float-end"
                onClick={() => setActivoQR(null)}
              >
                Cerrar
              </button>

              <h4>Etiqueta QR del activo</h4>

              <QRCodeCanvas value={activoQR.codigo_qr} size={180} />

              <h5 className="mt-3">{activoQR.nombre_activo}</h5>
              <p className="mb-1">{activoQR.codigo_qr}</p>
              <p className="text-muted">{activoQR.ubicacion || "Sin ubicación"}</p>

              <button className="btn btn-cyan no-print" onClick={imprimirQR}>
                Imprimir QR
              </button>
            </div>
          )}

          <div className="table-card mb-4">
            <h4>Filtros</h4>

            <div className="row g-3">
              <div className="col-md-5">
                <input
                  className="form-control"
                  name="texto"
                  placeholder="Buscar por código, activo, marca o modelo"
                  value={filtro.texto}
                  onChange={handleFiltro}
                />
              </div>

              <div className="col-md-3">
                <select
                  className="form-select"
                  name="categoria"
                  value={filtro.categoria}
                  onChange={handleFiltro}
                >
                  <option value="">Todas las categorías</option>
                  {categorias.map((cat) => (
                    <option key={cat.id_categoria} value={cat.id_categoria}>
                      {cat.nombre_categoria}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-3">
                <select
                  className="form-select"
                  name="estado"
                  value={filtro.estado}
                  onChange={handleFiltro}
                >
                  <option value="">Todos los estados</option>
                  {ESTADOS_ACTIVO.map((estado) => (
                    <option key={estado}>{estado}</option>
                  ))}
                </select>
              </div>

              <div className="col-md-1">
                <button
                  className="btn btn-secondary w-100"
                  onClick={() =>
                    setFiltro({
                      texto: "",
                      categoria: "",
                      estado: "",
                    })
                  }
                >
                  Limpiar
                </button>
              </div>
            </div>
          </div>

          <div className="table-card">
            <h4>Listado de activos</h4>

            <table className="table table-hover mt-3">
              <thead>
                <tr>
                  <th>QR</th>
                  <th>Código</th>
                  <th>Activo</th>
                  <th>Uso / descripción</th>
                  <th>Categoría</th>
                  <th>Estado</th>
                  <th>Precio</th>
                  <th>Cambiar estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {activosFiltrados.map((a) => (
                  <tr key={a.id_activo}>
                    <td>
                      <QRCodeCanvas value={a.codigo_qr} size={50} />
                    </td>
                    <td>{a.codigo_qr}</td>
                    <td>{a.nombre_activo}</td>
                    <td>{a.descripcion || "-"}</td>
                    <td>{a.categorias_activos?.nombre_categoria || "-"}</td>
                    <td>
                      <span className="badge bg-info text-dark">{a.estado}</span>
                    </td>
                    <td>{a.precio_diario || 0} Bs</td>
                    <td>
                      <select
                        className="form-select form-select-sm"
                        value={a.estado}
                        onChange={(e) =>
                          cambiarEstado(a.id_activo, e.target.value)
                        }
                      >
                        {ESTADOS_ACTIVO.map((estado) => (
                          <option key={estado}>{estado}</option>
                        ))}
                      </select>
                    </td>
                    <td className="d-flex gap-2">
                      <button
                        className="btn btn-outline-info btn-sm"
                        onClick={() => setActivoQR(a)}
                      >
                        QR
                      </button>

                      <button
                        className="btn btn-warning btn-sm"
                        onClick={() => editarActivo(a)}
                      >
                        Editar
                      </button>

                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => eliminarActivo(a.id_activo)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {activosFiltrados.length === 0 && (
              <p className="text-muted text-center mt-3">
                No se encontraron activos con los filtros aplicados.
              </p>
            )}
          </div>
        </main>
      </div>
    </>
  );
}