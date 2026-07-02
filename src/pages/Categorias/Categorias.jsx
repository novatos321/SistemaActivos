import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar/Navbar";
import Sidebar from "../../components/Sidebar/Sidebar";
import { supabase } from "../../services/supabase";

export default function Categorias() {
  const [categorias, setCategorias] = useState([]);
  const [editando, setEditando] = useState(null);

  const [form, setForm] = useState({
    nombre_categoria: "",
    descripcion: "",
  });

  useEffect(() => {
    cargarCategorias();
  }, []);

  async function cargarCategorias() {
    const { data, error } = await supabase
      .from("categorias_activos")
      .select("*")
      .order("id_categoria", { ascending: false });

    if (!error) setCategorias(data || []);
  }

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function guardarCategoria(e) {
    e.preventDefault();

    let error;

    if (editando) {
      const respuesta = await supabase
        .from("categorias_activos")
        .update(form)
        .eq("id_categoria", editando);

      error = respuesta.error;
    } else {
      const respuesta = await supabase.from("categorias_activos").insert([form]);

      error = respuesta.error;
    }

    if (error) {
      alert(error.message);
      return;
    }

    limpiarFormulario();
    cargarCategorias();
  }

  function editarCategoria(categoria) {
    setEditando(categoria.id_categoria);

    setForm({
      nombre_categoria: categoria.nombre_categoria || "",
      descripcion: categoria.descripcion || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function limpiarFormulario() {
    setEditando(null);

    setForm({
      nombre_categoria: "",
      descripcion: "",
    });
  }

  async function eliminarCategoria(id) {
    if (!confirm("¿Eliminar categoría?")) return;

    const { error } = await supabase
      .from("categorias_activos")
      .delete()
      .eq("id_categoria", id);

    if (error) {
      alert("No se puede eliminar una categoría con activos relacionados.");
      return;
    }

    cargarCategorias();
  }

  return (
    <>
      <Navbar />

      <div className="app-layout">
        <Sidebar />

        <main className="content">
          <h1 className="page-title">Categorías</h1>

          <div className="table-card mb-4">
            <h4>{editando ? "Editar categoría" : "Registrar categoría"}</h4>

            <form onSubmit={guardarCategoria} className="row g-3">
              <div className="col-md-4">
                <label className="form-label">Nombre categoría</label>
                <input
                  className="form-control"
                  name="nombre_categoria"
                  value={form.nombre_categoria}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Descripción</label>
                <input
                  className="form-control"
                  name="descripcion"
                  value={form.descripcion}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-2 d-flex align-items-end">
                <button className="btn btn-cyan w-100">
                  {editando ? "Actualizar" : "Guardar"}
                </button>
              </div>

              {editando && (
                <div className="col-12">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={limpiarFormulario}
                  >
                    Cancelar edición
                  </button>
                </div>
              )}
            </form>
          </div>

          <div className="table-card">
            <h4>Listado de categorías</h4>

            <table className="table table-hover mt-3">
              <thead>
                <tr>
                  <th>Categoría</th>
                  <th>Descripción</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {categorias.map((c) => (
                  <tr key={c.id_categoria}>
                    <td>{c.nombre_categoria}</td>
                    <td>{c.descripcion || "-"}</td>
                    <td className="d-flex gap-2">
                      <button
                        className="btn btn-warning btn-sm"
                        onClick={() => editarCategoria(c)}
                      >
                        Editar
                      </button>

                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => eliminarCategoria(c.id_categoria)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {categorias.length === 0 && (
              <p className="text-muted text-center mt-3">
                No existen categorías registradas.
              </p>
            )}
          </div>
        </main>
      </div>
    </>
  );
}