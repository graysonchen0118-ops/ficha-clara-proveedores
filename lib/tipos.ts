export type Tono = "ok" | "alerta" | "error" | "info";
export type Unidad = "cm" | "in";
export type Estado = "Borrador" | "En revisión" | "Observada" | "Aprobada";
export type Etapa = "Proveedor" | "Compras" | "Calidad" | "Aprobada";
export type Canal = "Formulario" | "Excel" | "Flujo" | "Portal";
export type Categoria = "Cocina" | "Decoración" | "Muebles" | "Textiles" | "Iluminación";
/** Dónde corre la regla de medidas y validaciones. */
export type DondeRegla = "tabla" | "formulario";
export type TipoDoc = "Ficha técnica" | "Foto de producto" | "Certificado de origen" | "Prueba de plomo y cadmio" | "Hoja de empaque";
export type EstadoDoc = "Vigente" | "Por vencer" | "Vencido" | "Falta";

/** Fecha de referencia de los datos: todo se calcula contra este día. */
export const HOY = "2026-12-03";

export const ESTADOS: Estado[] = ["Borrador", "En revisión", "Observada", "Aprobada"];
export const ETAPAS: Etapa[] = ["Proveedor", "Compras", "Calidad", "Aprobada"];
export const CANALES: Canal[] = ["Formulario", "Excel", "Flujo", "Portal"];
export const CATEGORIAS: Categoria[] = ["Cocina", "Decoración", "Muebles", "Textiles", "Iluminación"];
export const TIPOS_DOC: TipoDoc[] = ["Ficha técnica", "Foto de producto", "Certificado de origen", "Prueba de plomo y cadmio", "Hoja de empaque"];

export interface Proveedor {
  id: string;
  nombre: string;
  oficio: string;
  ciudad: string;
  pais: string;
  contacto: string;
  cargo: string;
  foto: string;
  correo: string;
  telefono: string;
  desde: string;
  activo: boolean;
  taller: string;
}

export interface Persona {
  id: string;
  nombre: string;
  area: "Compras" | "Calidad" | "Catálogo" | "Logística";
  ciudad: string;
  foto: string;
}

export interface Medidas {
  largo: number | null;
  ancho: number | null;
  alto: number | null;
}

export interface Ficha {
  id: string;
  sku: string;
  nombre: string;
  tipo: string;
  categoria: Categoria;
  material: string;
  proveedorId: string;
  /** La unidad en la que escribió el proveedor. La otra siempre se calcula. */
  unidad: Unidad;
  medidas: Medidas;
  pesoKg: number | null;
  unidadesCaja: number;
  precioFob: number;
  hts: string;
  paisOrigen: string;
  estado: Estado;
  etapa: Etapa;
  aprobadorId?: string;
  canal: Canal;
  creada: string;
  actualizada: string;
  esperaDesde: string;
  observacion?: string;
  /** false cuando la ficha entró por un camino donde la regla no corrió. */
  calculada: boolean;
  /** Errores que nadie frenó porque la validación no corrió en ese camino. */
  sinRevisar?: string[];
  lote?: string;
  recordatorios: number;
}

export interface Documento {
  id: string;
  fichaId: string;
  tipo: TipoDoc;
  archivo: string;
  estado: EstadoDoc;
  vence?: string;
  subido?: string;
  revisado: boolean;
}

export interface Actividad {
  id: string;
  cuando: string;
  quien: string;
  texto: string;
  fichaId?: string;
  tono: Tono;
}

/** Una fila del archivo que manda el proveedor. */
export interface FilaArchivo {
  fila: number;
  sku: string;
  nombre: string;
  tipo: string;
  categoria: Categoria;
  material: string;
  largo: number | null;
  ancho: number | null;
  alto: number | null;
  pesoKg: number | null;
  unidadesCaja: number;
  precioFob: number;
  hts: string;
}

export interface Lote {
  id: string;
  archivo: string;
  proveedorId: string;
  donde: DondeRegla;
  creadas: string[];
  retenidas: { fila: number; sku: string; nombre: string; motivos: string[] }[];
  cuando: string;
}
