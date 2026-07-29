import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    "https://buihonganhknight2901-lab.github.io/Knight291_Website/",
  ),
  title: "Bùi Hồng Anh — Machine Vision & Robotics",
  description:
    "Không gian cá nhân của Bùi Hồng Anh — Machine Vision Engineer, Robotics Teacher và một kỹ sư vẫn đang build.",
  openGraph: {
    title: "Bùi Hồng Anh — Machine Vision & Robotics",
    description:
      "Mình giúp máy móc nhìn đúng, và giúp người học hiểu vì sao chúng có thể chuyển động.",
    type: "website",
    locale: "vi_VN",
    images: [
      {
        url: "og.png",
        width: 1200,
        height: 630,
        alt: "Bùi Hồng Anh — Machine Vision và Robotics",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bùi Hồng Anh — Machine Vision & Robotics",
    description:
      "Camera, robot và những hệ thống cần hiểu thế giới thật.",
    images: ["og.png"],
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
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,500&family=Mali:ital,wght@0,500;0,600;1,500&display=swap"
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
