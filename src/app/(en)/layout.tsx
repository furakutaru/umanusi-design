import type { Metadata } from "next";
import { geistSans, geistMono } from "@/app/fonts";
import "@/app/globals.css";
import { EnHeader } from "@/components/en/EnHeader";
import { EnFooter } from "@/components/en/EnFooter";
import { AnalyticsScripts } from "@/components/AnalyticsScripts";
import { UtmCapture } from "@/components/UtmCapture";
import { HOME } from "@/data/en/copy";
import { SITE_URL } from "@/data/en/catalog";

// 英語セクション専用のルートレイアウト。メタデータは (ja) 側から引き継がれないため、
// metadataBase・icons などをここで改めて指定する。alternates は各ページで設定する。
export const metadata: Metadata = {
  title: {
    default: `UMANUSI Design — ${HOME.metaTitle}`,
    template: "%s | UMANUSI Design",
  },
  description: HOME.metaDescription,
  robots: "index, follow",
  authors: [{ name: "UMANUSI Design" }],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.ico", type: "image/x-icon" },
    ],
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
  metadataBase: new URL(`${SITE_URL}/`),
};

export default function EnRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="describedby" href={`${SITE_URL}/llms.txt`} type="text/plain" />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <UtmCapture />
        <EnHeader />
        <AnalyticsScripts />
        {children}
        <EnFooter />
      </body>
    </html>
  );
}
