"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowRight, Check, FileSpreadsheet, Mail, Undo2, X } from "lucide-react";
import { proveedorDe, usePortal } from "@/lib/store";
import { ARCHIVO, CORREOS } from "@/lib/mock/generar";
import { motivosFila } from "@/lib/reglas";
import type { Canal, DondeRegla } from "@/lib/tipos";
import { Avatar, Boton } from "../ui";
import { CabeceraPagina } from "../comunes";
import { Entradas3D } from "../three";

const REGLAS = ["Pulgadas calculadas", "Volumen y peso facturable", "Medidas obligatorias y mayores que 0", "Peso del empaque obligatorio", "Código arancelario con formato"];
const ENTRADAS: { c: Canal; t: string }[] = [
  { c: "Formulario", t: "Formulario interno" },
  { c: "Excel", t: "Importación de Excel" },
  { c: "Flujo", t: "Correo (flujo)" },
  { c: "Portal", t: "Portal del proveedor" },
];

export default function Entradas() {
  const { donde, setDonde, evento, lotes, importa, deshaceLote, llegaCorreo, proveedores, fichas } = usePortal();
  const prov = proveedorDe(proveedores, ARCHIVO.proveedorId);
  const ultimo = lotes[0];
  const correosHechos = fichas.filter((f) => f.canal === "Flujo" && f.id.startsWith("FC-4")).length;
  const proximo = CORREOS[correosHechos % CORREOS.length];
  const malas = useMemo(() => ARCHIVO.filas.filter((r) => motivosFila({ nombre: r.nombre, proveedorId: "PR04", categoria: r.categoria, material: r.material, unidad: "cm", medidas: { largo: r.largo, ancho: r.ancho, alto: r.alto }, pesoKg: r.pesoKg, unidadesCaja: r.unidadesCaja, precioFob: r.precioFob, hts: r.hts, paisOrigen: "Guatemala" }).length).length, []);
  const corre = (c: Canal, d: DondeRegla) => d === "tabla" || c === "Formulario";

  return (
    <div className="pagina entradas">
      <CabeceraPagina titulo="Entradas de fichas" sub="Por dónde llegan los productos y dónde corren las reglas de medidas y validación." />

      <section className="tarjeta donde">
        <div className="donde-texto">
          <h2>Dónde vive la regla de medidas</h2>
          <p>Cambie la opción y mire las cajas: el arco es la regla. Toda caja que pasa por él sale con sus pulgadas.</p>
        </div>
        <div className="segmento" role="radiogroup" aria-label="Dónde vive la regla">
          <button type="button" role="radio" aria-checked={donde === "tabla"} className={donde === "tabla" ? "activa ok" : ""} onClick={() => donde !== "tabla" && setDonde("tabla")}>
            <b>En la tabla</b>
            <small>Corre en todas las entradas</small>
          </button>
          <button type="button" role="radio" aria-checked={donde === "formulario"} className={donde === "formulario" ? "activa alerta" : ""} onClick={() => donde !== "formulario" && setDonde("formulario")}>
            <b>Solo en el formulario</b>
            <small>Corre cuando alguien usa esa pantalla</small>
          </button>
        </div>
      </section>

      <div className="escena-marco entradas-3d">
        <Entradas3D donde={donde} evento={evento} />
        <div className={`marca-modo modo-${donde}`}>{donde === "tabla" ? "Regla en la tabla" : "Regla solo en el formulario"}</div>
      </div>

      <section className="tarjeta">
        <div className="tarjeta-cab">
          <h2>Qué corre en cada entrada</h2>
        </div>
        <div className="matriz-caja">
          <table className="matriz">
            <thead>
              <tr>
                <th>Regla</th>
                {ENTRADAS.map((e) => (
                  <th key={e.c}>{e.t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {REGLAS.map((r) => (
                <tr key={r}>
                  <th>{r}</th>
                  {ENTRADAS.map((e) => (
                    <td key={e.c} data-et={e.t}>
                      {corre(e.c, donde) ? (
                        <span className="si">
                          <Check size={15} strokeWidth={3} /> Corre
                        </span>
                      ) : (
                        <span className="no">
                          <X size={15} strokeWidth={3} /> No corre
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="rejilla dos">
        <section className="tarjeta archivo">
          <div className="tarjeta-cab">
            <h2>
              <FileSpreadsheet size={18} /> Archivo del proveedor
            </h2>
          </div>
          <div className="archivo-cab">
            {prov ? <Avatar foto={prov.foto} nombre={prov.contacto} size={40} /> : null}
            <div>
              <b>{ARCHIVO.nombre}</b>
              <small>
                {prov?.contacto} · {prov?.nombre} · {ARCHIVO.filas.length} filas en centímetros
              </small>
            </div>
          </div>
          <div className="tabla-caja mini-tabla">
            <table className="tabla compacta">
              <thead>
                <tr>
                  <th>Fila</th>
                  <th>Producto</th>
                  <th>L x A x H cm</th>
                  <th>Peso kg</th>
                  <th>Arancel</th>
                </tr>
              </thead>
              <tbody>
                {ARCHIVO.filas.slice(3, 9).map((r) => (
                  <tr key={r.fila}>
                    <td>{r.fila}</td>
                    <td>{r.nombre}</td>
                    <td className={r.alto == null || r.alto <= 0 ? "celda-mala" : ""}>
                      {r.largo} x {r.ancho} x {r.alto ?? "vacío"}
                    </td>
                    <td className={r.pesoKg == null ? "celda-mala" : ""}>{r.pesoKg ?? "vacío"}</td>
                    <td>{r.hts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="nota">
            {ARCHIVO.filas.length} filas, {malas} con algún dato que no pasa las reglas. Ninguna trae pulgadas: el proveedor mide en centímetros.
          </p>
          <div className="acciones">
            <Boton className="btn-pri" alHacer={async () => void (await importa())}>
              <FileSpreadsheet size={16} /> Importar {ARCHIVO.filas.length} filas
            </Boton>
            {ultimo ? (
              <Boton className="btn-sec" alHacer={() => deshaceLote(ultimo.id)}>
                <Undo2 size={16} /> Deshacer la última
              </Boton>
            ) : null}
          </div>
        </section>

        <section className="tarjeta resultado" aria-live="polite">
          <div className="tarjeta-cab">
            <h2>Resultado de la importación</h2>
          </div>
          {!ultimo ? (
            <div className="vacio">
              <b>Todavía no se importó nada</b>
              <p>Importe el archivo con cada opción y compare lo que llega al equipo.</p>
            </div>
          ) : (
            <div className={`res res-${ultimo.donde}`}>
              <div className="res-numeros">
                <span>
                  <b>{ultimo.creadas.length}</b> fichas creadas
                </span>
                <span className={ultimo.donde === "tabla" ? "ok" : "mal"}>
                  <b>{ultimo.donde === "tabla" ? ultimo.creadas.length : 0}</b> con pulgadas
                </span>
                <span className={ultimo.retenidas.length ? "alerta" : ""}>
                  <b>{ultimo.donde === "tabla" ? ultimo.retenidas.length : malas}</b> {ultimo.donde === "tabla" ? "retenidas para corregir" : "con errores que nadie frenó"}
                </span>
              </div>
              {ultimo.donde === "tabla" ? (
                <>
                  <p className="res-frase">Las {ultimo.creadas.length} fichas llegaron con pulgadas, volumen y peso facturable. Las filas con datos incompletos no entraron y volvieron al proveedor con el motivo:</p>
                  <ul className="retenidas">
                    {ultimo.retenidas.map((r) => (
                      <li key={r.fila}>
                        <span className="fila-n">Fila {r.fila}</span>
                        <span>
                          <b>{r.nombre}</b>
                          <small>{r.motivos.join(" · ")}</small>
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <>
                  <p className="res-frase">
                    Las {ultimo.creadas.length} fichas entraron sin pulgadas y con {malas} errores adentro. Para calcularlas, alguien tendría que abrir y guardar cada una desde el formulario.
                  </p>
                  <Link href={`/fichas?lote=${ultimo.id}&sin=1`} className="btn btn-sec">
                    Ver las {ultimo.creadas.length} fichas sin pulgadas <ArrowRight size={16} />
                  </Link>
                </>
              )}
            </div>
          )}
        </section>
      </div>

      <section className="tarjeta correo">
        <div className="correo-cuerpo">
          <Mail size={22} />
          <div>
            <h2>Correo del proveedor, cargado por un flujo</h2>
            <p>
              Próximo: <b>{proximo.de}</b> escribe &quot;{proximo.asunto}&quot;, con medidas {proximo.largo} x {proximo.ancho} x {proximo.alto} cm y {proximo.pesoKg} kg.
            </p>
          </div>
          <Boton className="btn-sec" alHacer={async () => void (await llegaCorreo())}>
            Simular que llega
          </Boton>
        </div>
      </section>

      {lotes.length > 1 ? (
        <section className="tarjeta">
          <div className="tarjeta-cab">
            <h2>Importaciones de esta sesión</h2>
          </div>
          <ul className="lotes">
            {lotes.map((l) => (
              <li key={l.id}>
                <b>{l.id}</b>
                <span>{l.donde === "tabla" ? "Regla en la tabla" : "Regla solo en el formulario"}</span>
                <span>{l.creadas.length} creadas</span>
                <span>{l.donde === "tabla" ? `${l.retenidas.length} retenidas` : `${l.creadas.length} sin pulgadas`}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
