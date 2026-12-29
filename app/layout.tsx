import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TabNews IA - Em Construção",
  description: "TabNews reconstruindo com IA",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
