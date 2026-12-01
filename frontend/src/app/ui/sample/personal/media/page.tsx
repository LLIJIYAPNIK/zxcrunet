import type { Metadata } from "next";

import { PublicSite } from "@/components/public/PublicSite";

import { DemoSwitchBar } from "./DemoSwitchBar";
import { MEDIA_DEMO_CATALOG, MEDIA_DEMO_CONTENT } from "./data";

export const metadata: Metadata = {
  title: "Демо медиа на личной странице",
  robots: { index: false, follow: false },
};

export default function PersonalMediaDemoPage() {
  return (
    <>
      <DemoSwitchBar active="profile" />
      <PublicSite
        slug="sasha"
        content={MEDIA_DEMO_CONTENT}
        page={MEDIA_DEMO_CONTENT.pages[0]}
        catalog={MEDIA_DEMO_CATALOG}
      />
    </>
  );
}
