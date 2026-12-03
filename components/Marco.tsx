"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowDownToLine, ClipboardCheck, FileText, LayoutDashboard, Menu, Package, PackageSearch, Ruler, Search, Store, X } from "lucide-react";
import { usePortal } from "@/lib/store";
import { Avatar } from "./ui";

const NAV = [
  { href: "/", t: "Inicio", I: LayoutDashboard },
  { href: "/fichas", t: "Fichas de producto", I: PackageSearch },
  { href: "/entradas", t: "Entradas", I: ArrowDownToLine },
  { href: "/aprobaciones", t: "Aprobaciones", I: ClipboardCheck },
  { href: "/documentos", t: "Documentos", I: FileText },
  { href: "/proveedores", t: "Proveedores", I: Store },
  { href: "/reglas", t: "Reglas", I: Ruler },
];

export default function Marco({ children }: { children: React.ReactNode }) {
  const ruta = usePathname();
  const router = useRouter();
  const { fichas, docs, donde } = usePortal();
  const [abierto, setAbierto] = useState(false);
  const [q, setQ] = useState("");

  useEffect(() => setAbierto(false), [ruta]);
  useEffect(() => {
    let raf = 0;
    const alDesplazar = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => document.documentElement.style.setProperty("--sy", String(Math.round(window.scrollY))));
    };
    window.addEventListener("scroll", alDesplazar, { passive: true });
    alDesplazar();
    return () => {
      window.removeEventListener("scroll", alDesplazar);
      cancelAnimationFrame(raf);
    };
  }, []);
  useEffect(() => {
    if (!abierto) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [abierto]);

  const cuentas = useMemo(
    () => ({
      "/aprobaciones": fichas.filter((f) => f.estado === "En revisión").length,
      "/documentos": docs.filter((d) => d.estado === "Falta" || d.estado === "Vencido").length,
      "/fichas": fichas.filter((f) => !f.calculada).length,
    }),
    [fichas, docs],
  );
  const activo = (href: string) => (href === "/" ? ruta === "/" : ruta.startsWith(href));
  const titulo = NAV.find((n) => activo(n.href))?.t ?? "Ficha Clara";

  return (
    <div className="app">
      <aside className={`lateral ${abierto ? "open" : ""}`} aria-label="Menú principal">
        <div className="marca">
          <span className="marca-logo">
            <Package size={20} strokeWidth={2.2} />
          </span>
          <span>
            <b>Ficha Clara</b>
            <small>Portal de proveedores</small>
          </span>
          <button type="button" className="btn-icono cerrar-menu" aria-label="Cerrar menú" onClick={() => setAbierto(false)}>
            <X size={18} />
          </button>
        </div>
        <nav className="nav">
          {NAV.map(({ href, t, I }) => {
            const n = cuentas[href as keyof typeof cuentas] ?? 0;
            return (
              <Link key={href} href={href} className={`nav-item ${activo(href) ? "activo" : ""}`} aria-current={activo(href) ? "page" : undefined}>
                <I size={18} />
                <span>{t}</span>
                {n > 0 ? <em className={`nav-n ${href === "/fichas" ? "rojo" : ""}`}>{n}</em> : null}
              </Link>
            );
          })}
        </nav>
        <Link href="/entradas" className={`regla-pill modo-${donde}`}>
          <Ruler size={16} />
          <span>
            <small>Regla de medidas</small>
            <b>{donde === "tabla" ? "En la tabla" : "Solo en el formulario"}</b>
          </span>
        </Link>
        <div className="lateral-pie">
          <Avatar foto="equipo05" nombre="Sofía Vargas" size={34} />
          <span>
            <b>Sofía Vargas</b>
            <small>Catálogo · Miami</small>
          </span>
        </div>
      </aside>
      <div className={`scrim ${abierto ? "show" : ""}`} onClick={() => setAbierto(false)} aria-hidden="true" />
      <div className="columna">
        <header className="barra">
          <button type="button" className="btn-icono menu-btn" aria-label="Abrir menú" onClick={() => setAbierto(true)}>
            <Menu size={20} />
          </button>
          <span className="barra-titulo">{titulo}</span>
          <form
            className="buscador"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              router.push(`/fichas?q=${encodeURIComponent(q.trim())}`);
            }}
          >
            <Search size={16} aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto, SKU o proveedor" aria-label="Buscar fichas" />
          </form>
        </header>
        <main className="main">{children}</main>
        <footer className="pie">
          <span>
            <b>Ficha Clara</b> · Portal de proveedores
          </span>
          <span>© 2026 · Fotos: Unsplash</span>
        </footer>
      </div>
    </div>
  );
}
