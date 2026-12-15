import type { Metadata } from "next";

import { SAMPLE_MISAWQ_CONTENT, SAMPLE_MISAWQ_THREADS } from "@/blocks/sample-misawq";
import { PublicSite } from "@/components/public/PublicSite";

export const metadata: Metadata = {
  title: "Пример визитки в стиле misawq",
  robots: { index: false, follow: false },
};

/** Editorial sample card (misawq.ru aesthetic) rendered on the zxcrunet block engine. */
export default function MisawqSamplePage() {
  return (
    <PublicSite
      slug="misawq"
      basePath="/ui/sample/misawq"
      page={SAMPLE_MISAWQ_CONTENT.pages[0]}
      content={SAMPLE_MISAWQ_CONTENT}
      demoThreads={SAMPLE_MISAWQ_THREADS}
    />
  );
}
