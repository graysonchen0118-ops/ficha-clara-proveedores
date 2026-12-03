"use client";

import dynamic from "next/dynamic";

// Las escenas se cargan solo en el navegador; mientras tanto queda un fondo con los colores del sitio.
const espera = (c: string) => {
  const Espera = () => <div className={`lienzo espera3d ${c}`} aria-hidden="true" />;
  return Espera;
};
export const Almacen3D = dynamic(() => import("./AlmacenEscena"), { ssr: false, loading: espera("almacen3d") });
export const Caja3D = dynamic(() => import("./CajaEscena"), { ssr: false, loading: espera("caja3d") });
export const Entradas3D = dynamic(() => import("./EntradasEscena"), { ssr: false, loading: espera("entradas3d") });
export const Tarima3D = dynamic(() => import("./TarimaEscena"), { ssr: false, loading: espera("tarima3d") });
