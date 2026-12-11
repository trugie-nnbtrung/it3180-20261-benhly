import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CPAS — Hệ thống Quản lý & Phân tích Dữ liệu Bệnh lý",
  description: "Hệ thống nội bộ bệnh viện tích hợp Trợ lý AI hỗ trợ lâm sàng (IT3180)",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
