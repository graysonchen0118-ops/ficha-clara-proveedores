"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Search, X } from "lucide-react";
import { proveedorDe, usePortal } from "@/lib/store";
import { calcula } from "@/lib/reglas";
import { CANALES, CATEGORIAS, ESTADOS, type Canal, type Categoria, type Estado } from "@/lib/tipos";
import { dias, num, sinTildes } from "@/lib/util";
import { Paginas, Skel, Vacio } from "../ui";
import { CabeceraPagina, ChipCanal, ChipEstado, Miniatura, medidasTexto, nombreCanal } from "../comunes";
import FichaDetalle from "../FichaDetalle";
import FichaForm from "../FichaForm";

const POR_PAGINA = 12;
type Orden = "recientes" | "nombre" | "facturable" | "espera";

export default function Fichas() {
  const { fichas, proveedores } = usePortal();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [estado, setEstado] = useState<Estado | "">("");
  const [categoria, setCategoria] = useState<Categoria | "">("");
  const [prov, setProv] = useState("");
  const [canal, setCanal] = useState<Canal | "">("");
  const [sinPulgadas, setSinPulgadas] = useState(params.get("sin") === "1");
  const [lote, setLote] = useState(params.get("lote") ?? "");
  const [orden, setOrden] = useState<Orden>("recientes");
  const [pagina, setPagina] = useState(1);
  const [abierta, setAbierta] = useState<string | null>(null);
  const [nueva, setNueva] = useState(false);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setCargando(false), 650);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    setQ(params.get("q") ?? "");
    setSinPulgadas(params.get("sin") === "1");
    setLote(params.get("lote") ?? "");
    setPagina(1);
  }, [params]);

  const lista = useMemo(() => {
    const k = sinTildes(q.trim());
    const r = fichas.filter((f) => {
      if (estado && f.estado !== estado) return false;
      if (categoria && f.categoria !== categoria) return false;
      if (prov && f.proveedorId !== prov) return false;
      if (canal && f.canal !== canal) return false;
      if (sinPulgadas && f.calculada) return false;
      if (lote && f.lote !== lote) return false;
      if (k) {
        const p = proveedorDe(proveedores, f.proveedorId)?.nombre ?? "";
        if (!sinTildes(`${f.nombre} ${f.sku} ${p} ${f.id}`).includes(k)) return false;
      }
      return true;
    });
    const fact = (x: (typeof r)[number]) => (x.calculada ? calcula(x).pesoFacturableLb ?? 0 : -1);
    if (orden === "nombre") r.sort((a, b) => (a.nombre < b.nombre ? -1 : a.nombre > b.nombre ? 1 : 0));
    else if (orden === "facturable") r.sort((a, b) => fact(b) - fact(a));
    else if (orden === "espera") {
      const k2 = (x: (typeof r)[number]) => (x.estado === "En revisión" ? dias(x.esperaDesde) : -1);
      r.sort((a, b) => k2(b) - k2(a));
    }
    else r.sort((a, b) => (a.creada < b.creada ? 1 : a.creada > b.creada ? -1 : b.id < a.id ? -1 : 1));
    return r;
  }, [fichas, proveedores, q, estado, categoria, prov, canal, sinPulgadas, lote, orden]);

  const total = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  const pag = Math.min(pagina, total);
  const vista = lista.slice((pag - 1) * POR_PAGINA, pag * POR_PAGINA);
  const filtros = !!(q || estado || categoria || prov || canal || sinPulgadas || lote);
  const limpiar = () => {
    setQ("");
    setEstado("");
    setCategoria("");
    setProv("");
    setCanal("");
    setSinPulgadas(false);
    setLote("");
    setPagina(1);
  };
  const sinCalc = fichas.filter((f) => !f.calculada).length;

  return (
    <div className="pagina">
      <CabeceraPagina titulo="Fichas de producto" sub={`${fichas.length} fichas de ${proveedores.length} proveedores. Cada medida se guarda como la escribió el proveedor y la otra unidad se calcula.`}>
        <button type="button" className="btn btn-pri" onClick={() => setNueva(true)}>
          <Plus size={18} /> Nueva ficha
        </button>
      </CabeceraPagina>

      <div className="herramientas">
        <label className="buscar">
          <Search size={16} aria-hidden="true" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPagina(1);
            }}
            placeholder="Producto, SKU o proveedor"
            aria-label="Buscar en fichas"
          />
        </label>
        <select aria-label="Estado" value={estado} onChange={(e) => { setEstado(e.target.value as Estado | ""); setPagina(1); }}>
          <option value="">Todos los estados</option>
          {ESTADOS.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select aria-label="Categoría" value={categoria} onChange={(e) => { setCategoria(e.target.value as Categoria | ""); setPagina(1); }}>
          <option value="">Todas las categorías</option>
          {CATEGORIAS.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select aria-label="Proveedor" value={prov} onChange={(e) => { setProv(e.target.value); setPagina(1); }}>
          <option value="">Todos los proveedores</option>
          {proveedores.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre}
            </option>
          ))}
        </select>
        <select aria-label="Entrada" value={canal} onChange={(e) => { setCanal(e.target.value as Canal | ""); setPagina(1); }}>
          <option value="">Todas las entradas</option>
          {CANALES.map((x) => (
            <option key={x} value={x}>
              {nombreCanal[x]}
            </option>
          ))}
        </select>
        <select aria-label="Ordenar" value={orden} onChange={(e) => setOrden(e.target.value as Orden)}>
          <option value="recientes">Más recientes</option>
          <option value="nombre">Nombre</option>
          <option value="facturable">Peso facturable</option>
          <option value="espera">Más días esperando</option>
        </select>
        <button type="button" className={`filtro-chip ${sinPulgadas ? "activo" : ""}`} aria-pressed={sinPulgadas} onClick={() => { setSinPulgadas((x) => !x); setPagina(1); }}>
          Sin pulgadas {sinCalc ? <em>{sinCalc}</em> : null}
        </button>
        {filtros ? (
          <button type="button" className="btn btn-texto" onClick={limpiar}>
            <X size={14} /> Limpiar
          </button>
        ) : null}
      </div>
      {lote ? <p className="aviso aviso-info compacto">Mostrando las fichas de la importación {lote}.</p> : null}

      <div className="tarjeta tabla-caja">
        <table className="tabla fichas-tabla">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Medidas del proveedor</th>
              <th>Calculado</th>
              <th>Facturable</th>
              <th>Estado</th>
              <th>Entrada</th>
            </tr>
          </thead>
          <tbody>
            {cargando
              ? Array.from({ length: 6 }, (_, i) => (
                  <tr key={i} className="fila-skel">
                    <td colSpan={6}>
                      <Skel h={38} />
                    </td>
                  </tr>
                ))
              : vista.map((f, i) => {
                  const c = calcula(f);
                  const otra = f.unidad === "cm" ? c.pulgadas : c.cm;
                  return (
                    <tr key={f.id} className={`fila ${!f.calculada ? "sin-calc" : ""}`} style={{ animationDelay: `${i * 25}ms` }} onClick={() => setAbierta(f.id)} tabIndex={0} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setAbierta(f.id))}>
                      <td data-et="Producto">
                        <span className="celda-prod">
                          <Miniatura tipo={f.tipo} size={40} alt={f.nombre} />
                          <span>
                            <b>{f.nombre}</b>
                            <small>
                              {f.sku} · {proveedorDe(proveedores, f.proveedorId)?.nombre}
                            </small>
                          </span>
                        </span>
                      </td>
                      <td data-et="Medidas">{medidasTexto(f.medidas, f.unidad)}</td>
                      <td data-et="Calculado">{f.calculada && c.completo ? `${num(otra.largo!, 1)} x ${num(otra.ancho!, 1)} x ${num(otra.alto!, 1)} ${f.unidad === "cm" ? "in" : "cm"}` : <span className="chip c-error">Sin pulgadas</span>}</td>
                      <td data-et="Facturable">{f.calculada && c.pesoFacturableLb != null ? `${c.pesoFacturableLb} lb` : <span className="vacio-dato">Vacío</span>}</td>
                      <td data-et="Estado">
                        <ChipEstado estado={f.estado} etapa={f.etapa} />
                      </td>
                      <td data-et="Entrada">
                        <ChipCanal canal={f.canal} />
                      </td>
                    </tr>
                  );
                })}
          </tbody>
        </table>
        {!cargando && !vista.length ? (
          <Vacio titulo="No hay fichas con esos filtros" texto="Pruebe con otra búsqueda o quite algún filtro.">
            <button type="button" className="btn btn-sec" onClick={limpiar}>
              Quitar filtros
            </button>
          </Vacio>
        ) : null}
        <div className="tabla-pie">
          <span>
            {lista.length} {lista.length === 1 ? "ficha" : "fichas"}
          </span>
          <Paginas pagina={pag} total={total} alIr={setPagina} />
        </div>
      </div>
      <FichaDetalle id={abierta} onCerrar={() => setAbierta(null)} />
      <FichaForm abierto={nueva} onCerrar={() => setNueva(false)} alGuardar={(id) => setAbierta(id)} />
    </div>
  );
}
