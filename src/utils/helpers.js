export function formatMoney(value) {
  return `${Number(value || 0).toFixed(2)} Bs`;
}

export function formatDate(date) {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("es-BO");
}

export function generateCode(prefix = "ACT") {
  const now = Date.now();
  return `${prefix}-${now}`;
}