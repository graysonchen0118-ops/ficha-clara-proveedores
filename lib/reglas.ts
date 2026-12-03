import type { Categoria, Documento, Ficha, Medidas, TipoDoc, Unidad } from "./tipos";

// Reglas de la tabla "Ficha de producto". Corren igual venga el dato del formulario,
// de una importación, de un flujo o del portal del proveedor.

export const CM_POR_PULGADA = 2.54;
/** Divisor de peso dimensional de paquetería en Estados Unidos (tarifa diaria). */
export const DIVISOR_DIM = 139;
export const LB_POR_KG = 2.20462;
/** Paquetería: largo máximo y largo + perímetro máximos, en pulgadas. */
export const LARGO_MAX_IN = 108;
export const CONTORNO_MAX_IN = 165;
export const PESO_MAX_LB = 150;

const r2 = (n: number) => Math.round(n * 100) / 100;

export function aPulgadas(v: number, u: Unidad) {
  return u === "in" ? v : v / CM_POR_PULGADA;
}

export function aCm(v: number, u: Unidad) {
  return u === "cm" ? v : v * CM_POR_PULGADA;
}

export interface Calculo {
  completo: boolean;
  cm: Medidas;
  pulgadas: Medidas;
  volumenFt3: number | null;
  volumenM3: number | null;
  pesoLb: number | null;
  pesoDimLb: number | null;
  pesoFacturableLb: number | null;
  contornoIn: number | null;
  porCarga: boolean;
}

const conv = (m: Medidas, f: (v: number) => number): Medidas => ({
  largo: m.largo == null ? null : r2(f(m.largo)),
  ancho: m.ancho == null ? null : r2(f(m.ancho)),
  alto: m.alto == null ? null : r2(f(m.alto)),
});

export function calcula(f: { unidad: Unidad; medidas: Medidas; pesoKg: number | null }): Calculo {
  const cm = conv(f.medidas, (v) => aCm(v, f.unidad));
  const pulgadas = conv(f.medidas, (v) => aPulgadas(v, f.unidad));
  const { largo, ancho, alto } = f.medidas;
  const completo = [largo, ancho, alto].every((v) => v != null && v > 0);
  let volumenFt3: number | null = null;
  let volumenM3: number | null = null;
  let pesoDimLb: number | null = null;
  let contornoIn: number | null = null;
  if (completo) {
    const L = aPulgadas(largo!, f.unidad);
    const A = aPulgadas(ancho!, f.unidad);
    const H = aPulgadas(alto!, f.unidad);
    volumenFt3 = r2((L * A * H) / 1728);
    volumenM3 = Math.round(((aCm(largo!, f.unidad) * aCm(ancho!, f.unidad) * aCm(alto!, f.unidad)) / 1e6) * 1000) / 1000;
    // Paquetería: cada lado se redondea a la pulgada entera y el resultado sube a la libra siguiente.
    pesoDimLb = Math.ceil((Math.round(L) * Math.round(A) * Math.round(H)) / DIVISOR_DIM);
    const lados = [L, A, H].sort((a, b) => b - a);
    contornoIn = r2(lados[0] + 2 * (lados[1] + lados[2]));
  }
  const pesoLb = f.pesoKg != null && f.pesoKg > 0 ? r2(f.pesoKg * LB_POR_KG) : null;
  const pesoFacturableLb = pesoLb != null && pesoDimLb != null ? Math.max(Math.ceil(pesoLb), pesoDimLb) : null;
  const largoIn = pulgadas.largo != null ? Math.max(pulgadas.largo, pulgadas.ancho ?? 0, pulgadas.alto ?? 0) : 0;
  const porCarga = (contornoIn != null && contornoIn > CONTORNO_MAX_IN) || largoIn > LARGO_MAX_IN || (pesoLb != null && pesoLb > PESO_MAX_LB);
  return { completo, cm, pulgadas, volumenFt3, volumenM3, pesoLb, pesoDimLb, pesoFacturableLb, contornoIn, porCarga };
}

export interface Datos {
  nombre: string;
  proveedorId: string;
  categoria: Categoria | "";
  material: string;
  unidad: Unidad;
  medidas: Medidas;
  pesoKg: number | null;
  unidadesCaja: number | null;
  precioFob: number | null;
  hts: string;
  paisOrigen: string;
}

export type Errores = Partial<Record<"nombre" | "proveedorId" | "categoria" | "largo" | "ancho" | "alto" | "pesoKg" | "unidadesCaja" | "precioFob" | "hts" | "paisOrigen", string>>;

export const HTS_RE = /^\d{4}\.\d{2}\.\d{4}$/;

/** Validaciones de la tabla. Devuelve un mensaje por campo. */
export function valida(d: Datos): Errores {
  const e: Errores = {};
  if (!d.nombre.trim()) e.nombre = "Escriba el nombre del producto";
  if (!d.proveedorId) e.proveedorId = "Elija el proveedor";
  if (!d.categoria) e.categoria = "Elija una categoría";
  (["largo", "ancho", "alto"] as const).forEach((k) => {
    const v = d.medidas[k];
    if (v == null) e[k] = "Falta esta medida";
    else if (v <= 0) e[k] = "Tiene que ser mayor que 0";
    else if (aCm(v, d.unidad) > 400) e[k] = "Más de 4 metros: revise la unidad";
  });
  if (d.pesoKg == null) e.pesoKg = "Falta el peso del empaque";
  else if (d.pesoKg <= 0) e.pesoKg = "Tiene que ser mayor que 0";
  if (d.unidadesCaja == null || d.unidadesCaja < 1 || !Number.isInteger(d.unidadesCaja)) e.unidadesCaja = "Un número entero, 1 o más";
  if (d.precioFob == null || d.precioFob <= 0) e.precioFob = "Escriba el precio FOB";
  if (!HTS_RE.test(d.hts.trim())) e.hts = "Formato 0000.00.0000";
  if (!d.paisOrigen.trim()) e.paisOrigen = "Elija el país de origen";
  return e;
}

export function motivosFila(d: Datos): string[] {
  return Object.values(valida(d)).filter(Boolean) as string[];
}

/** Documentos que pide la etapa de Calidad para aprobar. */
export function docsRequeridos(f: Pick<Ficha, "categoria" | "material">): TipoDoc[] {
  const base: TipoDoc[] = ["Ficha técnica", "Foto de producto", "Certificado de origen"];
  if (f.categoria === "Cocina" && /barro|cerámica|gres|loza/i.test(f.material)) base.push("Prueba de plomo y cadmio");
  return base;
}

export function faltantes(f: Pick<Ficha, "id" | "categoria" | "material">, docs: Documento[]): TipoDoc[] {
  const mios = docs.filter((d) => d.fichaId === f.id);
  return docsRequeridos(f).filter((t) => !mios.some((d) => d.tipo === t && (d.estado === "Vigente" || d.estado === "Por vencer")));
}

export interface Prueba {
  id: string;
  regla: string;
  caso: string;
  espera: string;
  corre: () => string;
}

/** Casos de prueba: lo que el equipo puede verificar en pantalla. */
export const PRUEBAS: Prueba[] = [
  { id: "p1", regla: "Centímetros a pulgadas", caso: "127 cm", espera: "50.00 in", corre: () => `${aPulgadas(127, "cm").toFixed(2)} in` },
  { id: "p2", regla: "Centímetros a pulgadas", caso: "30 cm", espera: "11.81 in", corre: () => `${aPulgadas(30, "cm").toFixed(2)} in` },
  { id: "p3", regla: "Pulgadas a centímetros", caso: "18 in", espera: "45.72 cm", corre: () => `${aCm(18, "in").toFixed(2)} cm` },
  { id: "p4", regla: "Volumen de la caja", caso: "60 x 40 x 35 cm", espera: "2.97 ft³", corre: () => `${calcula({ unidad: "cm", medidas: { largo: 60, ancho: 40, alto: 35 }, pesoKg: 5 }).volumenFt3?.toFixed(2)} ft³` },
  { id: "p5", regla: "Peso dimensional", caso: "60 x 40 x 35 cm", espera: "39 lb", corre: () => `${calcula({ unidad: "cm", medidas: { largo: 60, ancho: 40, alto: 35 }, pesoKg: 5 }).pesoDimLb} lb` },
  { id: "p6", regla: "Peso facturable", caso: "60 x 40 x 35 cm, 5 kg", espera: "39 lb", corre: () => `${calcula({ unidad: "cm", medidas: { largo: 60, ancho: 40, alto: 35 }, pesoKg: 5 }).pesoFacturableLb} lb` },
  { id: "p7", regla: "Peso facturable", caso: "30 x 30 x 20 cm, 12 kg", espera: "27 lb", corre: () => `${calcula({ unidad: "cm", medidas: { largo: 30, ancho: 30, alto: 20 }, pesoKg: 12 }).pesoFacturableLb} lb` },
  { id: "p8", regla: "Paquetería o carga", caso: "280 x 50 x 40 cm", espera: "Va por carga", corre: () => (calcula({ unidad: "cm", medidas: { largo: 280, ancho: 50, alto: 40 }, pesoKg: 20 }).porCarga ? "Va por carga" : "Paquetería") },
  { id: "p9", regla: "Medida obligatoria", caso: "Alto vacío", espera: "Falta esta medida", corre: () => valida({ ...vacio(), medidas: { largo: 40, ancho: 30, alto: null } }).alto ?? "Sin error" },
  { id: "p10", regla: "Medida mayor que 0", caso: "Alto 0 cm", espera: "Tiene que ser mayor que 0", corre: () => valida({ ...vacio(), medidas: { largo: 40, ancho: 30, alto: 0 } }).alto ?? "Sin error" },
  { id: "p11", regla: "Código arancelario", caso: "6912.00.48", espera: "Formato 0000.00.0000", corre: () => valida({ ...vacio(), hts: "6912.00.48" }).hts ?? "Sin error" },
  { id: "p12", regla: "Peso del empaque", caso: "Peso vacío", espera: "Falta el peso del empaque", corre: () => valida({ ...vacio(), pesoKg: null }).pesoKg ?? "Sin error" },
];

function vacio(): Datos {
  return { nombre: "Prueba", proveedorId: "PR01", categoria: "Cocina", material: "Barro", unidad: "cm", medidas: { largo: 40, ancho: 30, alto: 20 }, pesoKg: 4, unidadesCaja: 6, precioFob: 10, hts: "6912.00.4810", paisOrigen: "México" };
}
