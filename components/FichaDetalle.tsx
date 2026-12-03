"use client";

import { useState } from "react";
import { AlertTriangle, FileCheck2, Pencil, Send, Trash2, Upload } from "lucide-react";
import { personaDe, proveedorDe, usePortal } from "@/lib/store";
import { aCm, calcula, docsRequeridos } from "@/lib/reglas";
import type { Ficha, TipoDoc } from "@/lib/tipos";
import { fecha, num, usd } from "@/lib/util";
import { Avatar, Boton, Gaveta, Modal } from "./ui";
import { ChipCanal, ChipDoc, ChipEstado, Etapas, Miniatura, medidasTexto } from "./comunes";
import { Caja3D } from "./three";
import FichaForm from "./FichaForm";

export default function FichaDetalle({ id, onCerrar }: { id: string | null; onCerrar: () => void }) {
  const { fichas, docs, proveedores, borraFicha, enviaARevision, subeDoc } = usePortal();
  const f = fichas.find((x) => x.id === id) ?? null;
  const [pestana, setPestana] = useState<"resumen" | "medidas" | "docs">("resumen");
  const [editando, setEditando] = useState(false);
  const [borrando, setBorrando] = useState(false);
  const [ultimoId, setUltimoId] = useState<string | null>(null);
  if (id !== ultimoId) {
    setUltimoId(id);
    setPestana("resumen");
  }

  const pie = f ? (
    <>
      <button type="button" className="btn btn-sec peligro" onClick={() => setBorrando(true)}>
        <Trash2 size={16} /> Eliminar
      </button>
      <button type="button" className="btn btn-sec" onClick={() => setEditando(true)}>
        <Pencil size={16} /> {f.calculada ? "Editar" : "Abrir y guardar"}
      </button>
      {f.estado === "Borrador" || f.estado === "Observada" ? (
        <Boton className="btn-pri" alHacer={() => enviaARevision(f.id)}>
          <Send size={16} /> Enviar a revisión
        </Boton>
      ) : null}
    </>
  ) : null;

  return (
    <>
      <Gaveta abierta={!!f} titulo={f ? f.id : "Ficha"} onCerrar={onCerrar} pie={pie}>
        {f ? <Contenido f={f} pestana={pestana} setPestana={setPestana} proveedorNombre={proveedorDe(proveedores, f.proveedorId)?.nombre ?? ""} docs={docs.filter((d) => d.fichaId === f.id)} sube={subeDoc} abrir={() => setEditando(true)} /> : null}
      </Gaveta>
      <FichaForm abierto={editando} ficha={f} onCerrar={() => setEditando(false)} />
      <Modal abierto={borrando} titulo="Eliminar ficha" onCerrar={() => setBorrando(false)} ancho={460}>
        <p className="texto">
          Se elimina <b>{f?.nombre}</b> con sus documentos. Esta acción no se puede deshacer.
        </p>
        <div className="modal-pie">
          <button type="button" className="btn btn-sec" onClick={() => setBorrando(false)}>
            Cancelar
          </button>
          <Boton
            className="btn-peligro"
            alHacer={async () => {
              if (!f) return;
              await borraFicha(f.id);
              setBorrando(false);
              onCerrar();
            }}
          >
            Eliminar ficha
          </Boton>
        </div>
      </Modal>
    </>
  );
}

function Contenido({ f, pestana, setPestana, proveedorNombre, docs, sube, abrir }: { f: Ficha; pestana: "resumen" | "medidas" | "docs"; setPestana: (p: "resumen" | "medidas" | "docs") => void; proveedorNombre: string; docs: ReturnType<typeof usePortal>["docs"]; sube: (fichaId: string, tipo: TipoDoc) => Promise<void>; abrir: () => void }) {
  const c = calcula(f);
  const q = personaDe(f.aprobadorId);
  const req = docsRequeridos(f);
  const cm = { largo: f.medidas.largo == null ? null : aCm(f.medidas.largo, f.unidad), ancho: f.medidas.ancho == null ? null : aCm(f.medidas.ancho, f.unidad), alto: f.medidas.alto == null ? null : aCm(f.medidas.alto, f.unidad) };
  const otra = f.unidad === "cm" ? "in" : "cm";
  const conv = f.unidad === "cm" ? c.pulgadas : c.cm;
  return (
    <div className="detalle">
      <div className="detalle-cab">
        <Miniatura tipo={f.tipo} size={76} alt={f.nombre} />
        <div>
          <h4>{f.nombre}</h4>
          <p>
            {f.sku} · {proveedorNombre}
          </p>
          <div className="fila-chips">
            <ChipEstado estado={f.estado} etapa={f.etapa} />
            <ChipCanal canal={f.canal} />
            {!f.calculada ? <span className="chip c-error">Sin pulgadas</span> : null}
          </div>
        </div>
      </div>
      <Etapas f={f} />
      {f.observacion ? (
        <p className="aviso aviso-alerta">
          <b>Observación:</b> {f.observacion}
        </p>
      ) : null}
      {!f.calculada ? (
        <div className="aviso aviso-error">
          <AlertTriangle size={16} />
          <span>
            Entró por {f.canal === "Excel" ? "una importación de Excel" : f.canal === "Flujo" ? "un flujo de correo" : "el portal"} con la regla solo en el formulario: no tiene pulgadas ni cálculos.
            {f.sinRevisar?.length ? ` Además pasó sin revisar: ${f.sinRevisar.join(", ").toLowerCase()}.` : ""}
          </span>
        </div>
      ) : null}
      <div className="pestanas" role="tablist">
        {(
          [
            ["resumen", "Resumen"],
            ["medidas", "Medidas"],
            ["docs", `Documentos (${docs.filter((d) => d.estado !== "Falta").length}/${Math.max(req.length, docs.length)})`],
          ] as const
        ).map(([k, t]) => (
          <button key={k} type="button" role="tab" aria-selected={pestana === k} className={pestana === k ? "activa" : ""} onClick={() => setPestana(k)}>
            {t}
          </button>
        ))}
      </div>
      {pestana === "resumen" ? (
        <dl className="datos">
          <div>
            <dt>Categoría</dt>
            <dd>{f.categoria}</dd>
          </div>
          <div>
            <dt>Material</dt>
            <dd>{f.material}</dd>
          </div>
          <div>
            <dt>Medidas del proveedor</dt>
            <dd>{medidasTexto(f.medidas, f.unidad)}</dd>
          </div>
          <div>
            <dt>Peso facturable</dt>
            <dd>{c.pesoFacturableLb != null && f.calculada ? `${c.pesoFacturableLb} lb` : <span className="vacio-dato">Vacío</span>}</dd>
          </div>
          <div>
            <dt>Precio FOB</dt>
            <dd>{usd(f.precioFob)}</dd>
          </div>
          <div>
            <dt>Unidades por caja</dt>
            <dd>{f.unidadesCaja}</dd>
          </div>
          <div>
            <dt>Código arancelario</dt>
            <dd>{f.hts}</dd>
          </div>
          <div>
            <dt>País de origen</dt>
            <dd>{f.paisOrigen}</dd>
          </div>
          <div>
            <dt>Entró</dt>
            <dd>{fecha(f.creada)}</dd>
          </div>
          <div>
            <dt>Revisa</dt>
            <dd>{q ? <span className="persona"><Avatar foto={q.foto} nombre={q.nombre} size={24} />{q.nombre}</span> : "Nadie por ahora"}</dd>
          </div>
        </dl>
      ) : null}
      {pestana === "medidas" ? (
        <div className="detalle-medidas">
          <div className="escena-marco caja">
            <Caja3D cm={cm} etiquetada={f.calculada && c.completo} />
          </div>
          <table className="tabla-calc">
            <tbody>
              <tr>
                <th>Escrito por el proveedor</th>
                <td>{medidasTexto(f.medidas, f.unidad)}</td>
              </tr>
              <tr>
                <th>En {otra === "in" ? "pulgadas" : "centímetros"}</th>
                <td>{f.calculada && c.completo ? `${num(conv.largo!)} x ${num(conv.ancho!)} x ${num(conv.alto!)} ${otra}` : <span className="vacio-dato">Vacío: la regla no corrió en esta entrada</span>}</td>
              </tr>
              <tr>
                <th>Volumen</th>
                <td>{f.calculada && c.volumenFt3 != null ? `${num(c.volumenFt3)} ft³ · ${num(c.volumenM3!, 3)} m³` : <span className="vacio-dato">Vacío</span>}</td>
              </tr>
              <tr>
                <th>Peso</th>
                <td>{f.pesoKg != null ? `${num(f.pesoKg)} kg${f.calculada && c.pesoLb != null ? ` · ${num(c.pesoLb)} lb` : ""}` : <span className="vacio-dato">Falta</span>}</td>
              </tr>
              <tr>
                <th>Peso dimensional</th>
                <td>{f.calculada && c.pesoDimLb != null ? `${c.pesoDimLb} lb` : <span className="vacio-dato">Vacío</span>}</td>
              </tr>
              <tr>
                <th>Peso facturable</th>
                <td>{f.calculada && c.pesoFacturableLb != null ? <b>{c.pesoFacturableLb} lb</b> : <span className="vacio-dato">Vacío</span>}</td>
              </tr>
              <tr>
                <th>Envío</th>
                <td>{!f.calculada ? <span className="vacio-dato">Sin calcular</span> : c.porCarga ? "Va por carga" : "Entra en paquetería"}</td>
              </tr>
            </tbody>
          </table>
          {!f.calculada ? (
            <button type="button" className="btn btn-sec" onClick={abrir}>
              <Pencil size={16} /> Abrir y guardar para calcular
            </button>
          ) : null}
        </div>
      ) : null}
      {pestana === "docs" ? (
        <ul className="lista-docs">
          {req.concat(docs.some((d) => d.tipo === "Hoja de empaque") ? ["Hoja de empaque"] : []).map((tipo) => {
            const d = docs.find((x) => x.tipo === tipo);
            const estado = d?.estado ?? "Falta";
            return (
              <li key={tipo}>
                <FileCheck2 size={18} />
                <div>
                  <b>{tipo}</b>
                  <small>{d && d.archivo ? `${d.archivo}${d.vence ? ` · vence ${fecha(d.vence)}` : ""}` : req.includes(tipo) ? "Lo pide Calidad para aprobar" : "Opcional"}</small>
                </div>
                <ChipDoc estado={estado} />
                {estado !== "Vigente" ? (
                  <Boton className="btn-sec btn-chico" alHacer={() => sube(f.id, tipo)} title={`Subir ${tipo.toLowerCase()}`}>
                    <Upload size={14} /> Subir
                  </Boton>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
