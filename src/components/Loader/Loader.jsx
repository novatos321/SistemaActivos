export default function Loader({ texto = "Cargando..." }) {
  return (
    <div className="loader-box">
      <div className="spinner-border text-info" role="status"></div>
      <p className="mt-3">{texto}</p>
    </div>
  );
}