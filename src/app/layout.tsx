import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "сахарОК — авторская кондитерская в Новосибирске",
  description: "Авторские десерты и торты ручной работы. Создаём сладкие моменты на заказ в Новосибирске.",
  applicationName: "сахарОК"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}