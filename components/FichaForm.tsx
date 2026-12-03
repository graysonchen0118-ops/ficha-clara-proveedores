"use client";

import { useEffect, useMemo, useState } from "react";
import { Calculator, Lock } from "lucide-react";
import { usePortal } from "@/lib/store";
import { PAISES } from "@/lib/mock/catalogo";
import { aCm, calcula, valida, type Datos, type Errores } from "@/lib/reglas";
import { CATEGORIAS, type Ficha, type Unidad } from "@/lib/tipos";
import { num } from "@/lib/util";
import { Boton, Campo, Modal } from "./ui";
import { Caja3D } from "./three";

const vacio = (): Datos => ({ nombre: "", proveedorId: "", categoria: "", material: "", unidad: "cm", medidas: { largo: null, ancho: null, alto: null }, pesoKg: null, unidadesCaja: 1, precioFob: null, hts: "", paisOrigen: "" });

const deFicha = (f: Ficha): Datos => ({ nombre: f.nombre, proveedorId: f.proveedorId, categoria: f.categoria, material: f.material, unidad: f.unidad, medidas: { ...f.medidas }, pesoKg: f.pesoKg, unidadesCaja: f.unidadesCaja, precioFob: f.precioFob, hts: f.hts, paisOrigen: f.paisOrigen });

const aNum = (s: string) => {
  const t = s.replace(",", ".").trim();
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
};

function CampoNumero({ etiqueta, valor, error, ayuda, sufijo, alCambiar, paso = "0.1" }: { etiqueta: string; valor: number | null; error?: string; ayuda?: string; sufijo?: string; alCambiar: (n: number | null) => void; paso?: string }) {
  const [txt, setTxt] = useState(valor == null ? "" : String(valor));
  useEffect(() => {
    const actual = aNum(txt);
    if (actual !== valor) setTxt(valor == null ? "" : String(valor));
    // Solo cuando el valor cambia desde afuera.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valor]);
  return (
    <Campo etiqueta={etiqueta} error={error} ayuda={ayuda}>
      {(id, d) => (
        <span className="con-sufijo">
          <input
            id={id}
            inputMode="decimal"
            aria-describedby={d}
            aria-invalid={!!error}
            value={txt}
            step={paso}
            onChange={(e) => {
              setTxt(e.target.value);
              alCambiar(aNum(e.target.value));
            }}
          />
          {sufijo ? <em>{sufijo}</em> : null}
        </span>
      )}
    </Campo>
  );
}

export default function FichaForm({ abierto, ficha, onCerrar, alGuardar }: { abierto: boolean; ficha?: Ficha | null; onCerrar: () => void; alGuardar?: (id: string) => void }) {
  const { proveedores, creaFicha, editaFicha } = usePortal();
  const [d, setD] = useState<Datos>(vacio);
  const [err, setErr] = useState<Errores>({});
  const [intentado, setIntentado] = useState(false);

  useEffect(() => {
    if (!abierto) return;
    setD(ficha ? deFicha(ficha) : vacio());
    setIntentado(false);
    setErr(ficha && !ficha.calculada ? valida(deFicha(ficha)) : {});
  }, [abierto, ficha]);

  const c = useMemo(() => calcula(d), [d]);
  const cm = { largo: d.medidas.largo == null ? null : aCm(d.medidas.largo, d.unidad), ancho: d.medidas.ancho == null ? null : aCm(d.medidas.ancho, d.unidad), alto: d.medidas.alto == null ? null : aCm(d.medidas.alto, d.unidad) };
  const otra: Unidad = d.unidad === "cm" ? "in" : "cm";
  const conv = d.unidad === "cm" ? c.pulgadas : c.cm;

  const pon = <K extends keyof Datos>(k: K, v: Datos[K]) => {
    setD((x) => ({ ...x, [k]: v }));
    setErr((e) => {
      if (!(k in e)) return e;
      const n = { ...e };
      delete n[k as keyof Errores];
      return n;
    });
  };
  const ponMedida = (k: "largo" | "ancho" | "alto", v: number | null) => {
    setD((x) => ({ ...x, medidas: { ...x.medidas, [k]: v } }));
    setErr((e) => {
      if (!(k in e)) return e;
      const n = { ...e };
      delete n[k];
      return n;
    });
  };

  const guardar = async () => {
    setIntentado(true);
    const e = valida(d);
    setErr(e);
    if (Object.keys(e).length) return;
    if (ficha) {
      await editaFicha(ficha.id, d);
      alGuardar?.(ficha.id);
    } else {
      const id = await creaFicha(d);
      alGuardar?.(id);
    }
    onCerrar();
  };
  const nErr = Object.keys(err).length;

  return (
    <Modal abierto={abierto} titulo={ficha ? `Editar ${ficha.id}` : "Nueva ficha de producto"} onCerrar={onCerrar} ancho={1020}>
      <div className="form-ficha">
        {intentado && nErr ? (
          <p className="aviso aviso-error" role="alert">
            Hay {nErr === 1 ? "1 campo" : `${nErr} campos`} por revisar antes de guardar.
          </p>
        ) : null}
        {ficha && !ficha.calculada ? (
          <p className="aviso aviso-alerta">Esta ficha entró sin pasar por las reglas. Al guardarla desde aquí se calculan las pulgadas y se revisan los datos.</p>
        ) : null}
        <section className="form-seccion">
          <h4>Producto</h4>
          <div className="form-grid">
            <Campo etiqueta="Nombre del producto" error={err.nombre}>
              {(id, dd) => <input id={id} aria-describedby={dd} aria-invalid={!!err.nombre} value={d.nombre} onChange={(e) => pon("nombre", e.target.value)} placeholder="Ej.: Canasta de palma tejida, con tapa" />}
            </Campo>
            <Campo etiqueta="Proveedor" error={err.proveedorId}>
              {(id, dd) => (
                <select id={id} aria-describedby={dd} aria-invalid={!!err.proveedorId} value={d.proveedorId} onChange={(e) => {
                  const p = proveedores.find((x) => x.id === e.target.value);
                  pon("proveedorId", e.target.value);
                  if (p && !d.paisOrigen) pon("paisOrigen", p.pais);
                }}>
                  <option value="">Elegir proveedor</option>
                  {proveedores.filter((p) => p.activo || p.id === d.proveedorId).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre} ({p.pais})
                    </option>
                  ))}
                </select>
              )}
            </Campo>
            <Campo etiqueta="Categoría" error={err.categoria}>
              {(id, dd) => (
                <select id={id} aria-describedby={dd} aria-invalid={!!err.categoria} value={d.categoria} onChange={(e) => pon("categoria", e.target.value as Datos["categoria"])}>
                  <option value="">Elegir categoría</option>
                  {CATEGORIAS.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              )}
            </Campo>
            <Campo etiqueta="Material" ayuda="Barro o cerámica en Cocina piden prueba de plomo y cadmio">
              {(id, dd) => <input id={id} aria-describedby={dd} value={d.material} onChange={(e) => pon("material", e.target.value)} placeholder="Ej.: Palma" />}
            </Campo>
          </div>
        </section>

        <section className="form-seccion medidas">
          <h4>Empaque y medidas</h4>
          <div className="medidas-grid">
            <div className="medidas-campos">
              <div className="unidad" role="radiogroup" aria-label="Unidad en la que escribe el proveedor">
                <span>El proveedor escribe en</span>
                {(["cm", "in"] as Unidad[]).map((u) => (
                  <button key={u} type="button" role="radio" aria-checked={d.unidad === u} className={d.unidad === u ? "activa" : ""} onClick={() => pon("unidad", u)}>
                    {u === "cm" ? "Centímetros" : "Pulgadas"}
                  </button>
                ))}
              </div>
              <div className="form-grid tres">
                <CampoNumero etiqueta="Largo" valor={d.medidas.largo} error={err.largo} sufijo={d.unidad} alCambiar={(v) => ponMedida("largo", v)} />
                <CampoNumero etiqueta="Ancho" valor={d.medidas.ancho} error={err.ancho} sufijo={d.unidad} alCambiar={(v) => ponMedida("ancho", v)} />
                <CampoNumero etiqueta="Alto" valor={d.medidas.alto} error={err.alto} sufijo={d.unidad} alCambiar={(v) => ponMedida("alto", v)} />
              </div>
              <div className="form-grid">
                <CampoNumero etiqueta="Peso del empaque" valor={d.pesoKg} error={err.pesoKg} sufijo="kg" alCambiar={(v) => pon("pesoKg", v)} />
                <CampoNumero etiqueta="Unidades por caja" valor={d.unidadesCaja} error={err.unidadesCaja} paso="1" alCambiar={(v) => pon("unidadesCaja", v)} />
              </div>
              <div className="calculados" aria-live="polite">
                <p className="calc-titulo">
                  <Calculator size={15} /> Calculado por la tabla <Lock size={13} aria-label="no se edita a mano" />
                </p>
                <dl>
                  <div>
                    <dt>En {otra === "in" ? "pulgadas" : "centímetros"}</dt>
                    <dd>{c.completo ? `${num(conv.largo!)} x ${num(conv.ancho!)} x ${num(conv.alto!)} ${otra}` : "Faltan medidas"}</dd>
                  </div>
                  <div>
                    <dt>Volumen</dt>
                    <dd>{c.volumenFt3 != null ? `${num(c.volumenFt3)} ft³ · ${num(c.volumenM3!, 3)} m³` : "Sin calcular"}</dd>
                  </div>
                  <div>
                    <dt>Peso dimensional</dt>
                    <dd>{c.pesoDimLb != null ? `${c.pesoDimLb} lb` : "Sin calcular"}</dd>
                  </div>
                  <div>
                    <dt>Peso facturable</dt>
                    <dd>{c.pesoFacturableLb != null ? <b>{c.pesoFacturableLb} lb</b> : "Falta el peso"}</dd>
                  </div>
                </dl>
                {c.porCarga ? <p className="aviso aviso-alerta compacto">Pasa los límites de paquetería: va por carga.</p> : null}
              </div>
            </div>
            <div className="medidas-3d">
              <Caja3D cm={cm} etiquetada={c.completo} />
            </div>
          </div>
        </section>

        <section className="form-seccion">
          <h4>Comercio exterior</h4>
          <div className="form-grid">
            <CampoNumero etiqueta="Precio FOB por unidad" valor={d.precioFob} error={err.precioFob} sufijo="USD" paso="0.01" alCambiar={(v) => pon("precioFob", v)} />
            <Campo etiqueta="Código arancelario" error={err.hts} ayuda="10 dígitos, formato 0000.00.0000">
              {(id, dd) => <input id={id} aria-describedby={dd} aria-invalid={!!err.hts} value={d.hts} onChange={(e) => pon("hts", e.target.value)} placeholder="4602.19.2500" />}
            </Campo>
            <Campo etiqueta="País de origen" error={err.paisOrigen}>
              {(id, dd) => (
                <select id={id} aria-describedby={dd} aria-invalid={!!err.paisOrigen} value={d.paisOrigen} onChange={(e) => pon("paisOrigen", e.target.value)}>
                  <option value="">Elegir país</option>
                  {PAISES.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              )}
            </Campo>
          </div>
        </section>
        <div className="modal-pie">
          <button type="button" className="btn btn-sec" onClick={onCerrar}>
            Cancelar
          </button>
          <Boton className="btn-pri" alHacer={guardar}>
            {ficha ? "Guardar cambios" : "Guardar ficha"}
          </Boton>
        </div>
      </div>
    </Modal>
  );
}
