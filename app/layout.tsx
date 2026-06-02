import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "서연이의 오답노트",
  description: "AI가 유사 문제를 만들어주는 오답노트",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
