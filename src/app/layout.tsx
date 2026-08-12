import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SafeFarm Demo",
  description: "농촌 외국인 계절근로자 안전교육 데모 MVP",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
