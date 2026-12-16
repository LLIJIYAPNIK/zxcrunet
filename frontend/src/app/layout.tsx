import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Cormorant_Unicase, JetBrains_Mono, Onest } from "next/font/google";

import { BRAND } from "@/config/site";
import { ru } from "@/i18n/ru";

import "./globals.css";

const cormorantUnicase = Cormorant_Unicase({
  variable: "--font-cormorant-unicase",
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin", "cyrillic"],
});

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-cormorant-garamond",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  subsets: ["latin", "cyrillic"],
});

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin", "cyrillic"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: { default: BRAND, template: `%s · ${BRAND}` },
  description: ru.meta.description,
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      data-ui-theme="zxc"
      className={`${cormorantUnicase.variable} ${cormorantGaramond.variable} ${onest.variable} ${jetbrainsMono.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
