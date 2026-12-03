"use client";

import { useMemo, useState } from "react";
import { BellRing, Check, CornerUpLeft, FileWarning, Upload } from "lucide-react";
import { personaDe, proveedorDe, usePortal } from "@/lib/store";
import { EQUIPO } from "@/lib/mock/catalogo";
import { docsRequeridos, faltantes } from "@/lib/reglas";
import type { Etapa, TipoDoc } from "@/lib/tipos";
import { dias } from "@/lib/util";
import { Avatar, Boton, Campo, Modal, Paginas, Vacio } from "../ui";
import { CabeceraPagina, ChipEstado, Etapas, Miniatura } from "../comunes";
import { Tarima3D } from "../three";
import FichaDetalle from "../FichaDetalle";

const POR_PAGINA = 6;

export default function Aprobaciones() {
  const { fichas, docs, proveedores, evento, aprueba, observa, reasigna, recuerda, subeDoc } = usePortal();
  const [etapa, setEtapa] = useState<Etapa | "">("");
  const [quien, setQuien] = useState("");
  const [pagina, setPagina] = useState(1);
  const [devolver, setDevolver] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const [errTexto, setErrTexto] = useState("");
  const [abierta, setAbierta] = useState<string | null>(null);
  const [bloqueo, setBloqueo] = useState<Record<string, TipoDoc[]>>({});

  const cola = useMemo(
    () =>
      fichas
        .filter((f) => f.estado === "En revisión" && (!etapa || f.etapa === etapa) && (!quien || f.aprobadorId === quien))
        .sort((a, b) => (a.esperaDesde < b.esperaDesde ? -1 : a.esperaDesde > b.esperaDesde ? 1 : a.id < b.id ? -1 : 1)),
    [fichas, etapa, quien],
  );
  const total = Math.max(1, Math.ceil(cola.length / POR_PAGINA));
  const pag = Math.min(pagina, total);
  const vista = cola.slice((pag - 1) * POR_PAGINA, pag * POR_PAGINA);
  const nCompras = fichas.filter((f) => f.estado === "En revisión" && f.etapa === "Compras").length;
  const nCalidad = fichas.filter((f) => f.estado === "En revisión" && f.etapa === "Calidad").length;
  const nObs = fichas.filter((f) => f.estado === "Observada").length;
  const fichaDev = fichas.find((f) => f.id === devolver);

  return (
    <div className="pagina">
      <CabeceraPagina titulo="Aprobaciones" sub="Compras revisa precio y datos; Calidad revisa documentos y muestra. Cada ficha llega a la persona que le toca." />

      <div className="rejilla aprob-top">
        <div className="escena-marco tarima-3d">
          <Tarima3D evento={evento} />
        </div>
        <div className="tarjeta resumen-aprob">
          <div className="resumen-n">
            <button type="button" className={etapa === "Compras" ? "activo" : ""} onClick={() => { setEtapa(etapa === "Compras" ? "" : "Compras"); setPagina(1); }}>
              <b>{nCompras}</b>
              <small>en Compras</small>
            </button>
            <button type="button" className={etapa === "Calidad" ? "activo" : ""} onClick={() => { setEtapa(etapa === "Calidad" ? "" : "Calidad"); setPagina(1); }}>
              <b>{nCalidad}</b>
              <small>en Calidad</small>
            </button>
            <span>
              <b>{nObs}</b>
              <small>con el proveedor</small>
            </span>
          </div>
          <label className="campo">
            <span className="campo-titulo">Ver la bandeja de</span>
            <select value={quien} onChange={(e) => { setQuien(e.target.value); setPagina(1); }}>
              <option value="">Todo el equipo</option>
              {EQUIPO.filter((p) => p.area === "Compras" || p.area === "Calidad").map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre} ({p.area})
                </option>
              ))}
            </select>
          </label>
          <p className="nota">Para aprobar en Calidad, la ficha tiene que tener sus documentos al día.</p>
        </div>
      </div>

      {vista.length ? (
        <ul className="cola">
          {vista.map((f, i) => {
            const q = personaDe(f.aprobadorId);
            const n = dias(f.esperaDesde);
            const req = docsRequeridos(f);
            const falta = faltantes(f, docs);
            const bloq = bloqueo[f.id];
            return (
              <li key={f.id} className="tarjeta cola-item" style={{ animationDelay: `${i * 40}ms` }}>
                <div className="cola-cab">
                  <button type="button" className="cola-prod" onClick={() => setAbierta(f.id)}>
                    <Miniatura tipo={f.tipo} size={56} alt={f.nombre} />
                    <span>
                      <b>{f.nombre}</b>
                      <small>
                        {proveedorDe(proveedores, f.proveedorId)?.nombre} · {f.sku}
                      </small>
                    </span>
                  </button>
                  <div className="cola-chips">
                    <ChipEstado estado={f.estado} etapa={f.etapa} />
                    <span className={`dias ${n > 7 ? "largo" : ""}`}>{n === 0 ? "Entró hoy" : `Espera hace ${n} ${n === 1 ? "día" : "días"}`}</span>
                    {f.recordatorios ? <span className="dias">{f.recordatorios} {f.recordatorios === 1 ? "recordatorio" : "recordatorios"}</span> : null}
                  </div>
                </div>
                <Etapas f={f} />
                <div className="cola-cuerpo">
                  <label className="aprobador">
                    {q ? <Avatar foto={q.foto} nombre={q.nombre} size={30} /> : null}
                    <select aria-label={`Quién revisa ${f.nombre}`} value={f.aprobadorId ?? ""} onChange={(e) => reasigna(f.id, e.target.value)}>
                      {EQUIPO.filter((p) => p.area === f.etapa).map((p) => (
                        <option key={p.id} value={p.id}>
                          Revisa {p.nombre}
                        </option>
                      ))}
                    </select>
                  </label>
                  {f.etapa === "Calidad" ? (
                    <span className={`docs-estado ${falta.length ? "mal" : "ok"}`}>
                      <FileWarning size={15} /> Documentos {req.length - falta.length} de {req.length}
                    </span>
                  ) : null}
                  <div className="cola-acciones">
                    <Boton className="btn-texto" alHacer={() => recuerda(f.id)} title="Mandar un recordatorio">
                      <BellRing size={15} /> Recordar
                    </Boton>
                    <button type="button" className="btn btn-sec" onClick={() => { setDevolver(f.id); setTexto(""); setErrTexto(""); }}>
                      <CornerUpLeft size={15} /> Devolver
                    </button>
                    <Boton
                      className="btn-pri"
                      alHacer={async () => {
                        const r = await aprueba(f.id);
                        setBloqueo((b) => {
                          const n2 = { ...b };
                          if (!r.ok && r.faltan) n2[f.id] = r.faltan;
                          else delete n2[f.id];
                          return n2;
                        });
                      }}
                    >
                      <Check size={15} /> {f.etapa === "Calidad" ? "Aprobar" : "Aprobar y pasar a Calidad"}
                    </Boton>
                  </div>
                </div>
                {bloq && bloq.length ? (
                  <div className="aviso aviso-error bloqueo" role="alert">
                    <span>No se aprobó: falta {bloq.join(", ").toLowerCase()}.</span>
                    {bloq.map((t) => (
                      <Boton key={t} className="btn-sec btn-chico" alHacer={async () => { await subeDoc(f.id, t); setBloqueo((b) => ({ ...b, [f.id]: (b[f.id] ?? []).filter((x) => x !== t) })); }}>
                        <Upload size={14} /> Subir {t.toLowerCase()}
                      </Boton>
                    ))}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="tarjeta">
          <Vacio titulo="Bandeja vacía" texto="No hay fichas esperando con ese filtro." />
        </div>
      )}
      <Paginas pagina={pag} total={total} alIr={setPagina} />

      <Modal abierto={!!devolver} titulo="Devolver al proveedor" onCerrar={() => setDevolver(null)} ancho={520}>
        <p className="texto">
          <b>{fichaDev?.nombre}</b> vuelve a {fichaDev ? proveedorDe(proveedores, fichaDev.proveedorId)?.contacto : "el proveedor"} con su observación.
        </p>
        <Campo etiqueta="Qué tiene que corregir" error={errTexto} ayuda="El proveedor lo lee tal cual, en su correo y en el portal">
          {(id, d) => (
            <textarea
              id={id}
              aria-describedby={d}
              rows={4}
              value={texto}
              onChange={(e) => {
                setTexto(e.target.value);
                if (errTexto) setErrTexto("");
              }}
              placeholder="Ej.: La foto muestra otro color que el de la ficha."
            />
          )}
        </Campo>
        <div className="modal-pie">
          <button type="button" className="btn btn-sec" onClick={() => setDevolver(null)}>
            Cancelar
          </button>
          <Boton
            className="btn-pri"
            alHacer={async () => {
              if (texto.trim().length < 10) {
                setErrTexto("Escriba al menos una frase para que el proveedor sepa qué cambiar");
                return;
              }
              if (devolver) await observa(devolver, texto);
              setDevolver(null);
            }}
          >
            Devolver con la observación
          </Boton>
        </div>
      </Modal>
      <FichaDetalle id={abierta} onCerrar={() => setAbierta(null)} />
    </div>
  );
}
