import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import Navbar from "../../components/Navbar/Navbar";
import Sidebar from "../../components/Sidebar/Sidebar";
import { supabase } from "../../services/supabase";
import { useAuth } from "../../hooks/useAuth";

export default function Dashboard() {
  const { profile } = useAuth();

  const [stats, setStats] = useState({
    activos: 0,
    clientes: 0,
    alquileres: 0,
    mantenimientos: 0,
    disponibles: 0,
    alquilados: 0,
    mantenimiento: 0,
    ingresos: 0,
  });

  const [proximosMantenimientos, setProximosMantenimientos] = useState([]);
  const [alquileresVencer, setAlquileresVencer] = useState([]);

  useEffect(() => {
    cargarDashboard();
  }, []);

  async function contar(tabla) {
    const { count } = await supabase
      .from(tabla)
      .select("*", { count: "exact", head: true });

    return count || 0;
  }

  async function contarActivosEstado(estado) {
    const { count } = await supabase
      .from("activos_fijos")
      .select("*", { count: "exact", head: true })
      .eq("estado", estado);

    return count || 0;
  }

  async function cargarDashboard() {
    const activos = await contar("activos_fijos");
    const clientes = await contar("clientes");
    const alquileres = await contar("alquileres");
    const mantenimientos = await contar("mantenimientos");

    const disponibles = await contarActivosEstado("Disponible");
    const alquilados = await contarActivosEstado("Alquilado");
    const mantenimiento = await contarActivosEstado("Mantenimiento");

    const { data: alquileresData } = await supabase
      .from("alquileres")
      .select("total");

    const ingresos = (alquileresData || []).reduce(
      (suma, item) => suma + Number(item.total || 0),
      0
    );

    const { data: mantData } = await supabase
      .from("mantenimientos")
      .select("*, activos_fijos(nombre_activo)")
      .eq("finalizado", false)
      .order("fecha_programada", { ascending: true })
      .limit(5);

    const { data: alquilerVencerData } = await supabase
      .from("alquileres")
      .select("*, clientes(nombre_empresa)")
      .neq("estado", "Devuelto")
      .neq("estado", "Cancelado")
      .order("fecha_fin", { ascending: true })
      .limit(5);

    setStats({
      activos,
      clientes,
      alquileres,
      mantenimientos,
      disponibles,
      alquilados,
      mantenimiento,
      ingresos,
    });

    setProximosMantenimientos(mantData || []);
    setAlquileresVencer(alquilerVencerData || []);
  }

  const datosEstados = [
    { name: "Disponibles", value: stats.disponibles },
    { name: "Alquilados", value: stats.alquilados },
    { name: "Mantenimiento", value: stats.mantenimiento },
  ];

  const datosBarras = [
    { name: "Activos", total: stats.activos },
    { name: "Clientes", total: stats.clientes },
    { name: "Alquileres", total: stats.alquileres },
    { name: "Mant.", total: stats.mantenimientos },
  ];

  const COLORS = ["#06b6d4", "#f59e0b", "#ef4444"];

  return (
    <>
      <Navbar />

      <div className="app-layout">
        <Sidebar />

        <main className="content">
          <div className="dashboard-header">
            <div>
              <h1 className="page-title">Dashboard</h1>
              <p className="text-muted">
                Bienvenido, {profile?.nombre || "Administrador"}
              </p>
            </div>

            <div className="dashboard-badge">Sistema Activo</div>
          </div>

          <div className="row g-4 mt-2">
            <div className="col-md-3">
              <div className="card-dashboard">
                <span className="stat-icon cyan">📦</span>
                <h6>Total activos</h6>
                <h2>{stats.activos}</h2>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card-dashboard">
                <span className="stat-icon green">👥</span>
                <h6>Clientes</h6>
                <h2>{stats.clientes}</h2>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card-dashboard">
                <span className="stat-icon orange">📄</span>
                <h6>Alquileres</h6>
                <h2>{stats.alquileres}</h2>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card-dashboard">
                <span className="stat-icon red">💰</span>
                <h6>Ingresos</h6>
                <h2>{stats.ingresos} Bs</h2>
              </div>
            </div>
          </div>

          <div className="row g-4 mt-3">
            <div className="col-md-6">
              <div className="table-card">
                <h4>Resumen general</h4>

                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={datosBarras}>
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="total" fill="#06b6d4" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="col-md-6">
              <div className="table-card">
                <h4>Estado de activos</h4>

                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={datosEstados}
                      dataKey="value"
                      nameKey="name"
                      outerRadius={90}
                      label
                    >
                      {datosEstados.map((entry, index) => (
                        <Cell key={entry.name} fill={COLORS[index]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="row g-4 mt-3">
            <div className="col-md-6">
              <div className="table-card">
                <h4>Próximos mantenimientos</h4>

                <table className="table mt-3">
                  <thead>
                    <tr>
                      <th>Activo</th>
                      <th>Tipo</th>
                      <th>Fecha</th>
                    </tr>
                  </thead>

                  <tbody>
                    {proximosMantenimientos.map((m) => (
                      <tr key={m.id_mantenimiento}>
                        <td>{m.activos_fijos?.nombre_activo}</td>
                        <td>{m.tipo}</td>
                        <td>{m.fecha_programada || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {proximosMantenimientos.length === 0 && (
                  <p className="text-muted">No hay mantenimientos pendientes.</p>
                )}
              </div>
            </div>

            <div className="col-md-6">
              <div className="table-card">
                <h4>Alquileres próximos a vencer</h4>

                <table className="table mt-3">
                  <thead>
                    <tr>
                      <th>Cliente</th>
                      <th>Estado</th>
                      <th>Fecha fin</th>
                    </tr>
                  </thead>

                  <tbody>
                    {alquileresVencer.map((a) => (
                      <tr key={a.id_alquiler}>
                        <td>{a.clientes?.nombre_empresa}</td>
                        <td>
                          <span className="badge bg-info text-dark">
                            {a.estado}
                          </span>
                        </td>
                        <td>{a.fecha_fin}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {alquileresVencer.length === 0 && (
                  <p className="text-muted">No hay alquileres pendientes.</p>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}