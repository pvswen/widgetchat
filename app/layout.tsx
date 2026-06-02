import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "WidgetChat",
    template: "%s | WidgetChat",
  },
  description:
    "Chatbot de FAQ com IA, painel de configuração, snippet incorporável e histórico de conversas.",
  icons: {
    icon: "/brand/widgetchat-mark.svg",
    shortcut: "/brand/widgetchat-mark.svg",
    apple: "/brand/widgetchat-mark.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
