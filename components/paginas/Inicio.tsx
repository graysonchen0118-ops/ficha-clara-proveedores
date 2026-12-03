"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, ClipboardCheck, FileWarning, Inbox, PackageSearch, Ruler } from "lucide-react";
import { personaDe, proveedorDe, usePortal } from "@/lib/store";
import { HOY, type Canal } from "@/lib/tipos";
import { dias, entero, fechaCorta, hora, pct, sumaDias } from "@/lib/util";
import { Avatar, IconoTono, Kpi, Revela, Inclina } from "../ui";
import { BarrasApiladas, Dona } from "../graficos";
import { Almacen3D } from "../three";
import { ChipEstado, Miniatura } from "../comunes";
import FichaDetalle from "../FichaDetalle";

const COLORES: Record<Canal, string> = { Formulario: "#1f6f8b", Excel: "#d9822b", Portal: "#5c8f6b", Flujo: "#8a6fb0" };

export default function Inicio() {
  const { fichas, docs, actividad, proveedores } = usePortal();
  const [abierta, setAbierta] = useState<string | null>(null);

  const m = useMemo(() => {
    const activas = fichas.length;
    const revision = fichas.filter((f) => f.estado === "En revisión");
    const compras = revision.filter((f) => f.etapa === "Compras").length;
    const calidad = revision.length - compras;
    const observadas = fichas.filter((f) => f.estado === "Observada").length;
    const aprobadasMes = fichas.filter((f) => f.estado === "Aprobada" && f.actualizada >= "2026-11-03").length;
    const sinPulgadas = fichas.filter((f) => !f.calculada).length;
    const porVencer = docs.filter((d) => d.estado === "Por vencer").length;
    const vencidos = docs.filter((d) => d.estado === "Vencido" || d.estado === "Falta").length;
    const largas = revision.filter((f) => dias(f.esperaDesde) > 7).length;
    const semanas = Array.from({ length: 8 }, (_, i) => {
      const fin = sumaDias(HOY, -7 * (7 - i));
      const ini = sumaDias(fin, -6);
      const v: Record<string, number> = {};
      fichas.forEach((f) => {
        if (f.creada >= ini && f.creada <= fin) v[f.canal] = (v[f.canal] ?? 0) + 1;
      });
      return { k: ini, t: fechaCorta(ini), v };
    });
    const espera = [...revision].sort((a, b) => (a.esperaDesde < b.esperaDesde ? -1 : a.esperaDesde > b.esperaDesde ? 1 : 0)).slice(0, 6);
    return { activas, revision: revision.length, compras, calidad, observadas, aprobadasMes, sinPulgadas, porVencer, vencidos, largas, semanas, espera, calc: (activas - sinPulgadas) / Math.max(1, activas) };
  }, [fichas, docs]);

  const estados = [
    { t: "Aprobadas", v: fichas.filter((f) => f.estado === "Aprobada").length, color: "#2f8f62" },
    { t: "En Compras", v: m.compras, color: "#1f6f8b" },
    { t: "En Calidad", v: m.calidad, color: "#5aa7c0" },
    { t: "Observadas", v: m.observadas, color: "#d9822b" },
    { t: "Borradores", v: fichas.filter((f) => f.estado === "Borrador").length, color: "#b9c2c4" },
  ];

  return (
    <div className="pagina inicio">
      <section className="hero">
        <div className="hero-3d">
          <Almacen3D />
        </div>
        <div className="hero-texto entra">
          <span className="hero-ojo">Portal de proveedores · temporada primavera 2027</span>
          <h1>Cada ficha llega completa, en pulgadas y aprobada.</h1>
          <p>Los talleres escriben en centímetros desde el formulario, una hoja de Excel, un correo o el portal. Las reglas viven en la tabla, así que el equipo en Estados Unidos recibe la misma ficha, entre por donde entre.</p>
          <div className="hero-cta">
            <Link href="/entradas" className="btn btn-pri grande">
              Probar una importación <ArrowRight size={18} />
            </Link>
            <Link href="/fichas" className="btn btn-claro grande">
              Ver las fichas
            </Link>
          </div>
          <div className="hero-datos">
            <span>
              <b>{pct(m.calc)}</b> con pulgadas calculadas
            </span>
            <span>
              <b>{m.revision}</b> en revisión
            </span>
            <span>
              <b>{proveedores.filter((p) => p.activo).length}</b> talleres activos
            </span>
          </div>
        </div>
      </section>

      <Revela>
        <div className="kpis">
          <Kpi etiqueta="Fichas" valor={entero(m.activas)} nota="en el portal" icono={<PackageSearch size={16} />} />
          <Kpi etiqueta="En revisión" valor={m.revision} nota={`Compras ${m.compras} · Calidad ${m.calidad}`} tono="acento" icono={<ClipboardCheck size={16} />} />
          <Kpi etiqueta="Observadas" valor={m.observadas} nota="esperan al proveedor" tono="alerta" icono={<AlertTriangle size={16} />} />
          <Kpi etiqueta="Aprobadas en 30 días" valor={m.aprobadasMes} nota="listas para catálogo" tono="ok" icono={<CheckCircle2 size={16} />} />
          <Kpi etiqueta="Sin pulgadas" valor={m.sinPulgadas} nota={m.sinPulgadas ? <Link href="/fichas?sin=1">Ver cuáles</Link> : "todas calculadas"} tono={m.sinPulgadas ? "error" : "ok"} icono={<Ruler size={16} />} />
          <Kpi etiqueta="Documentos" valor={m.vencidos} nota={`faltan o vencieron · ${m.porVencer} por vencer`} tono="alerta" icono={<FileWarning size={16} />} />
        </div>
      </Revela>

      <div className="rejilla dos">
        <Revela className="tarjeta">
          <div className="tarjeta-cab">
            <h2>Fichas que entraron, por semana</h2>
            <span className="leyenda">
              {(Object.keys(COLORES) as Canal[]).map((k) => (
                <span key={k}>
                  <i style={{ background: COLORES[k] }} />
                  {k === "Flujo" ? "Correo" : k}
                </span>
              ))}
            </span>
          </div>
          <BarrasApiladas grupos={m.semanas} series={(Object.keys(COLORES) as Canal[]).map((k) => ({ k, t: k === "Flujo" ? "Correo" : k, color: COLORES[k] }))} />
        </Revela>
        <Revela className="tarjeta" retraso={80}>
          <div className="tarjeta-cab">
            <h2>Estado de las fichas</h2>
          </div>
          <Dona partes={estados} centro={entero(fichas.length)} sub="fichas" />
        </Revela>
      </div>

      <div className="rejilla dos">
        <Revela className="tarjeta">
          <div className="tarjeta-cab">
            <h2>Esperan aprobación desde hace más tiempo</h2>
            <Link href="/aprobaciones" className="enlace">
              Ir a aprobaciones <ArrowRight size={14} />
            </Link>
          </div>
          {m.espera.length ? (
            <ul className="lista-espera">
              {m.espera.map((f, i) => {
                const q = personaDe(f.aprobadorId);
                const n = dias(f.esperaDesde);
                return (
                  <li key={f.id} style={{ animationDelay: `${i * 40}ms` }}>
                    <button type="button" onClick={() => setAbierta(f.id)}>
                      <Miniatura tipo={f.tipo} size={42} alt={f.nombre} />
                      <span className="le-texto">
                        <b>{f.nombre}</b>
                        <small>{proveedorDe(proveedores, f.proveedorId)?.nombre}</small>
                      </span>
                      <ChipEstado estado={f.estado} etapa={f.etapa} />
                      <span className={`dias ${n > 7 ? "largo" : ""}`}>{n === 0 ? "hoy" : `${n} d`}</span>
                      {q ? <Avatar foto={q.foto} nombre={q.nombre} size={28} /> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="vacio">
              <Inbox size={20} />
              <b>Nada esperando</b>
              <p>Todas las fichas en revisión ya tienen respuesta.</p>
            </div>
          )}
        </Revela>
        <Revela className="tarjeta" retraso={80}>
          <div className="tarjeta-cab">
            <h2>Actividad reciente</h2>
          </div>
          <ul className="actividad">
            {actividad.slice(0, 7).map((a) => (
              <li key={a.id} className={`t-${a.tono}`}>
                <IconoTono tono={a.tono} size={16} />
                <span>
                  <b>{a.quien}</b> {a.texto}
                  <small>
                    {a.cuando.slice(0, 10) === HOY ? `hoy ${hora(a.cuando)}` : `${fechaCorta(a.cuando)} ${hora(a.cuando)}`}
                  </small>
                </span>
              </li>
            ))}
          </ul>
        </Revela>
      </div>

      <Revela className="talleres">
        <div className="tarjeta-cab">
          <h2>Talleres que más cargan</h2>
          <Link href="/proveedores" className="enlace">
            Ver proveedores <ArrowRight size={14} />
          </Link>
        </div>
        <div className="talleres-grid">
          {proveedores
            .filter((p) => p.activo)
            .map((p) => ({ p, n: fichas.filter((f) => f.proveedorId === p.id).length }))
            .sort((a, b) => b.n - a.n)
            .slice(0, 4)
            .map(({ p, n }) => (
              <Inclina key={p.id} className="taller-card">
                <Avatar foto={p.foto} nombre={p.contacto} size={52} />
                <b>{p.nombre}</b>
                <small>
                  {p.ciudad}, {p.pais}
                </small>
                <span>{n} fichas</span>
              </Inclina>
            ))}
        </div>
      </Revela>
      <FichaDetalle id={abierta} onCerrar={() => setAbierta(null)} />
    </div>
  );
}
