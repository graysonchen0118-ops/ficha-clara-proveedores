import type { Metadata } from "next";
import Aprobaciones from "@/components/paginas/Aprobaciones";

export const metadata: Metadata = { title: "Aprobaciones" };

export default function Pagina() {
  return <Aprobaciones />;
}
