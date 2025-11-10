import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Audio Music Transcription",
  description: "Анализ и транскрипция аудио композиций в ноты",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
