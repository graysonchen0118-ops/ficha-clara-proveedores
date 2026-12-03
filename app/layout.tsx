import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import { Proveedor } from "@/lib/store";
import Marco from "@/components/Marco";
import { Toasts } from "@/components/ui";

const nunito = Nunito({ subsets: ["latin"], weight: ["400", "600", "700", "800", "900"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "Ficha Clara · Portal de proveedores", template: "%s · Ficha Clara" },
  description: "Fichas de producto de proveedores con medidas en centímetros y pulgadas, cálculos de empaque, validaciones y aprobaciones en un solo lugar.",
};

export const viewport: Viewport = { themeColor: "#12303b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={nunito.className}>
        <Proveedor>
          <Marco>{children}</Marco>
          <Toasts />
        </Proveedor>
      </body>
    </html>
  );
}
