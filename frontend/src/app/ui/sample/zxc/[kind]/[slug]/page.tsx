import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { SAMPLE_ZXC_CATALOG } from "@/blocks/sample-zxc";
import { PublicSite } from "@/components/public/PublicSite";
import { CatalogIndex, KIND_PATH, kindFromPath } from "@/lib/catalog/catalog";

import { SAMPLE_ZXC_CONTENT } from "../../content";

type Params = { kind: string; slug: string };

const index = new CatalogIndex(SAMPLE_ZXC_CATALOG);

export function generateStaticParams(): Params[] {
  return SAMPLE_ZXC_CATALOG.titles.map((t) => ({
    kind: KIND_PATH[t.kind],
    slug: t.slug,
  }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { kind: segment, slug } = await params;
  const kind = kindFromPath(segment);
  const title = kind ? index.find(kind, slug) : undefined;
  return {
    title: title ? `${title.name} · ZXC демо` : "Не найдено",
    robots: { index: false, follow: false },
  };
}

async function ResolvedTitle({ params }: { params: Promise<Params> }) {
  const { kind: segment, slug } = await params;
  const kind = kindFromPath(segment);
  const title = kind ? index.find(kind, slug) : undefined;
  if (!title) notFound();

  return (
    <PublicSite
      slug="zxc"
      basePath="/ui/sample/zxc"
      page={SAMPLE_ZXC_CONTENT.pages[0]}
      catalog={SAMPLE_ZXC_CATALOG}
      content={SAMPLE_ZXC_CONTENT}
      title={title}
    />
  );
}

/** Deep title page inside `/ui/sample/zxc` (rendered with the real `PublicSite` + `TitlePage`). */
export default function ZxcSampleTitlePage({ params }: { params: Promise<Params> }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <ResolvedTitle params={params} />
    </Suspense>
  );
}
