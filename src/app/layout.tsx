import type { Metadata, Viewport } from "next";
import { Almendra } from "next/font/google";
import "./globals.css";
import { ServiceWorkerRegistration } from "@/components/widgets";

const almendra = Almendra({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-almendra",
});

export const metadata: Metadata = {
  title: "Мишачий архів — генератор персонажів",
  description:
    "Створи героя для Mausritter і збережи його аркуш персонажа.",
  applicationName: "Мишачий архів",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Мишачий архів",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#2f7aa6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html className={almendra.variable} lang="en">
      <body>
        <ServiceWorkerRegistration />
        {children}
      </body>
    </html>
  );
}
