import type { Metadata } from "next";
import Documentos from "@/components/paginas/Documentos";

export const metadata: Metadata = { title: "Documentos" };

export default function Pagina() {
  return <Documentos />;
}
