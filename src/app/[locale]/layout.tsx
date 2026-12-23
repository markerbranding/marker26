// app/[locale]/layout.tsx
import "@/app/globals/styles/globals.scss";
import AnalyticsBootstrap from "@/app/globals/analytics/AnalyticsBootstrap";
import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { locales } from "i18n";
import LenisProvider from "@/app/globals/components/lenis/LenisProvider";
import Nav from "@/app/globals/components/nav/Nav";
import localFont from "next/font/local";
import GsapGlobalEffects from "@/app/globals/components/gsap/GsapGlobalEffects";
import ScrollToTopOnRouteChange from "../globals/components/lenis/ScrollToTopOnRouteChange";
import Footer from "../globals/components/footer/Footer";
import { Toaster } from "sonner";
import WAButton from "../globals/components/nav/WhatsApp";

import {siteOrigin} from "@/app/globals/lib/siteSeo";

export const metadata: Metadata = {
  title: "Marker",
  metadataBase: new URL(siteOrigin),
  icons: {
    icon: [
      { url: "/favicon/favicon-96x96.png", type: "image/png", sizes: "96x96" },
      { url: "/favicon/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon/favicon.ico",
    apple: { url: "/favicon/apple-touch-icon.png", type: "image/png", sizes: "180x180" },
  },
  manifest: "/favicon/site.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const myFont = localFont({
  src: [
    {
      path: "../../fonts/Aeonik-Regular.woff2",
      weight: "400",
      style: "normal"
    },
    {
      path: "../../fonts/Aeonik-Medium.woff2",
      weight: "500",
      style: "normal"
    },
    {
      path: "../../fonts/Aeonik-Light.woff2",
      weight: "300",
      style: "normal"
    }
  ],
  variable: '--font-primary' // para usar como variable CSS si quieres
});

export default async function LocaleLayout({
  children,
  params
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!locales.some((supportedLocale) => supportedLocale === locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = (await import(`../../messages/${locale}.json`).catch(
    () => null
  ))?.default;

  if (!messages) {
    notFound();
  }

  return (
    <html lang={locale} className={myFont.variable}>
      <body>
        <AnalyticsBootstrap containerId={process.env.NEXT_PUBLIC_GTM_ID} />
        <NextIntlClientProvider locale={locale} messages={messages}>
          <LenisProvider>
            <Nav />
            <WAButton />
            <GsapGlobalEffects />
            <ScrollToTopOnRouteChange />
            {children}
            <Toaster richColors position="bottom-right" />
            <Footer />
          </LenisProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
