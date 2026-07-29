import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bùi Hồng Anh — Robotics & Vision AI",
  description:
    "Không gian cá nhân của Bùi Hồng Anh — Robotics Teacher tại mindX và Vision AI Engineer tại Tân Hưng Hà.",
  openGraph: {
    title: "Bùi Hồng Anh — Robotics & Vision AI",
    description:
      "Mình dạy robot chuyển động. Mình dạy máy tính nhìn.",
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
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap"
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
