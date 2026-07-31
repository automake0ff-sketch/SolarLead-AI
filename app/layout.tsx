import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "SolarLead AI", description: "Estudios solares que convierten visitas en clientes" };
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) { return <html lang="es"><body>{children}</body></html>; }
