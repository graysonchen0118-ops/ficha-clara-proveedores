"use client";

import { useMemo, useState } from "react";
import { CheckCheck, FileText, Search, Upload, X } from "lucide-react";
import { proveedorDe, usePortal } from "@/lib/store";
import { HOY, TIPOS_DOC, type EstadoDoc, type TipoDoc } from "@/lib/tipos";
import { dias, fecha, sinTildes } from "@/lib/util";
import { Boton, Kpi, Paginas, Vacio } from "../ui";
import { CabeceraPagina, ChipDoc } from "../comunes";
import FichaDetalle from "../FichaDetalle";

const POR_PAGINA = 12;
const ESTADOS: EstadoDoc[] = ["Falta", "Vencido", "Por vencer", "Vigente"];

export default function Documentos() {
  const { docs, fichas, proveedores, subeDoc, revisaDoc } = usePortal();
  const [estado, setEstado] = useState<EstadoDoc | "">("");
  const [tipo, setTipo] = useState<TipoDoc | "">("");
  const [q, setQ] = useState("");
  const [pendientes, setPendientes] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [abierta, setAbierta] = useState<string | null>(null);

  const porFicha = useMemo(() => new Map(fichas.map((f) => [f.id, f])), [fichas]);
  const lista = useMemo(() => {
    const k = sinTildes(q.trim());
    const orden = (e: EstadoDoc) => ESTADOS.indexOf(e);
    return docs
      .filter((d) => {
        const f = porFicha.get(d.fichaId);
        if (!f) return false;
        if (estado && d.estado !== estado) return false;
        if (tipo && d.tipo !== tipo) return false;
        if (pendientes && (d.revisado || d.estado === "Falta")) return false;
        if (k && !sinTildes(`${f.nombre} ${f.sku} ${d.archivo} ${proveedorDe(proveedores, f.proveedorId)?.nombre ?? ""}`).includes(k)) return false;
        return true;
      })
      .sort((a, b) => orden(a.estado) - orden(b.estado) || ((a.vence ?? "9") < (b.vence ?? "9") ? -1 : (a.vence ?? "9") > (b.vence ?? "9") ? 1 : a.id < b.id ? -1 : 1));
  }, [docs, porFicha, proveedores, estado, tipo, q, pendientes]);

  const total = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  const pag = Math.min(pagina, total);
  const vista = lista.slice((pag - 1) * POR_PAGINA, pag * POR_PAGINA);
  const cuenta = (e: EstadoDoc) => docs.filter((d) => d.estado === e && porFicha.has(d.fichaId)).length;
  const filtros = !!(estado || tipo || q || pendientes);

  return (
    <div className="pagina">
      <CabeceraPagina titulo="Documentos de producto" sub="Fichas técnicas, fotos, certificados de origen y pruebas de laboratorio, con su vencimiento a la vista." />
      <div className="kpis">
        {ESTADOS.map((e) => (
          <button key={e} type="button" className={`kpi-boton ${estado === e ? "activo" : ""}`} onClick={() => { setEstado(estado === e ? "" : e); setPagina(1); }} aria-pressed={estado === e}>
            <Kpi etiqueta={e === "Por vencer" ? "Por vencer (45 días)" : e === "Falta" ? "Faltan" : e === "Vencido" ? "Vencidos" : "Vigentes"} valor={cuenta(e)} tono={e === "Vigente" ? "ok" : e === "Por vencer" ? "alerta" : "error"} />
          </button>
        ))}
      </div>
      <div className="herramientas">
        <label className="buscar">
          <Search size={16} aria-hidden="true" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPagina(1); }} placeholder="Producto, SKU, archivo o proveedor" aria-label="Buscar documentos" />
        </label>
        <select aria-label="Tipo de documento" value={tipo} onChange={(e) => { setTipo(e.target.value as TipoDoc | ""); setPagina(1); }}>
          <option value="">Todos los tipos</option>
          {TIPOS_DOC.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <button type="button" className={`filtro-chip ${pendientes ? "activo" : ""}`} aria-pressed={pendientes} onClick={() => { setPendientes((x) => !x); setPagina(1); }}>
          Sin revisar
        </button>
        {filtros ? (
          <button type="button" className="btn btn-texto" onClick={() => { setEstado(""); setTipo(""); setQ(""); setPendientes(false); setPagina(1); }}>
            <X size={14} /> Limpiar
          </button>
        ) : null}
      </div>
      <div className="tarjeta tabla-caja">
        <table className="tabla docs-tabla">
          <thead>
            <tr>
              <th>Documento</th>
              <th>Producto</th>
              <th>Vence</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {vista.map((d) => {
              const f = porFicha.get(d.fichaId)!;
              const n = d.vence ? dias(HOY, d.vence) : null;
              return (
                <tr key={d.id}>
                  <td data-et="Documento">
                    <span className="celda-doc">
                      <FileText size={18} />
                      <span>
                        <b>{d.tipo}</b>
                        <small>{d.archivo || "Sin archivo"}</small>
                      </span>
                    </span>
                  </td>
                  <td data-et="Producto">
                    <button type="button" className="enlace-celda" onClick={() => setAbierta(f.id)}>
                      {f.nombre}
                    </button>
                    <small className="sub">{proveedorDe(proveedores, f.proveedorId)?.nombre}</small>
                  </td>
                  <td data-et="Vence">{d.vence ? <>{fecha(d.vence)}{n != null && n >= 0 && n <= 45 ? <small className="sub">en {n} días</small> : null}</> : <span className="vacio-dato">No vence</span>}</td>
                  <td data-et="Estado">
                    <ChipDoc estado={d.estado} />
                    {d.estado !== "Falta" ? <small className="sub">{d.revisado ? "Revisado" : "Sin revisar"}</small> : null}
                  </td>
                  <td data-et="Acciones">
                    <span className="acciones-fila">
                      {d.estado !== "Vigente" ? (
                        <Boton className="btn-sec btn-chico" alHacer={() => subeDoc(d.fichaId, d.tipo)}>
                          <Upload size={14} /> {d.estado === "Falta" ? "Subir" : "Reemplazar"}
                        </Boton>
                      ) : null}
                      {d.estado !== "Falta" && !d.revisado ? (
                        <Boton className="btn-texto btn-chico" alHacer={() => revisaDoc(d.id)}>
                          <CheckCheck size={14} /> Marcar revisado
                        </Boton>
                      ) : null}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!vista.length ? <Vacio titulo="Sin documentos con esos filtros" texto="Quite algún filtro para ver más." /> : null}
        <div className="tabla-pie">
          <span>{lista.length} documentos</span>
          <Paginas pagina={pag} total={total} alIr={setPagina} />
        </div>
      </div>
      <FichaDetalle id={abierta} onCerrar={() => setAbierta(null)} />
    </div>
  );
}
