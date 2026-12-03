import type { Actividad, Canal, Documento, EstadoDoc, Etapa, Estado, Ficha, FilaArchivo, TipoDoc } from "../tipos";
import { HOY } from "../tipos";
import { docsRequeridos } from "../reglas";
import { sumaDias } from "../util";
import { EQUIPO, PROVEEDORES, TIPO, TIPOS } from "./catalogo";

// Datos inventados, generados siempre igual (misma semilla en el servidor y en el navegador).
function rng(semilla: number) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r = rng(20261203);
const entre = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const uno = <T,>(xs: T[]) => xs[Math.floor(r() * xs.length)];
const varia = (v: number, pct: number) => Math.round(v * (1 + (r() * 2 - 1) * pct));
const red1 = (n: number) => Math.round(n * 10) / 10;
const red2 = (n: number) => Math.round(n * 100) / 100;

function mezcla<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function estadoAl(i: number): { estado: Estado; etapa: Etapa } {
  const x = r();
  if (x < 0.5) return { estado: "Aprobada", etapa: "Aprobada" };
  if (x < 0.68) return { estado: "En revisión", etapa: "Compras" };
  if (x < 0.8) return { estado: "En revisión", etapa: "Calidad" };
  if (x < 0.9 || i % 11 === 0) return { estado: "Observada", etapa: "Proveedor" };
  return { estado: "Borrador", etapa: "Proveedor" };
}

function canalAl(): Canal {
  const x = r();
  if (x < 0.35) return "Formulario";
  if (x < 0.65) return "Excel";
  if (x < 0.9) return "Portal";
  return "Flujo";
}

const OBSERVACIONES = [
  "La foto muestra otro color que el de la ficha. Por favor subir la foto del índigo.",
  "El peso del empaque no coincide con la hoja de empaque (dice 4.1 kg).",
  "Falta el certificado de origen vigente.",
  "La caja de la muestra llegó 3 cm más alta que lo que dice la ficha.",
  "Revisar el código arancelario: corresponde a otra partida.",
  "La prueba de plomo y cadmio venció en octubre.",
];

const conAprobador = (etapa: Etapa) => (etapa === "Compras" ? uno(["EQ1", "EQ3"]) : etapa === "Calidad" ? uno(["EQ2", "EQ4"]) : undefined);

function construye() {
  const fichas: Ficha[] = [];
  const docs: Documento[] = [];
  let n = 10001;
  let d = 1;
  PROVEEDORES.forEach((p) => {
    p.tipos.forEach((tk) => {
      const t = TIPO[tk];
      const cuantas = Math.min(t.variantes.length, entre(2, 4));
      mezcla(t.variantes)
        .slice(0, cuantas)
        .forEach((vari) => {
          const id = `FC-${n++}`;
          const { estado, etapa } = estadoAl(n);
          const creada = sumaDias(HOY, -entre(3, 95));
          const espera = etapa === "Compras" || etapa === "Calidad" ? sumaDias(HOY, -entre(0, 14)) : sumaDias(creada, entre(1, 9));
          const actualizada = espera > HOY ? HOY : espera;
          const [l, a, h] = t.caja.map((v) => varia(v, 0.08));
          const enIn = p.unidad === "in";
          const medidas = enIn ? { largo: red1(l / 2.54), ancho: red1(a / 2.54), alto: red1(h / 2.54) } : { largo: l, ancho: a, alto: h };
          const f: Ficha = {
            id,
            sku: `${p.prefijo}-${t.abrev}-${String(entre(10, 980)).padStart(3, "0")}`,
            nombre: `${t.nombre}, ${vari}`,
            tipo: t.k,
            categoria: t.categoria,
            material: t.material,
            proveedorId: p.id,
            unidad: p.unidad,
            medidas,
            pesoKg: red2(t.pesoKg * (1 + (r() * 2 - 1) * 0.1)),
            unidadesCaja: t.unidadesCaja,
            precioFob: red2(t.fob * (1 + (r() * 2 - 1) * 0.12)),
            hts: t.hts,
            paisOrigen: p.pais,
            estado,
            etapa,
            aprobadorId: conAprobador(etapa),
            canal: canalAl(),
            creada,
            actualizada: actualizada < creada ? creada : actualizada,
            esperaDesde: espera < creada ? creada : espera,
            observacion: estado === "Observada" ? uno(OBSERVACIONES) : undefined,
            calculada: true,
            recordatorios: etapa === "Compras" || etapa === "Calidad" ? entre(0, 2) : 0,
          };
          fichas.push(f);
          const req = docsRequeridos(f);
          const tipos: TipoDoc[] = r() < 0.6 ? [...req, "Hoja de empaque"] : req;
          tipos.forEach((tipo) => {
            let estadoDoc: EstadoDoc = "Vigente";
            let vence: string | undefined;
            const caduca = tipo === "Certificado de origen" || tipo === "Prueba de plomo y cadmio";
            if (caduca) vence = sumaDias(HOY, entre(-40, 330));
            if (estado === "Aprobada") {
              if (vence && vence < HOY) estadoDoc = "Vencido";
              else if (vence && vence < sumaDias(HOY, 45)) estadoDoc = "Por vencer";
            } else {
              const x = r();
              if (x < (etapa === "Calidad" ? 0.32 : 0.22)) estadoDoc = "Falta";
              else if (vence && vence < HOY) estadoDoc = "Vencido";
              else if (vence && vence < sumaDias(HOY, 45)) estadoDoc = "Por vencer";
            }
            const ext = tipo === "Foto de producto" ? "jpg" : "pdf";
            const base = tipo.toLowerCase().replace(/ de | y /g, "-").replace(/\s+/g, "-").normalize("NFD").replace(/[̀-ͯ]/g, "");
            docs.push({
              id: `DOC-${String(d++).padStart(4, "0")}`,
              fichaId: id,
              tipo,
              archivo: estadoDoc === "Falta" ? "" : `${f.sku.toLowerCase()}-${base}.${ext}`,
              estado: estadoDoc,
              vence: estadoDoc === "Falta" ? undefined : vence,
              subido: estadoDoc === "Falta" ? undefined : sumaDias(creada, entre(0, 4)),
              revisado: estadoDoc !== "Falta" && (estado === "Aprobada" || r() < 0.5),
            });
          });
        });
    });
  });
  return { fichas, docs };
}

function actividades(fichas: Ficha[]): Actividad[] {
  const recientes = [...fichas].sort((a, b) => (a.actualizada < b.actualizada ? 1 : a.actualizada > b.actualizada ? -1 : 0)).slice(0, 26);
  return recientes.map((f, i) => {
    const p = PROVEEDORES.find((x) => x.id === f.proveedorId)!;
    const hh = String(8 + ((i * 7) % 10)).padStart(2, "0");
    const mm = String((i * 13) % 60).padStart(2, "0");
    const cuando = `${f.actualizada}T${hh}:${mm}`;
    if (f.estado === "Aprobada") {
      const q = EQUIPO.find((e) => e.id === (i % 2 ? "EQ2" : "EQ4"))!;
      return { id: `AC${i}`, cuando, quien: q.nombre, texto: `aprobó ${f.nombre} de ${p.nombre}`, fichaId: f.id, tono: "ok" };
    }
    if (f.estado === "Observada") {
      const q = EQUIPO.find((e) => e.id === (i % 2 ? "EQ1" : "EQ3"))!;
      return { id: `AC${i}`, cuando, quien: q.nombre, texto: `devolvió ${f.nombre} con una observación`, fichaId: f.id, tono: "alerta" };
    }
    if (f.etapa === "Calidad") return { id: `AC${i}`, cuando, quien: "Compras", texto: `pasó ${f.nombre} a Calidad`, fichaId: f.id, tono: "info" };
    return { id: `AC${i}`, cuando, quien: p.contacto, texto: `cargó ${f.nombre} por ${f.canal === "Excel" ? "Excel" : f.canal === "Portal" ? "el portal" : f.canal === "Flujo" ? "correo" : "el formulario"}`, fichaId: f.id, tono: "info" };
  });
}

const base = construye();
export const SEMILLA = { fichas: base.fichas, docs: base.docs, actividad: actividades(base.fichas) };

/** El archivo de temporada que manda Telar Atitlán: 40 filas, 8 con datos que no pasan las reglas. */
export const ARCHIVO = { nombre: "telar-atitlan_temporada-primavera.xlsx", proveedorId: "PR04", filas: armaArchivo() };

function armaArchivo(): FilaArchivo[] {
  const rr = rng(4040);
  const tipos = ["cojin", "mantel", "tapete", "cojin", "mantel"];
  const colores = ["índigo", "rojo jaspe", "verde quetzal", "amarillo maíz", "negro y blanco", "rosa mexicano", "café natural", "azul lago"];
  const malas: Record<number, Partial<FilaArchivo>> = {
    7: { pesoKg: null },
    13: { pesoKg: null },
    19: { alto: 0 },
    24: { hts: "6304.92.00" },
    28: { pesoKg: null },
    33: { alto: null },
    36: { hts: "63049200" },
    39: { pesoKg: null },
  };
  const filas: FilaArchivo[] = [];
  for (let i = 1; i <= 40; i++) {
    const t = TIPO[tipos[i % tipos.length]];
    const color = colores[Math.floor(rr() * colores.length)];
    const vari = t.variantes[Math.floor(rr() * t.variantes.length)];
    const v = (x: number) => Math.round(x * (1 + (rr() * 2 - 1) * 0.07));
    const fila: FilaArchivo = {
      fila: i + 1,
      sku: `TAT-${t.abrev}-${String(500 + i).padStart(3, "0")}`,
      nombre: `${t.nombre}, ${vari}, ${color}`,
      tipo: t.k,
      categoria: t.categoria,
      material: t.material,
      largo: v(t.caja[0]),
      ancho: v(t.caja[1]),
      alto: v(t.caja[2]),
      pesoKg: Math.round(t.pesoKg * (1 + (rr() * 2 - 1) * 0.1) * 100) / 100,
      unidadesCaja: t.unidadesCaja,
      precioFob: Math.round(t.fob * (1 + (rr() * 2 - 1) * 0.1) * 100) / 100,
      hts: t.hts,
      ...(malas[i] ?? {}),
    };
    filas.push(fila);
  }
  return filas;
}

/** Un producto que llega por correo y lo carga un flujo automático. */
export const CORREOS = [
  { de: "Mariana Canché", proveedorId: "PR09", asunto: "Nueva canasta para la temporada", tipo: "canasta", nombre: "Canasta de palma tejida, con asas de piel", largo: 44, ancho: 44, alto: 32, pesoKg: 2.3 },
  { de: "Héctor Navarro", proveedorId: "PR08", asunto: "Jarrón nuevo, color miel", tipo: "jarrones", nombre: "Jarrón de vidrio soplado, miel", largo: 31, ancho: 31, alto: 40, pesoKg: 4.1 },
  { de: "Paola Hernández", proveedorId: "PR11", asunto: "Vela de temporada", tipo: "velas", nombre: "Vela de soya en frasco, cempasúchil", largo: 36, ancho: 24, alto: 15, pesoKg: 4.7 },
];

export const TIPOS_LISTA = TIPOS;
