import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Refaccionaría Bojórquez | Refacciones y servicio automotriz",
  description:
    "Encuentra refacciones de calidad y atención confiable para tu auto en Refaccionaría Bojórquez.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX">
      <body>{children}</body>
    </html>
  );
}
