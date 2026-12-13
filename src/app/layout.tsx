import type { Metadata, Viewport } from "next";
import { Baloo_Bhaijaan_2, Nunito } from "next/font/google";
import "./globals.css";
import RegisterSW from "@/components/RegisterSW";

const ar = Baloo_Bhaijaan_2({ subsets: ["arabic", "latin"], weight: ["500", "700", "800"], variable: "--font-ar" });
const en = Nunito({ subsets: ["latin"], weight: ["600", "800"], variable: "--font-en" });

export const metadata: Metadata = {
  title: "زقزوق: تكلّم إنجليزي بدون خوف",
  description: "تدرّب على المحادثة بالإنجليزي مع زقزوق، بدون علامات وبدون خوف.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "زقزوق", statusBarStyle: "default" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-192.png" },
};

export const viewport: Viewport = { themeColor: "#2bb3c0", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${ar.variable} ${en.variable}`}>
      <body>
        {children}
        <RegisterSW />
      </body>
    </html>
  );
}
