import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ServiceWorkerRegistration } from "@/components";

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
    <html lang="uk">
      <body>
        <ServiceWorkerRegistration />
        {children}
      </body>
    </html>
  );
}
