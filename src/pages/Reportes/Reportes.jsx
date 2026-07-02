import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar/Navbar";
import Sidebar from "../../components/Sidebar/Sidebar";
import { supabase } from "../../services/supabase";

export default function Reportes() {
  const [resumen, setResumen] = useState({
    activosDisponibles: 0,
    activosAlquilados: 0,
    activosMantenimiento: 0,
    ingresos: 0,
  });

  const [historial, setHistorial] = useState([]);

  useEffect(() => {
    cargarReportes();
  }, []);

  async function contarActivosPorEstado(estado) {
    const { count } = await supabase
      .from("activos_fijos")
      .select("*", { count: "exact", head: true })
      .eq("estado", estado);

    return count || 0;
  }

  async function cargarReportes() {
    const disponibles = await contarActivosPorEstado("Disponible");
    const alquilados = await contarActivosPorEstado("Alquilado");
    const mantenimiento = await contarActivosPorEstado("Mantenimiento");

    const { data: alquileres } = await supabase
      .from("alquileres")
      .select("total");

    const ingresos = (alquileres || []).reduce(
      (suma, item) => suma + Number(item.total || 0),
      0
    );

    const { data: historialData } = await supabase
      .from("historial_estados")
      .select("*, activos_fijos(nombre_activo, codigo_qr)")
      .order("id_historial", { ascending: false })
      .limit(10);

    setResumen({
      activosDisponibles: disponibles,
      activosAlquilados: alquilados,
      activosMantenimiento: mantenimiento,
      ingresos,
    });

    setHistorial(historialData || []);
  }

  return (
    <>
      <Navbar />

      <div className="app-layout">
        <Sidebar />

        <main className="content">
          <h1 className="page-title">Reportes</h1>

          <div className="row g-4 mt-2">
            <div className="col-md-3">
              <div className="card-dashboard">
                <span className="stat-icon green">✅</span>
                <h6>Disponibles</h6>
                <h2>{resumen.activosDisponibles}</h2>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card-dashboard">
                <span className="stat-icon cyan">📦</span>
                <h6>Alquilados</h6>
                <h2>{resumen.activosAlquilados}</h2>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card-dashboard">
                <span className="stat-icon orange">🛠️</span>
                <h6>En mantenimiento</h6>
                <h2>{resumen.activosMantenimiento}</h2>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card-dashboard">
                <span className="stat-icon red">💰</span>
                <h6>Ingresos</h6>
                <h2>{resumen.ingresos} Bs</h2>
              </div>
            </div>
          </div>

          <div className="table-card mt-4">
            <h4>Últimos cambios de estado</h4>

            <table className="table table-hover mt-3">
              <thead>
                <tr>
                  <th>Activo</th>
                  <th>Estado anterior</th>
                  <th>Estado nuevo</th>
                  <th>Fecha</th>
                </tr>
              </thead>

              <tbody>
                {historial.map((h) => (
                  <tr key={h.id_historial}>
                    <td>{h.activos_fijos?.nombre_activo}</td>
                    <td>{h.estado_anterior}</td>
                    <td>{h.estado_nuevo}</td>
                    <td>{new Date(h.fecha).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </>
  );
}