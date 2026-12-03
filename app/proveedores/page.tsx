import type { Metadata } from "next";
import Proveedores from "@/components/paginas/Proveedores";

export const metadata: Metadata = { title: "Proveedores" };

export default function Pagina() {
  return <Proveedores />;
}
