import type { Metadata } from "next";

import { SAMPLE_ZXC_CATALOG } from "@/blocks/sample-zxc";
import { PublicSite } from "@/components/public/PublicSite";

import { SAMPLE_ZXC_CONTENT } from "./content";

export const metadata: Metadata = {
  title: "Пример визитки в стиле ZXC",
  robots: { index: false, follow: false },
};

/** A personal card built with zxcrunet blocks using the `zxc` style (zxc.guru aesthetic). */
export default function ZxcSamplePage() {
  return (
    <PublicSite
      slug="zxc"
      basePath="/ui/sample/zxc"
      page={SAMPLE_ZXC_CONTENT.pages[0]}
      catalog={SAMPLE_ZXC_CATALOG}
      content={SAMPLE_ZXC_CONTENT}
    />
  );
}
