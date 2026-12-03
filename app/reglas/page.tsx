import type { Metadata } from "next";
import Reglas from "@/components/paginas/Reglas";

export const metadata: Metadata = { title: "Reglas de la ficha" };

export default function Pagina() {
  return <Reglas />;
}
