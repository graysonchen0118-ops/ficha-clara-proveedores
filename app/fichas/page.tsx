import type { Metadata } from "next";
import { Suspense } from "react";
import Fichas from "@/components/paginas/Fichas";

export const metadata: Metadata = { title: "Fichas de producto" };

export default function Pagina() {
  return (
    <Suspense fallback={<div className="pagina" />}>
      <Fichas />
    </Suspense>
  );
}
