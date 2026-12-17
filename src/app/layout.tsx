import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VNSTOCK | Phân Tích Kỹ Thuật & Dòng Tiền Chứng Khoán Việt Nam",
  description:
    "VNSTOCK — Bảng điều khiển phân tích kỹ thuật chứng khoán Việt Nam real-time: Bản đồ nhiệt 15 nhóm ngành, Cá Mập Whale, Phái sinh VN30F1M, Biểu đồ nến Lightweight Charts & Order Flow.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@500;600;700&family=Fira+Code:wght@500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-obsidian text-slate-100 selection:bg-emerald-500/30 selection:text-emerald-200">
        {children}
      </body>
    </html>
  );
}
