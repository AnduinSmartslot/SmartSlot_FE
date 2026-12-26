export function formatScore(value) {
  if (value === null || value === undefined || value === "") return "—";
  return Number(value).toFixed(2);
}

export function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}
