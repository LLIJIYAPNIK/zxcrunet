import type { Metadata } from "next";

import { PublicSite } from "@/components/public/PublicSite";
import { CatalogIndex } from "@/lib/catalog/catalog";

import { DemoSwitchBar } from "../DemoSwitchBar";
import { MEDIA_DEMO_CATALOG, MEDIA_DEMO_CONTENT } from "../data";

export const metadata: Metadata = {
  title: "Демо медиа на странице тайтла — Dark Souls",
  robots: { index: false, follow: false },
};

export default function TitleMediaDemoPage() {
  const title = new CatalogIndex(MEDIA_DEMO_CATALOG).find("game", "dark-souls")!;
  return (
    <>
      <DemoSwitchBar active="title" />
      <PublicSite
        slug="sasha"
        content={MEDIA_DEMO_CONTENT}
        page={MEDIA_DEMO_CONTENT.pages[0]}
        catalog={MEDIA_DEMO_CATALOG}
        title={title}
      />
    </>
  );
}
