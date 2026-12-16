import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import {
  SAMPLE_CLASSIC_PERSONAL_CATALOG,
  SAMPLE_CLASSIC_PERSONAL_CONTENT,
} from "@/blocks/sample-classic";
import { PublicSite } from "@/components/public/PublicSite";
import { CatalogIndex, KIND_PATH, kindFromPath } from "@/lib/catalog/catalog";

type Params = { kind: string; slug: string };

const index = new CatalogIndex(SAMPLE_CLASSIC_PERSONAL_CATALOG);

export function generateStaticParams(): Params[] {
  return SAMPLE_CLASSIC_PERSONAL_CATALOG.titles.map((t) => ({
    kind: KIND_PATH[t.kind],
    slug: t.slug,
  }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { kind: segment, slug } = await params;
  const kind = kindFromPath(segment);
  const title = kind ? index.find(kind, slug) : undefined;
  return {
    title: title ? `${title.name} · Елена Морозова` : "Не найдено",
  };
}

async function ResolvedTitle({ params }: { params: Promise<Params> }) {
  const { kind: segment, slug } = await params;
  const kind = kindFromPath(segment);
  const title = kind ? index.find(kind, slug) : undefined;
  if (!title) notFound();

  return (
    <PublicSite
      slug="elena"
      basePath="/personal"
      page={SAMPLE_CLASSIC_PERSONAL_CONTENT.pages[0]}
      catalog={SAMPLE_CLASSIC_PERSONAL_CATALOG}
      content={SAMPLE_CLASSIC_PERSONAL_CONTENT}
      title={title}
    />
  );
}

/** Deep title detail page inside `/personal` (books, films, series, games). */
export default function ClassicPersonalTitlePage({ params }: { params: Promise<Params> }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f8f9fb]" />}>
      <ResolvedTitle params={params} />
    </Suspense>
  );
}
