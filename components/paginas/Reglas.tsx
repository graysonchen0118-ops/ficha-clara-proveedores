"use client";

import { useState } from "react";
import { CheckCircle2, CircleX, Database, LoaderCircle, Play } from "lucide-react";
import { CM_POR_PULGADA, CONTORNO_MAX_IN, DIVISOR_DIM, LARGO_MAX_IN, PESO_MAX_LB, PRUEBAS, aCm, aPulgadas } from "@/lib/reglas";
import type { Unidad } from "@/lib/tipos";
import { espera, num } from "@/lib/util";
import { Revela } from "../ui";
import { CabeceraPagina } from "../comunes";
import { Caja3D } from "../three";

const REGLAS = [
  { t: "Centímetros y pulgadas", d: "Se guarda la medida que escribió el proveedor. La otra unidad se calcula y no se edita a mano.", f: `pulgadas = centímetros ÷ ${CM_POR_PULGADA}` },
  { t: "Volumen de la caja", d: "En pies cúbicos para el equipo en Estados Unidos y en metros cúbicos para el contenedor.", f: "ft³ = largo × ancho × alto (pulgadas) ÷ 1728" },
  { t: "Peso dimensional", d: "Lo que cobra la paquetería por el espacio que ocupa la caja.", f: `cada lado a la pulgada entera, producto ÷ ${DIVISOR_DIM}, hacia arriba` },
  { t: "Peso facturable", d: "El mayor entre el peso real y el dimensional.", f: "máximo(peso real en lb, peso dimensional)" },
  { t: "Paquetería o carga", d: "Avisa cuando la caja ya no entra en paquetería.", f: `lado mayor > ${LARGO_MAX_IN} in, largo + contorno > ${CONTORNO_MAX_IN} in o peso > ${PESO_MAX_LB} lb` },
  { t: "Medidas obligatorias", d: "Largo, ancho y alto, mayores que 0 y menores que 4 metros.", f: "vacío o 0 no se guarda" },
  { t: "Peso del empaque", d: "Obligatorio y mayor que 0.", f: "vacío no se guarda" },
  { t: "Código arancelario", d: "Diez dígitos con puntos, como lo pide la aduana de Estados Unidos.", f: "0000.00.0000" },
  { t: "Documentos para aprobar", d: "Calidad no puede aprobar sin ficha técnica, foto y certificado de origen. Barro y cerámica de cocina piden además la prueba de plomo y cadmio.", f: "se revisa en el paso de Calidad" },
];

const GUIA = [
  { t: "Abrir la solución en el entorno de prueba", d: "Nunca directo en producción: así un error no llega a los proveedores." },
  { t: "Agregar la columna en la tabla Ficha de producto", d: "Nombre visible, tipo de dato y si es obligatoria. Si es un cálculo, se escribe la fórmula ahí mismo." },
  { t: "Ponerla en el formulario principal", d: "Arrastrarla a la sección que corresponde, por ejemplo Empaque y medidas." },
  { t: "Guardar, publicar y probar con una ficha de prueba", d: "Una ficha creada a mano y otra importada, para ver que se comporta igual." },
  { t: "Pasar la solución a producción", d: "Con una nota de qué cambió, para que todo el equipo lo sepa." },
];

type Res = { estado: "espera" | "corre" | "ok" | "mal"; obtenido?: string };

export default function Reglas() {
  const [res, setRes] = useState<Record<string, Res>>({});
  const [corriendo, setCorriendo] = useState(false);
  const [valor, setValor] = useState("127");
  const [unidad, setUnidad] = useState<Unidad>("cm");

  const probar = async () => {
    setCorriendo(true);
    setRes(Object.fromEntries(PRUEBAS.map((p) => [p.id, { estado: "espera" } as Res])));
    for (const p of PRUEBAS) {
      setRes((r) => ({ ...r, [p.id]: { estado: "corre" } }));
      await espera(170);
      const obtenido = p.corre();
      setRes((r) => ({ ...r, [p.id]: { estado: obtenido === p.espera ? "ok" : "mal", obtenido } }));
    }
    setCorriendo(false);
  };
  const ok = Object.values(res).filter((r) => r.estado === "ok").length;
  const hechas = Object.values(res).filter((r) => r.estado === "ok" || r.estado === "mal").length;

  const n = Number(valor.replace(",", "."));
  const valido = Number.isFinite(n) && n > 0 && n < 2000;
  const enCm = valido ? aCm(n, unidad) : null;

  return (
    <div className="pagina">
      <CabeceraPagina titulo="Reglas de la ficha" sub="Viven en la tabla, no en una pantalla: corren igual en el formulario, en Excel, en los flujos y en el portal." />

      <div className="reglas-grid">
        {REGLAS.map((r, i) => (
          <Revela key={r.t} className="tarjeta regla" retraso={i * 40}>
            <span className="regla-donde">
              <Database size={13} /> En la tabla
            </span>
            <h3>{r.t}</h3>
            <p>{r.d}</p>
            <code>{r.f}</code>
          </Revela>
        ))}
      </div>

      <div className="rejilla dos">
        <section className="tarjeta">
          <div className="tarjeta-cab">
            <h2>Casos de prueba</h2>
            <button type="button" className="btn btn-pri" onClick={probar} disabled={corriendo}>
              {corriendo ? <LoaderCircle size={16} className="gira" /> : <Play size={16} />} Probar las {PRUEBAS.length}
            </button>
          </div>
          {hechas ? (
            <p className={`aviso ${ok === PRUEBAS.length ? "aviso-ok" : hechas === PRUEBAS.length ? "aviso-error" : "aviso-info"} compacto`}>
              {hechas < PRUEBAS.length ? `Corriendo ${hechas} de ${PRUEBAS.length}` : `${ok} de ${PRUEBAS.length} pasaron`}
            </p>
          ) : null}
          <div className="tabla-caja">
            <table className="tabla compacta pruebas">
              <thead>
                <tr>
                  <th>Regla</th>
                  <th>Caso</th>
                  <th>Espera</th>
                  <th>Resultado</th>
                </tr>
              </thead>
              <tbody>
                {PRUEBAS.map((p) => {
                  const r = res[p.id];
                  return (
                    <tr key={p.id} className={r ? `p-${r.estado}` : ""}>
                      <td data-et="Regla">{p.regla}</td>
                      <td data-et="Caso">{p.caso}</td>
                      <td data-et="Espera">{p.espera}</td>
                      <td data-et="Resultado">
                        {!r ? <span className="pendiente">Sin correr</span> : r.estado === "espera" ? <span className="pendiente">En cola</span> : r.estado === "corre" ? <LoaderCircle size={15} className="gira" /> : r.estado === "ok" ? <span className="si"><CheckCircle2 size={15} /> {r.obtenido}</span> : <span className="no"><CircleX size={15} /> {r.obtenido}</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="tarjeta probador">
          <div className="tarjeta-cab">
            <h2>Pruebe una medida</h2>
          </div>
          <div className="probador-campos">
            <label className="con-sufijo grande">
              <input value={valor} onChange={(e) => setValor(e.target.value)} inputMode="decimal" aria-label="Largo de la caja" />
              <em>{unidad}</em>
            </label>
            <div className="unidad" role="radiogroup" aria-label="Unidad">
              {(["cm", "in"] as Unidad[]).map((u) => (
                <button key={u} type="button" role="radio" aria-checked={unidad === u} className={unidad === u ? "activa" : ""} onClick={() => setUnidad(u)}>
                  {u === "cm" ? "cm" : "in"}
                </button>
              ))}
            </div>
            <p className="probador-res" aria-live="polite">
              {valido ? (
                unidad === "cm" ? (
                  <>
                    <b>{num(aPulgadas(n, "cm"))} in</b> <span>de largo</span>
                  </>
                ) : (
                  <>
                    <b>{num(aCm(n, "in"))} cm</b> <span>de largo</span>
                  </>
                )
              ) : (
                <span className="vacio-dato">Escriba un número mayor que 0</span>
              )}
            </p>
          </div>
          <div className="escena-marco probador-3d">
            <Caja3D cm={{ largo: enCm, ancho: 40, alto: 30 }} etiquetada={valido} />
          </div>
          <p className="nota">La caja tiene 40 x 30 cm de ancho y alto; solo cambia el largo.</p>
        </section>
      </div>

      <Revela className="tarjeta guia">
        <div className="tarjeta-cab">
          <h2>Guía para su equipo: agregar un campo simple</h2>
        </div>
        <ol className="guia-pasos">
          {GUIA.map((g, i) => (
            <li key={g.t}>
              <span className="guia-n">{i + 1}</span>
              <div>
                <b>{g.t}</b>
                <p>{g.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </Revela>
    </div>
  );
}
