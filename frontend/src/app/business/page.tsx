import type { Metadata } from "next";

import { SAMPLE_CLASSIC_BUSINESS_CONTENT } from "@/blocks/sample-classic";
import { PublicSite } from "@/components/public/PublicSite";

export const metadata: Metadata = {
  title: "Дмитрий Соколов — классическая бизнес-визитка",
  description:
    "Пример деловой страницы-визитки в классическом светлом стиле: опыт, проекты, стек и контакты.",
};

/** Classic light-theme business showcase built on the real block engine. */
export default function ClassicBusinessPage() {
  return (
    <PublicSite
      slug="dmitry"
      basePath="/business"
      page={SAMPLE_CLASSIC_BUSINESS_CONTENT.pages[0]}
      content={SAMPLE_CLASSIC_BUSINESS_CONTENT}
    />
  );
}
