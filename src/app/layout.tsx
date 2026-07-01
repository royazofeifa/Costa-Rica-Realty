import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Costa Rica Realty",
  description: "Catalogo profesional de casas, lotes y fincas en Costa Rica.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
