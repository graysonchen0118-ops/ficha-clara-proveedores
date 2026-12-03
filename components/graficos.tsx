"use client";

import { useState } from "react";

export interface Serie {
  k: string;
  t: string;
  color: string;
}

/** Barras apiladas por semana, con detalle al pasar o tocar. */
export function BarrasApiladas({ grupos, series, alto = 210 }: { grupos: { k: string; t: string; v: Record<string, number> }[]; series: Serie[]; alto?: number }) {
  const max = Math.max(1, ...grupos.map((g) => series.reduce((s, x) => s + (g.v[x.k] ?? 0), 0)));
  const [sel, setSel] = useState<string | null>(null);
  const actual = grupos.find((g) => g.k === sel) ?? grupos[grupos.length - 1];
  return (
    <div className="barras">
      <div className="barras-area" style={{ height: alto }}>
        {grupos.map((g, i) => {
          const total = series.reduce((s, x) => s + (g.v[x.k] ?? 0), 0);
          return (
            <button
              key={g.k}
              type="button"
              className={`barras-col ${actual.k === g.k ? "sel" : ""}`}
              onMouseEnter={() => setSel(g.k)}
              onFocus={() => setSel(g.k)}
              onClick={() => setSel(g.k)}
              aria-label={`${g.t}: ${total} fichas`}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <span className="barras-pila" style={{ height: `${(total / max) * 100}%` }}>
                {series.map((x) => (g.v[x.k] ? <span key={x.k} style={{ flexGrow: g.v[x.k], background: x.color }} /> : null))}
              </span>
              <small>{g.t}</small>
            </button>
          );
        })}
      </div>
      <div className="barras-detalle">
        <b>{actual.t}</b>
        {series.map((x) => (
          <span key={x.k}>
            <i style={{ background: x.color }} />
            {x.t} <b>{actual.v[x.k] ?? 0}</b>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Dona hecha con un degradado cónico. */
export function Dona({ partes, centro, sub }: { partes: { t: string; v: number; color: string }[]; centro: string; sub: string }) {
  const total = Math.max(1, partes.reduce((s, p) => s + p.v, 0));
  let acum = 0;
  const pasos = partes
    .map((p) => {
      const a = (acum / total) * 360;
      acum += p.v;
      const b = (acum / total) * 360;
      return `${p.color} ${a}deg ${b}deg`;
    })
    .join(", ");
  return (
    <div className="dona-caja">
      <div className="dona" style={{ background: `conic-gradient(${pasos})` }} role="img" aria-label={partes.map((p) => `${p.t}: ${p.v}`).join(", ")}>
        <div className="dona-centro">
          <b>{centro}</b>
          <small>{sub}</small>
        </div>
      </div>
      <ul className="dona-leyenda">
        {partes.map((p) => (
          <li key={p.t}>
            <i style={{ background: p.color }} />
            <span>{p.t}</span>
            <b>{p.v}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
