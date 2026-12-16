import type { Metadata } from "next";

import {
  SAMPLE_CLASSIC_PERSONAL_CATALOG,
  SAMPLE_CLASSIC_PERSONAL_CONTENT,
} from "@/blocks/sample-classic";
import { PublicSite } from "@/components/public/PublicSite";

export const metadata: Metadata = {
  title: "Елена Морозова — классическая личная страница",
  description:
    "Пример личной страницы в классическом светлом стиле: книги, фильмы, сериалы, цитаты и заметки.",
};

/** Classic light-theme personal showcase built on the real block engine. */
export default function ClassicPersonalPage() {
  return (
    <PublicSite
      slug="elena"
      basePath="/personal"
      page={SAMPLE_CLASSIC_PERSONAL_CONTENT.pages[0]}
      catalog={SAMPLE_CLASSIC_PERSONAL_CATALOG}
      content={SAMPLE_CLASSIC_PERSONAL_CONTENT}
    />
  );
}
