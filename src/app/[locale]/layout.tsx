import type { Metadata, Viewport } from "next";
import { Golos_Text, Instrument_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import "../globals.css";
import { ServiceWorkerRegistration } from "@/components/widgets";
import { isLocale, LOCALES } from "@/i18n/config";
import { APP_NAME } from "@/lib/app";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-instrument-sans",
});

// The font of Ukrainian pages (see globals.css); not preloaded so English ones never fetch it.
const golosText = Golos_Text({
  subsets: ["cyrillic"],
  display: "swap",
  variable: "--font-cyrillic",
  preload: false,
});

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");

  return {
    title: { default: t("title", { app: APP_NAME }), template: `%s — ${APP_NAME}` },
    description: t("description"),
    applicationName: APP_NAME,
    manifest: "/manifest.webmanifest",
    appleWebApp: {
      capable: true,
      title: APP_NAME,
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
}

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html className={`${instrumentSans.variable} ${golosText.variable}`} lang={locale}>
      <body>
        <NextIntlClientProvider>
          <ServiceWorkerRegistration />
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
