"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { ARCHIVO, CORREOS, SEMILLA } from "./mock/generar";
import { EQUIPO, PROVEEDORES, TIPO } from "./mock/catalogo";
import { calcula, docsRequeridos, faltantes, motivosFila, type Datos } from "./reglas";
import { HOY, type Actividad, type Canal, type Documento, type DondeRegla, type Ficha, type Lote, type Proveedor, type TipoDoc, type Tono } from "./tipos";
import { espera, sumaDias } from "./util";

interface Toast {
  id: number;
  tono: Tono;
  texto: string;
}

export interface Evento {
  n: number;
  tipo: "aprobada" | "avanza" | "observada" | "importa" | "correo" | "crea";
  canal?: Canal;
  cuantas?: number;
  sinEtiqueta?: number;
}

interface Ctx {
  fichas: Ficha[];
  docs: Documento[];
  actividad: Actividad[];
  proveedores: Proveedor[];
  lotes: Lote[];
  donde: DondeRegla;
  evento: Evento;
  toasts: Toast[];
  avisa: (texto: string, tono?: Tono) => void;
  cierraToast: (id: number) => void;
  setDonde: (d: DondeRegla) => void;
  creaFicha: (d: Datos) => Promise<string>;
  editaFicha: (id: string, d: Datos) => Promise<void>;
  borraFicha: (id: string) => Promise<void>;
  enviaARevision: (id: string) => Promise<void>;
  aprueba: (id: string) => Promise<{ ok: boolean; faltan?: TipoDoc[] }>;
  observa: (id: string, texto: string) => Promise<void>;
  reasigna: (id: string, personaId: string) => Promise<void>;
  recuerda: (id: string) => Promise<void>;
  importa: () => Promise<Lote>;
  deshaceLote: (id: string) => Promise<void>;
  llegaCorreo: () => Promise<string>;
  subeDoc: (fichaId: string, tipo: TipoDoc) => Promise<void>;
  revisaDoc: (id: string) => Promise<void>;
  guardaProveedor: (p: Omit<Proveedor, "id"> & { id?: string }) => Promise<string>;
  alternaProveedor: (id: string) => Promise<void>;
}

const Contexto = createContext<Ctx | null>(null);

const ahora = () => `${HOY}T${new Date().toTimeString().slice(0, 5)}`;

export function Proveedor({ children }: { children: React.ReactNode }) {
  const [fichas, setFichas] = useState<Ficha[]>(SEMILLA.fichas);
  const [docs, setDocs] = useState<Documento[]>(SEMILLA.docs);
  const [actividad, setActividad] = useState<Actividad[]>(SEMILLA.actividad);
  const [proveedores, setProveedores] = useState<Proveedor[]>(() => PROVEEDORES.map(({ tipos: _t, unidad: _u, prefijo: _p, ...p }) => p));
  const [lotes, setLotes] = useState<Lote[]>([]);
  const [donde, setDondeE] = useState<DondeRegla>("tabla");
  const [evento, setEvento] = useState<Evento>({ n: 0, tipo: "crea" });
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(1);
  const ids = useRef({ form: 20001, lote: 30001, flujo: 40001, doc: 9001, act: 1, prov: 15, nlote: 1, correo: 0 });
  const vivo = useRef({ fichas, docs, donde, lotes });
  vivo.current = { fichas, docs, donde, lotes };

  const avisa = useCallback((texto: string, tono: Tono = "ok") => {
    const id = seq.current++;
    setToasts((t) => [...t.slice(-2), { id, tono, texto }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4300);
  }, []);
  const cierraToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const anota = useCallback((quien: string, texto: string, tono: Tono, fichaId?: string) => {
    const id = `N${ids.current.act++}`;
    setActividad((a) => [{ id, cuando: ahora(), quien, texto, tono, fichaId }, ...a].slice(0, 60));
  }, []);
  const dispara = useCallback((e: Omit<Evento, "n">) => setEvento((x) => ({ ...e, n: x.n + 1 })), []);

  const setDonde = useCallback(
    (d: DondeRegla) => {
      setDondeE(d);
      avisa(d === "tabla" ? "Reglas en la tabla: corren en cualquier entrada" : "Reglas solo en el formulario: las otras entradas pasan sin revisar", d === "tabla" ? "ok" : "alerta");
    },
    [avisa],
  );

  const creaFicha: Ctx["creaFicha"] = useCallback(
    async (d) => {
      await espera(800);
      const id = `FC-${ids.current.form++}`;
      const p = PROVEEDORES.find((x) => x.id === d.proveedorId);
      const tipo = Object.values(TIPO).find((t) => d.nombre.toLowerCase().includes(t.nombre.split(" ")[0].toLowerCase()) && t.categoria === d.categoria)?.k ?? Object.values(TIPO).find((t) => t.categoria === d.categoria)?.k ?? "canasta";
      const f: Ficha = {
        id,
        sku: `${p?.prefijo ?? "NEW"}-${TIPO[tipo].abrev}-${String(ids.current.form % 1000).padStart(3, "0")}`,
        nombre: d.nombre.trim(),
        tipo,
        categoria: d.categoria || "Decoración",
        material: d.material.trim() || TIPO[tipo].material,
        proveedorId: d.proveedorId,
        unidad: d.unidad,
        medidas: { ...d.medidas },
        pesoKg: d.pesoKg,
        unidadesCaja: d.unidadesCaja ?? 1,
        precioFob: d.precioFob ?? 0,
        hts: d.hts.trim(),
        paisOrigen: d.paisOrigen,
        estado: "Borrador",
        etapa: "Proveedor",
        canal: "Formulario",
        creada: HOY,
        actualizada: HOY,
        esperaDesde: HOY,
        calculada: true,
        recordatorios: 0,
      };
      setFichas((x) => [f, ...x]);
      anota("Usted", `creó ${f.nombre} desde el formulario`, "info", id);
      dispara({ tipo: "crea", canal: "Formulario", cuantas: 1, sinEtiqueta: 0 });
      avisa(`Ficha ${id} creada, con pulgadas calculadas`);
      return id;
    },
    [anota, avisa, dispara],
  );

  const editaFicha: Ctx["editaFicha"] = useCallback(
    async (id, d) => {
      await espera(700);
      setFichas((x) =>
        x.map((f) =>
          f.id === id
            ? { ...f, nombre: d.nombre.trim(), proveedorId: d.proveedorId, categoria: d.categoria || f.categoria, material: d.material.trim(), unidad: d.unidad, medidas: { ...d.medidas }, pesoKg: d.pesoKg, unidadesCaja: d.unidadesCaja ?? f.unidadesCaja, precioFob: d.precioFob ?? f.precioFob, hts: d.hts.trim(), paisOrigen: d.paisOrigen, actualizada: HOY, calculada: true, sinRevisar: undefined }
            : f,
        ),
      );
      anota("Usted", `guardó cambios en ${d.nombre.trim()}`, "info", id);
      avisa(`Ficha ${id} guardada`);
    },
    [anota, avisa],
  );

  const borraFicha: Ctx["borraFicha"] = useCallback(
    async (id) => {
      await espera(650);
      const f = vivo.current.fichas.find((x) => x.id === id);
      setFichas((x) => x.filter((y) => y.id !== id));
      setDocs((x) => x.filter((y) => y.fichaId !== id));
      if (f) anota("Usted", `eliminó ${f.nombre}`, "alerta");
      avisa(`Ficha ${id} eliminada`, "info");
    },
    [anota, avisa],
  );

  const enviaARevision: Ctx["enviaARevision"] = useCallback(
    async (id) => {
      await espera(700);
      setFichas((x) => x.map((f) => (f.id === id ? { ...f, estado: "En revisión", etapa: "Compras", aprobadorId: "EQ1", esperaDesde: HOY, actualizada: HOY, observacion: undefined } : f)));
      const f = vivo.current.fichas.find((x) => x.id === id);
      if (f) anota("Usted", `envió ${f.nombre} a revisión de Compras`, "info", id);
      avisa("Enviada a Compras. Laura Méndez recibió el aviso");
    },
    [anota, avisa],
  );

  const aprueba: Ctx["aprueba"] = useCallback(
    async (id) => {
      await espera(850);
      const f = vivo.current.fichas.find((x) => x.id === id);
      if (!f) return { ok: false };
      if (f.etapa === "Calidad") {
        const faltan = faltantes(f, vivo.current.docs);
        if (faltan.length) {
          avisa(`No se puede aprobar: falta ${faltan.join(", ").toLowerCase()}`, "error");
          return { ok: false, faltan };
        }
        setFichas((x) => x.map((y) => (y.id === id ? { ...y, estado: "Aprobada", etapa: "Aprobada", aprobadorId: undefined, esperaDesde: HOY, actualizada: HOY } : y)));
        anota("Usted", `aprobó ${f.nombre}`, "ok", id);
        dispara({ tipo: "aprobada" });
        avisa(`${f.nombre} quedó aprobada`);
        return { ok: true };
      }
      setFichas((x) => x.map((y) => (y.id === id ? { ...y, etapa: "Calidad", aprobadorId: "EQ2", esperaDesde: HOY, actualizada: HOY, recordatorios: 0 } : y)));
      anota("Usted", `aprobó en Compras y pasó a Calidad ${f.nombre}`, "info", id);
      dispara({ tipo: "avanza" });
      avisa("Aprobada en Compras. Pasa a Calidad con Kevin Ortiz");
      return { ok: true };
    },
    [anota, avisa, dispara],
  );

  const observa: Ctx["observa"] = useCallback(
    async (id, texto) => {
      await espera(750);
      const f = vivo.current.fichas.find((x) => x.id === id);
      setFichas((x) => x.map((y) => (y.id === id ? { ...y, estado: "Observada", etapa: "Proveedor", aprobadorId: undefined, observacion: texto.trim(), esperaDesde: HOY, actualizada: HOY } : y)));
      if (f) {
        const p = PROVEEDORES.find((x) => x.id === f.proveedorId);
        anota("Usted", `devolvió ${f.nombre} a ${p?.nombre ?? "el proveedor"}`, "alerta", id);
        avisa(`Devuelta a ${p?.contacto ?? "el proveedor"} con su observación`, "info");
      }
      dispara({ tipo: "observada" });
    },
    [anota, avisa, dispara],
  );

  const reasigna: Ctx["reasigna"] = useCallback(
    async (id, personaId) => {
      await espera(500);
      setFichas((x) => x.map((y) => (y.id === id ? { ...y, aprobadorId: personaId, actualizada: HOY } : y)));
      const q = EQUIPO.find((e) => e.id === personaId);
      avisa(`Ahora la revisa ${q?.nombre ?? "otra persona"}`);
    },
    [avisa],
  );

  const recuerda: Ctx["recuerda"] = useCallback(
    async (id) => {
      await espera(600);
      const f = vivo.current.fichas.find((x) => x.id === id);
      setFichas((x) => x.map((y) => (y.id === id ? { ...y, recordatorios: y.recordatorios + 1 } : y)));
      const q = EQUIPO.find((e) => e.id === f?.aprobadorId);
      avisa(`Recordatorio enviado a ${q?.nombre ?? "quien aprueba"}`, "info");
    },
    [avisa],
  );

  const importa: Ctx["importa"] = useCallback(async () => {
    await espera(1700);
    const enTabla = vivo.current.donde === "tabla";
    const loteId = `LOTE-${ids.current.nlote++}`;
    const creadas: Ficha[] = [];
    const retenidas: Lote["retenidas"] = [];
    ARCHIVO.filas.forEach((row) => {
      const d: Datos = { nombre: row.nombre, proveedorId: ARCHIVO.proveedorId, categoria: row.categoria, material: row.material, unidad: "cm", medidas: { largo: row.largo, ancho: row.ancho, alto: row.alto }, pesoKg: row.pesoKg, unidadesCaja: row.unidadesCaja, precioFob: row.precioFob, hts: row.hts, paisOrigen: "Guatemala" };
      const motivos = motivosFila(d);
      if (enTabla && motivos.length) {
        retenidas.push({ fila: row.fila, sku: row.sku, nombre: row.nombre, motivos });
        return;
      }
      creadas.push({
        id: `FC-${ids.current.lote++}`,
        sku: row.sku,
        nombre: row.nombre,
        tipo: row.tipo,
        categoria: row.categoria,
        material: row.material,
        proveedorId: ARCHIVO.proveedorId,
        unidad: "cm",
        medidas: { largo: row.largo, ancho: row.ancho, alto: row.alto },
        pesoKg: row.pesoKg,
        unidadesCaja: row.unidadesCaja,
        precioFob: row.precioFob,
        hts: row.hts,
        paisOrigen: "Guatemala",
        estado: "En revisión",
        etapa: "Compras",
        aprobadorId: "EQ3",
        canal: "Excel",
        creada: HOY,
        actualizada: HOY,
        esperaDesde: HOY,
        calculada: enTabla,
        sinRevisar: !enTabla && motivos.length ? motivos : undefined,
        lote: loteId,
        recordatorios: 0,
      });
    });
    const lote: Lote = { id: loteId, archivo: ARCHIVO.nombre, proveedorId: ARCHIVO.proveedorId, donde: vivo.current.donde, creadas: creadas.map((c) => c.id), retenidas, cuando: ahora() };
    setFichas((x) => [...creadas, ...x]);
    setLotes((x) => [lote, ...x]);
    anota("Ixchel Tuy", `importó ${creadas.length} fichas desde ${ARCHIVO.nombre}`, enTabla ? "ok" : "alerta");
    dispara({ tipo: "importa", canal: "Excel", cuantas: creadas.length, sinEtiqueta: enTabla ? 0 : creadas.length });
    if (enTabla) avisa(`${creadas.length} fichas creadas con pulgadas. ${retenidas.length} filas quedaron para corregir`);
    else avisa(`${creadas.length} fichas creadas, ninguna con pulgadas`, "alerta");
    return lote;
  }, [anota, avisa, dispara]);

  const deshaceLote: Ctx["deshaceLote"] = useCallback(
    async (id) => {
      await espera(700);
      const lote = vivo.current.lotes.find((l) => l.id === id);
      if (!lote) return;
      setFichas((x) => x.filter((f) => f.lote !== id));
      setLotes((x) => x.filter((l) => l.id !== id));
      avisa(`Importación deshecha: ${lote.creadas.length} fichas retiradas`, "info");
    },
    [avisa],
  );

  const llegaCorreo: Ctx["llegaCorreo"] = useCallback(async () => {
    await espera(1100);
    const c = CORREOS[ids.current.correo++ % CORREOS.length];
    const enTabla = vivo.current.donde === "tabla";
    const t = TIPO[c.tipo];
    const p = PROVEEDORES.find((x) => x.id === c.proveedorId)!;
    const id = `FC-${ids.current.flujo++}`;
    const f: Ficha = {
      id,
      sku: `${p.prefijo}-${t.abrev}-${String(ids.current.flujo % 1000).padStart(3, "0")}`,
      nombre: c.nombre,
      tipo: c.tipo,
      categoria: t.categoria,
      material: t.material,
      proveedorId: p.id,
      unidad: "cm",
      medidas: { largo: c.largo, ancho: c.ancho, alto: c.alto },
      pesoKg: c.pesoKg,
      unidadesCaja: t.unidadesCaja,
      precioFob: t.fob,
      hts: t.hts,
      paisOrigen: p.pais,
      estado: "En revisión",
      etapa: "Compras",
      aprobadorId: "EQ1",
      canal: "Flujo",
      creada: HOY,
      actualizada: HOY,
      esperaDesde: HOY,
      calculada: enTabla,
      recordatorios: 0,
    };
    setFichas((x) => [f, ...x]);
    anota(c.de, `mandó por correo ${c.nombre}`, enTabla ? "info" : "alerta", id);
    dispara({ tipo: "correo", canal: "Flujo", cuantas: 1, sinEtiqueta: enTabla ? 0 : 1 });
    avisa(enTabla ? `Correo de ${c.de}: ficha ${id} creada con pulgadas` : `Correo de ${c.de}: ficha ${id} creada sin pulgadas`, enTabla ? "ok" : "alerta");
    return id;
  }, [anota, avisa, dispara]);

  const subeDoc: Ctx["subeDoc"] = useCallback(
    async (fichaId, tipo) => {
      await espera(1200);
      const f = vivo.current.fichas.find((x) => x.id === fichaId);
      const caduca = tipo === "Certificado de origen" || tipo === "Prueba de plomo y cadmio";
      const base = tipo.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ de | y /g, "-").replace(/\s+/g, "-");
      const nuevo: Documento = { id: `DOC-${ids.current.doc++}`, fichaId, tipo, archivo: `${(f?.sku ?? fichaId).toLowerCase()}-${base}-v2.${tipo === "Foto de producto" ? "jpg" : "pdf"}`, estado: "Vigente", vence: caduca ? sumaDias(HOY, 365) : undefined, subido: HOY, revisado: false };
      setDocs((x) => [nuevo, ...x.filter((d) => !(d.fichaId === fichaId && d.tipo === tipo))]);
      if (f) anota("Usted", `subió ${tipo.toLowerCase()} de ${f.nombre}`, "info", fichaId);
      avisa(`Se cargó ${tipo.toLowerCase()}`);
    },
    [anota, avisa],
  );

  const revisaDoc: Ctx["revisaDoc"] = useCallback(
    async (id) => {
      await espera(450);
      setDocs((x) => x.map((d) => (d.id === id ? { ...d, revisado: true } : d)));
      avisa("Documento marcado como revisado");
    },
    [avisa],
  );

  const guardaProveedor: Ctx["guardaProveedor"] = useCallback(
    async (p) => {
      await espera(750);
      if (p.id) {
        setProveedores((x) => x.map((y) => (y.id === p.id ? { ...y, ...p, id: y.id } : y)));
        avisa(`${p.nombre} actualizado`);
        return p.id;
      }
      const id = `PR${String(ids.current.prov++).padStart(2, "0")}`;
      setProveedores((x) => [...x, { ...p, id }]);
      anota("Usted", `dio de alta a ${p.nombre}`, "ok");
      avisa(`${p.nombre} dado de alta`);
      return id;
    },
    [anota, avisa],
  );

  const alternaProveedor: Ctx["alternaProveedor"] = useCallback(
    async (id) => {
      await espera(500);
      setProveedores((x) => x.map((y) => (y.id === id ? { ...y, activo: !y.activo } : y)));
      avisa("Estado del proveedor actualizado", "info");
    },
    [avisa],
  );

  const valor = useMemo<Ctx>(
    () => ({ fichas, docs, actividad, proveedores, lotes, donde, evento, toasts, avisa, cierraToast, setDonde, creaFicha, editaFicha, borraFicha, enviaARevision, aprueba, observa, reasigna, recuerda, importa, deshaceLote, llegaCorreo, subeDoc, revisaDoc, guardaProveedor, alternaProveedor }),
    [fichas, docs, actividad, proveedores, lotes, donde, evento, toasts, avisa, cierraToast, setDonde, creaFicha, editaFicha, borraFicha, enviaARevision, aprueba, observa, reasigna, recuerda, importa, deshaceLote, llegaCorreo, subeDoc, revisaDoc, guardaProveedor, alternaProveedor],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function usePortal() {
  const c = useContext(Contexto);
  if (!c) throw new Error("Falta el proveedor de datos");
  return c;
}

export const proveedorDe = (lista: Proveedor[], id: string) => lista.find((p) => p.id === id);
export const personaDe = (id?: string) => EQUIPO.find((e) => e.id === id);
export { calcula, docsRequeridos };
