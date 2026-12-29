import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "TabNews IA",
  description: "TabNews com IA",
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
