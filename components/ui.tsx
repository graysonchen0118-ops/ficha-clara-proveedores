"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, CircleX, Info, LoaderCircle, UserRound, X } from "lucide-react";
import { usePortal } from "@/lib/store";
import { urlFoto, FOTOS, type ClaveFoto } from "@/lib/fotos";
import type { Tono } from "@/lib/tipos";

export function IconoTono({ tono, size = 16 }: { tono: Tono; size?: number }) {
  if (tono === "ok") return <CheckCircle2 size={size} aria-hidden="true" />;
  if (tono === "alerta") return <AlertTriangle size={size} aria-hidden="true" />;
  if (tono === "error") return <CircleX size={size} aria-hidden="true" />;
  return <Info size={size} aria-hidden="true" />;
}

export function Chip({ tono = "info", children, icono = true }: { tono?: Tono | "neutro"; children: React.ReactNode; icono?: boolean }) {
  return (
    <span className={`chip c-${tono}`}>
      {icono && tono !== "neutro" ? <IconoTono tono={tono} size={13} /> : null}
      {children}
    </span>
  );
}

export function Toasts() {
  const { toasts, cierraToast } = usePortal();
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast t-${t.tono}`} role="status">
          <IconoTono tono={t.tono} size={18} />
          <span>{t.texto}</span>
          <button type="button" aria-label="Cerrar aviso" onClick={() => cierraToast(t.id)}>
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

export function Skel({ w = "100%", h = 14, r = 8 }: { w?: string | number; h?: number; r?: number }) {
  return <span className="skel" style={{ width: w, height: h, borderRadius: r }} />;
}

/** Botón que muestra su propia espera mientras termina la acción. */
export function Boton({ alHacer, children, className = "", disabled, title, type = "button" }: { alHacer?: () => void | Promise<void>; children: React.ReactNode; className?: string; disabled?: boolean; title?: string; type?: "button" | "submit" }) {
  const [ocupado, setOcupado] = useState(false);
  const vivo = useRef(true);
  useEffect(() => {
    vivo.current = true;
    return () => {
      vivo.current = false;
    };
  }, []);
  return (
    <button
      type={type}
      title={title}
      className={`btn ${className}`}
      disabled={disabled || ocupado}
      aria-busy={ocupado}
      onClick={async () => {
        if (!alHacer) return;
        setOcupado(true);
        try {
          await alHacer();
        } finally {
          if (vivo.current) setOcupado(false);
        }
      }}
    >
      {ocupado ? <LoaderCircle size={16} className="gira" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

function useMontado() {
  const [listo, setListo] = useState(false);
  useEffect(() => setListo(true), []);
  return listo;
}

/** Ventana montada en el body: nunca queda atrapada debajo de la cabecera. */
export function Modal({ abierto, titulo, onCerrar, children, ancho = 600 }: { abierto: boolean; titulo: string; onCerrar: () => void; children: React.ReactNode; ancho?: number }) {
  const listo = useMontado();
  const caja = useRef<HTMLDivElement>(null);
  const cerrar = useRef(onCerrar);
  cerrar.current = onCerrar;
  useEffect(() => {
    if (!abierto) return;
    const antes = document.activeElement as HTMLElement | null;
    const esc = (ev: KeyboardEvent) => ev.key === "Escape" && cerrar.current();
    window.addEventListener("keydown", esc);
    caja.current?.focus();
    return () => {
      window.removeEventListener("keydown", esc);
      antes?.focus?.();
    };
  }, [abierto]);
  if (!listo || !abierto) return null;
  return createPortal(
    <div className="modal-fondo" onMouseDown={(ev) => ev.target === ev.currentTarget && onCerrar()}>
      <div ref={caja} tabIndex={-1} className="modal" role="dialog" aria-modal="true" aria-label={titulo} style={{ maxWidth: ancho }}>
        <div className="modal-cab">
          <h3>{titulo}</h3>
          <button type="button" className="btn-icono" aria-label="Cerrar" onClick={onCerrar}>
            <X size={18} />
          </button>
        </div>
        <div className="modal-cuerpo">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function Campo({ etiqueta, error, ayuda, children }: { etiqueta: string; error?: string; ayuda?: string; children: (id: string, describe: string | undefined) => React.ReactNode }) {
  const id = useId();
  const d = error || ayuda ? `${id}-d` : undefined;
  return (
    <div className={`campo ${error ? "con-error" : ""}`}>
      <label htmlFor={id}>{etiqueta}</label>
      {children(id, d)}
      {error ? (
        <p id={d} className="campo-error" role="alert">
          {error}
        </p>
      ) : ayuda ? (
        <p id={d} className="campo-ayuda">
          {ayuda}
        </p>
      ) : null}
    </div>
  );
}

/** Opciones grandes, cómodas para el pulgar. */
export function Opciones<T extends string>({ etiqueta, valor, opciones, alElegir, columnas = 180 }: { etiqueta: string; valor: T | ""; opciones: { v: T; t: string; s?: string }[]; alElegir: (v: T) => void; columnas?: number }) {
  return (
    <div className="campo">
      <span className="campo-titulo">{etiqueta}</span>
      <div className="opciones" role="radiogroup" aria-label={etiqueta} style={{ gridTemplateColumns: `repeat(auto-fit,minmax(min(100%,${columnas}px),1fr))` }}>
        {opciones.map((o) => (
          <button key={o.v} type="button" role="radio" aria-checked={valor === o.v} className={`opcion ${valor === o.v ? "activa" : ""}`} onClick={() => alElegir(o.v)}>
            <b>{o.t}</b>
            {o.s ? <small>{o.s}</small> : null}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Foto({ k, w, h, className = "", prioridad = false, alt }: { k: ClaveFoto; w: number; h: number; className?: string; prioridad?: boolean; alt?: string }) {
  return (
    <img
      src={urlFoto(k, w, h)}
      srcSet={`${urlFoto(k, Math.round(w / 2), Math.round(h / 2))} ${Math.round(w / 2)}w, ${urlFoto(k, w, h)} ${w}w`}
      sizes={`(max-width: 700px) 100vw, ${Math.round(w * 0.6)}px`}
      width={w}
      height={h}
      alt={alt ?? FOTOS[k].alt}
      loading={prioridad ? "eager" : "lazy"}
      decoding="async"
      className={`foto ${className}`}
    />
  );
}

/** Inclinación en perspectiva bajo el puntero, con una luz que lo sigue. Solo para tarjetas y fotos. */
export function Inclina({ children, className = "", max = 6 }: { children: React.ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      className={`inclina ${className}`}
      onPointerMove={(ev) => {
        const el = ref.current;
        if (!el || ev.pointerType === "touch") return;
        const r = el.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width - 0.5;
        const y = (ev.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${x * max}deg) rotateX(${-y * max}deg) translateY(-3px)`;
        el.style.setProperty("--lx", `${(x + 0.5) * 100}%`);
        el.style.setProperty("--ly", `${(y + 0.5) * 100}%`);
      }}
      onPointerLeave={() => {
        if (ref.current) ref.current.style.transform = "";
      }}
    >
      {children}
    </div>
  );
}

export function Revela({ children, className = "", retraso = 0, id }: { children: React.ReactNode; className?: string; retraso?: number; id?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es[0]?.isIntersecting) {
          setVisto(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -7% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} id={id} className={`revela ${visto ? "visto" : ""} ${className}`} style={{ transitionDelay: `${retraso}ms` }}>
      {children}
    </div>
  );
}

export function Vacio({ titulo, texto, children }: { titulo: string; texto: string; children?: React.ReactNode }) {
  return (
    <div className="vacio">
      <b>{titulo}</b>
      <p>{texto}</p>
      {children}
    </div>
  );
}

export function Paginas({ pagina, total, alIr }: { pagina: number; total: number; alIr: (n: number) => void }) {
  if (total <= 1) return null;
  return (
    <nav className="paginas" aria-label="Páginas">
      <button type="button" className="btn-icono" aria-label="Página anterior" disabled={pagina === 1} onClick={() => alIr(pagina - 1)}>
        <ChevronLeft size={18} />
      </button>
      <span>
        Página {pagina} de {total}
      </span>
      <button type="button" className="btn-icono" aria-label="Página siguiente" disabled={pagina === total} onClick={() => alIr(pagina + 1)}>
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}

export function Interruptor({ activo, alCambiar, etiqueta, disabled }: { activo: boolean; alCambiar: () => void; etiqueta: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={activo} aria-label={etiqueta} disabled={disabled} className={`interruptor ${activo ? "si" : ""}`} onClick={alCambiar}>
      <span />
    </button>
  );
}

/** Panel lateral montado en el body, para el detalle de un registro. */
export function Gaveta({ abierta, titulo, onCerrar, children, pie }: { abierta: boolean; titulo: string; onCerrar: () => void; children: React.ReactNode; pie?: React.ReactNode }) {
  const listo = useMontado();
  const cerrar = useRef(onCerrar);
  cerrar.current = onCerrar;
  useEffect(() => {
    if (!abierta) return;
    const esc = (ev: KeyboardEvent) => ev.key === "Escape" && cerrar.current();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [abierta]);
  if (!listo) return null;
  return createPortal(
    <div className={`gaveta-capa ${abierta ? "abierta" : ""}`} aria-hidden={!abierta}>
      <div className="gaveta-fondo" onClick={onCerrar} />
      <aside className="gaveta" role="dialog" aria-modal="true" aria-label={titulo}>
        <div className="gaveta-cab">
          <h3>{titulo}</h3>
          <button type="button" className="btn-icono" aria-label="Cerrar" onClick={onCerrar}>
            <X size={18} />
          </button>
        </div>
        <div className="gaveta-cuerpo">{abierta ? children : null}</div>
        {abierta && pie ? <div className="gaveta-pie">{pie}</div> : null}
      </aside>
    </div>,
    document.body,
  );
}

/** Foto de la persona si la hay; si no, un ícono neutro. */
export function Avatar({ foto, nombre, size = 40 }: { foto?: string; nombre: string; size?: number }) {
  if (foto && foto in FOTOS)
    return <img className="avatar" src={urlFoto(foto as ClaveFoto, size * 2, size * 2)} width={size} height={size} alt={`Foto de ${nombre}`} loading="lazy" decoding="async" style={{ width: size, height: size }} />;
  return (
    <span className="avatar avatar-icono" style={{ width: size, height: size }} aria-hidden="true">
      <UserRound size={Math.round(size * 0.5)} />
    </span>
  );
}

export function Kpi({ etiqueta, valor, nota, tono, icono }: { etiqueta: string; valor: React.ReactNode; nota?: React.ReactNode; tono?: Tono | "acento"; icono?: React.ReactNode }) {
  return (
    <div className={`kpi ${tono ? `k-${tono}` : ""}`}>
      <span className="kpi-et">
        {icono}
        {etiqueta}
      </span>
      <b className="kpi-v">{valor}</b>
      {nota ? <span className="kpi-n">{nota}</span> : null}
    </div>
  );
}
