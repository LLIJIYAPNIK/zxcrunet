import type { Metadata } from "next";

import { SAMPLE_MISAWQ_CONTENT, SAMPLE_MISAWQ_THREADS } from "@/blocks/sample-misawq";
import { PublicSite } from "@/components/public/PublicSite";

export const metadata: Metadata = {
  title: SAMPLE_MISAWQ_CONTENT.seo.title,
  description: SAMPLE_MISAWQ_CONTENT.seo.description,
};

/** Public showcase of a misawq.ru-style editorial card built 100% with zxcrunet constructor blocks. */
export default function MisawqShowcasePage() {
  return (
    <PublicSite
      slug="misawq"
      basePath="/misawq"
      page={SAMPLE_MISAWQ_CONTENT.pages[0]}
      content={SAMPLE_MISAWQ_CONTENT}
      demoThreads={SAMPLE_MISAWQ_THREADS}
    />
  );
}
