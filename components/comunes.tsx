"use client";

import { Check, CircleDashed } from "lucide-react";
import { FOTOS, urlFoto, type ClaveFoto } from "@/lib/fotos";
import type { Canal, Estado, EstadoDoc, Etapa, Ficha } from "@/lib/tipos";
import { ETAPAS } from "@/lib/tipos";
import { Chip } from "./ui";

export const fotoDe = (tipo: string): ClaveFoto => (tipo in FOTOS ? (tipo as ClaveFoto) : "almacen");

export function Miniatura({ tipo, size = 44, alt }: { tipo: string; size?: number; alt: string }) {
  const k = fotoDe(tipo);
  return <img className="mini" src={urlFoto(k, size * 2, size * 2)} width={size} height={size} alt={alt} loading="lazy" decoding="async" style={{ width: size, height: size }} />;
}

export function ChipEstado({ estado, etapa }: { estado: Estado; etapa?: Etapa }) {
  if (estado === "Aprobada") return <Chip tono="ok">Aprobada</Chip>;
  if (estado === "Observada") return <Chip tono="alerta">Observada</Chip>;
  if (estado === "Borrador") return <Chip tono="neutro">Borrador</Chip>;
  return <Chip tono="info">{etapa === "Calidad" ? "En Calidad" : "En Compras"}</Chip>;
}

export function ChipDoc({ estado }: { estado: EstadoDoc }) {
  if (estado === "Vigente") return <Chip tono="ok">Vigente</Chip>;
  if (estado === "Por vencer") return <Chip tono="alerta">Por vencer</Chip>;
  if (estado === "Vencido") return <Chip tono="error">Vencido</Chip>;
  return <Chip tono="error">Falta</Chip>;
}

export const nombreCanal: Record<Canal, string> = { Formulario: "Formulario", Excel: "Excel", Flujo: "Correo (flujo)", Portal: "Portal" };

export function ChipCanal({ canal }: { canal: Canal }) {
  return <span className={`canal canal-${canal.toLowerCase()}`}>{nombreCanal[canal]}</span>;
}

/** Barra de etapas de la ficha: del proveedor a aprobada. */
export function Etapas({ f }: { f: Pick<Ficha, "etapa" | "estado"> }) {
  const idx = ETAPAS.indexOf(f.etapa);
  return (
    <ol className="etapas" aria-label="Etapas de la ficha">
      {ETAPAS.map((e, i) => {
        const hecho = f.estado === "Aprobada" || i < idx;
        const ahora = i === idx && f.estado !== "Aprobada";
        return (
          <li key={e} className={`${hecho ? "hecho" : ""} ${ahora ? "ahora" : ""} ${ahora && f.estado === "Observada" ? "obs" : ""}`}>
            <span className="etapa-punto">{hecho ? <Check size={13} strokeWidth={3} /> : <CircleDashed size={13} />}</span>
            <span>{e === "Proveedor" ? (f.estado === "Observada" ? "Con el proveedor" : "Proveedor") : e}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function medidasTexto(m: { largo: number | null; ancho: number | null; alto: number | null }, u: string) {
  const v = (n: number | null) => (n == null ? "?" : String(Math.round(n * 100) / 100));
  return `${v(m.largo)} x ${v(m.ancho)} x ${v(m.alto)} ${u}`;
}

export function CabeceraPagina({ titulo, sub, children, foto }: { titulo: string; sub: string; children?: React.ReactNode; foto?: ClaveFoto }) {
  return (
    <section className={`cab-pagina ${foto ? "con-foto" : ""}`}>
      {foto ? (
        <div className="cab-foto capa-lenta" aria-hidden="true">
          <img src={urlFoto(foto, 1400, 520)} alt="" width={1400} height={520} />
        </div>
      ) : null}
      <div className="cab-texto">
        <h1>{titulo}</h1>
        <p>{sub}</p>
      </div>
      {children ? <div className="cab-acciones">{children}</div> : null}
    </section>
  );
}
