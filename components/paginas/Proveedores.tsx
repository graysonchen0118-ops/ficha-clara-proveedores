"use client";

import { useMemo, useState } from "react";
import { Mail, MapPin, Pencil, Phone, Plus, Power, Search } from "lucide-react";
import { usePortal } from "@/lib/store";
import { PAISES } from "@/lib/mock/catalogo";
import type { Proveedor } from "@/lib/tipos";
import { fecha, pct, sinTildes } from "@/lib/util";
import { Avatar, Boton, Campo, Gaveta, Inclina, Modal, Vacio } from "../ui";
import { CabeceraPagina, ChipEstado, Miniatura } from "../comunes";
import FichaDetalle from "../FichaDetalle";

type Borrador = Omit<Proveedor, "id"> & { id?: string };
const nuevo = (): Borrador => ({ nombre: "", oficio: "", ciudad: "", pais: "", contacto: "", cargo: "", foto: "", correo: "", telefono: "", desde: "2026-12-03", activo: true, taller: "taller" });

export default function Proveedores() {
  const { proveedores, fichas, guardaProveedor, alternaProveedor } = usePortal();
  const [q, setQ] = useState("");
  const [pais, setPais] = useState("");
  const [ver, setVer] = useState<string | null>(null);
  const [form, setForm] = useState<Borrador | null>(null);
  const [err, setErr] = useState<Record<string, string>>({});
  const [ficha, setFicha] = useState<string | null>(null);

  const lista = useMemo(() => {
    const k = sinTildes(q.trim());
    return proveedores.filter((p) => (!pais || p.pais === pais) && (!k || sinTildes(`${p.nombre} ${p.contacto} ${p.ciudad} ${p.oficio}`).includes(k)));
  }, [proveedores, q, pais]);
  const sel = proveedores.find((p) => p.id === ver) ?? null;
  const suyas = sel ? fichas.filter((f) => f.proveedorId === sel.id) : [];

  const guardar = async () => {
    if (!form) return;
    const e: Record<string, string> = {};
    if (!form.nombre.trim()) e.nombre = "Escriba el nombre del taller";
    if (!form.contacto.trim()) e.contacto = "Escriba quién es el contacto";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo.trim())) e.correo = "Revise el correo";
    if (!form.pais) e.pais = "Elija el país";
    setErr(e);
    if (Object.keys(e).length) return;
    const id = await guardaProveedor({ ...form, nombre: form.nombre.trim(), contacto: form.contacto.trim(), correo: form.correo.trim() });
    setForm(null);
    setVer(id);
  };
  const pon = (k: keyof Borrador, v: string) => {
    setForm((f) => (f ? { ...f, [k]: v } : f));
    if (err[k]) setErr((x) => ({ ...x, [k]: "" }));
  };

  return (
    <div className="pagina">
      <CabeceraPagina titulo="Proveedores" sub={`${proveedores.filter((p) => p.activo).length} talleres activos en ${new Set(proveedores.map((p) => p.pais)).size} países. Cada uno mide en su unidad; el portal hace el resto.`} foto="taller">
        <button type="button" className="btn btn-pri" onClick={() => { setForm(nuevo()); setErr({}); }}>
          <Plus size={18} /> Nuevo proveedor
        </button>
      </CabeceraPagina>
      <div className="herramientas">
        <label className="buscar">
          <Search size={16} aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Taller, contacto, ciudad u oficio" aria-label="Buscar proveedores" />
        </label>
        <select aria-label="País" value={pais} onChange={(e) => setPais(e.target.value)}>
          <option value="">Todos los países</option>
          {PAISES.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </div>
      {lista.length ? (
        <div className="prov-grid">
          {lista.map((p, i) => {
            const fs = fichas.filter((f) => f.proveedorId === p.id);
            const ok = fs.filter((f) => f.estado === "Aprobada").length;
            return (
              <Inclina key={p.id} className={`prov-card ${p.activo ? "" : "inactivo"}`}>
                <button type="button" onClick={() => setVer(p.id)} style={{ animationDelay: `${i * 30}ms` }}>
                  <span className="prov-top">
                    <Avatar foto={p.foto || undefined} nombre={p.contacto} size={54} />
                    <span>
                      <b>{p.nombre}</b>
                      <small>{p.oficio}</small>
                    </span>
                  </span>
                  <span className="prov-lugar">
                    <MapPin size={14} /> {p.ciudad}, {p.pais}
                  </span>
                  <span className="prov-datos">
                    <span>
                      <b>{fs.length}</b> fichas
                    </span>
                    <span>
                      <b>{pct(ok / Math.max(1, fs.length))}</b> aprobadas
                    </span>
                    <span className={`unidad-chip ${fs[0]?.unidad === "in" ? "in" : ""}`}>Mide en {fs[0]?.unidad === "in" ? "pulgadas" : "centímetros"}</span>
                  </span>
                  {!p.activo ? <span className="chip c-neutro">Inactivo</span> : null}
                </button>
              </Inclina>
            );
          })}
        </div>
      ) : (
        <div className="tarjeta">
          <Vacio titulo="Ningún proveedor coincide" texto="Pruebe con otro nombre o país." />
        </div>
      )}

      <Gaveta
        abierta={!!sel}
        titulo={sel?.nombre ?? "Proveedor"}
        onCerrar={() => setVer(null)}
        pie={
          sel ? (
            <>
              <Boton className="btn-sec" alHacer={() => alternaProveedor(sel.id)}>
                <Power size={16} /> {sel.activo ? "Desactivar" : "Activar"}
              </Boton>
              <button type="button" className="btn btn-pri" onClick={() => { setForm({ ...sel }); setErr({}); }}>
                <Pencil size={16} /> Editar
              </button>
            </>
          ) : null
        }
      >
        {sel ? (
          <div className="detalle">
            <div className="detalle-cab">
              <Avatar foto={sel.foto || undefined} nombre={sel.contacto} size={72} />
              <div>
                <h4>{sel.contacto}</h4>
                <p>
                  {sel.cargo || "Contacto"} · {sel.nombre}
                </p>
                <p className="sub">Proveedor desde {fecha(sel.desde)}</p>
              </div>
            </div>
            <ul className="contacto">
              <li>
                <Mail size={15} /> {sel.correo}
              </li>
              <li>
                <Phone size={15} /> {sel.telefono || "Sin teléfono"}
              </li>
              <li>
                <MapPin size={15} /> {sel.ciudad}, {sel.pais}
              </li>
            </ul>
            <h5 className="subtitulo">Sus fichas ({suyas.length})</h5>
            {suyas.length ? (
              <ul className="lista-mini">
                {suyas.slice(0, 10).map((f) => (
                  <li key={f.id}>
                    <button type="button" onClick={() => setFicha(f.id)}>
                      <Miniatura tipo={f.tipo} size={36} alt={f.nombre} />
                      <span>{f.nombre}</span>
                      <ChipEstado estado={f.estado} etapa={f.etapa} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="nota">Todavía no cargó fichas.</p>
            )}
          </div>
        ) : null}
      </Gaveta>

      <Modal abierto={!!form} titulo={form?.id ? `Editar ${form.nombre}` : "Nuevo proveedor"} onCerrar={() => setForm(null)} ancho={640}>
        {form ? (
          <div className="form-grid">
            <Campo etiqueta="Nombre del taller" error={err.nombre}>
              {(id, d) => <input id={id} aria-describedby={d} value={form.nombre} onChange={(e) => pon("nombre", e.target.value)} />}
            </Campo>
            <Campo etiqueta="Oficio">
              {(id) => <input id={id} value={form.oficio} onChange={(e) => pon("oficio", e.target.value)} placeholder="Ej.: Barro bruñido" />}
            </Campo>
            <Campo etiqueta="Contacto" error={err.contacto}>
              {(id, d) => <input id={id} aria-describedby={d} value={form.contacto} onChange={(e) => pon("contacto", e.target.value)} />}
            </Campo>
            <Campo etiqueta="Cargo">
              {(id) => <input id={id} value={form.cargo} onChange={(e) => pon("cargo", e.target.value)} />}
            </Campo>
            <Campo etiqueta="Correo" error={err.correo}>
              {(id, d) => <input id={id} aria-describedby={d} type="email" value={form.correo} onChange={(e) => pon("correo", e.target.value)} />}
            </Campo>
            <Campo etiqueta="Teléfono">
              {(id) => <input id={id} value={form.telefono} onChange={(e) => pon("telefono", e.target.value)} />}
            </Campo>
            <Campo etiqueta="Ciudad">
              {(id) => <input id={id} value={form.ciudad} onChange={(e) => pon("ciudad", e.target.value)} />}
            </Campo>
            <Campo etiqueta="País" error={err.pais}>
              {(id, d) => (
                <select id={id} aria-describedby={d} value={form.pais} onChange={(e) => pon("pais", e.target.value)}>
                  <option value="">Elegir país</option>
                  {PAISES.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              )}
            </Campo>
          </div>
        ) : null}
        <div className="modal-pie">
          <button type="button" className="btn btn-sec" onClick={() => setForm(null)}>
            Cancelar
          </button>
          <Boton className="btn-pri" alHacer={guardar}>
            Guardar proveedor
          </Boton>
        </div>
      </Modal>
      <FichaDetalle id={ficha} onCerrar={() => setFicha(null)} />
    </div>
  );
}
