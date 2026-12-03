import type { Metadata } from "next";
import Entradas from "@/components/paginas/Entradas";

export const metadata: Metadata = { title: "Entradas de fichas" };

export default function Pagina() {
  return <Entradas />;
}
