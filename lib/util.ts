import { HOY } from "./tipos";

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

const aFecha = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00Z`);

export function sumaDias(iso: string, n: number) {
  const d = aFecha(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function dias(desde: string, hasta: string = HOY) {
  return Math.round((aFecha(hasta).getTime() - aFecha(desde).getTime()) / 86400000);
}

export function fecha(iso?: string) {
  if (!iso) return "Sin fecha";
  const d = aFecha(iso);
  return `${d.getUTCDate()} ${MESES[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function fechaCorta(iso: string) {
  const d = aFecha(iso);
  return `${d.getUTCDate()} ${MESES[d.getUTCMonth()]}`;
}

export function hora(iso: string) {
  return iso.length > 10 ? iso.slice(11, 16) : "";
}

export function hace(iso: string) {
  const n = dias(iso);
  if (n <= 0) return "hoy";
  if (n === 1) return "ayer";
  if (n < 30) return `hace ${n} días`;
  const m = Math.round(n / 30);
  return m === 1 ? "hace 1 mes" : `hace ${m} meses`;
}

export function num(n: number, decimales = 2) {
  return n.toLocaleString("en-US", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
}

export function usd(n: number) {
  return `USD ${num(n, 2)}`;
}

export function entero(n: number) {
  return n.toLocaleString("en-US");
}

export function pct(n: number) {
  if (!Number.isFinite(n)) return "0%";
  return `${Math.round(n * 100)}%`;
}

export const espera = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function sinTildes(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function plural(n: number, uno: string, varios: string) {
  return `${entero(n)} ${n === 1 ? uno : varios}`;
}
