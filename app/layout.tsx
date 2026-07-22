import type { Metadata } from "next";
import "./globals.css";
import "./components.css";
import "./minimal.css";

export const metadata: Metadata = {
  title: "Tên của bạn — Creative Developer",
  description:
    "Portfolio cá nhân tối giản dạng sách 3D: kinh nghiệm, kỹ năng, dự án và thông tin liên hệ.",
  openGraph: {
    title: "Tên của bạn — Creative Developer",
    description: "Portfolio tối giản, rõ ràng và có chiều sâu.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Syne:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
