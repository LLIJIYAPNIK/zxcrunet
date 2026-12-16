import type { ReactNode } from "react";
import Link from "next/link";

import { CWRAP, Blocks, type RenderContext } from "@/blocks/renderers";
import type { DemoAskThread } from "@/blocks/ui";
import { TitlePage } from "@/components/catalog/TitlePage";
import { META, anchorId, type AnyBlock } from "@/blocks/schemas";
import { MadeWith } from "@/components/brand/MadeWith";
import { SiteEffectsOverlay } from "@/components/public/SiteEffectsOverlay";
import { ReportButton, ViewBeacon } from "@/components/public/SiteEvents";
import { SiteScope } from "@/components/public/SiteScope";
import { SERVICE_DOMAIN } from "@/config/site";
import { cn } from "@/lib/cn";
import type { Schemas } from "@/lib/api/client";
import {
  CatalogIndex,
  EMPTY_CATALOG,
  KIND_PATH,
  type Catalog,
  type Title,
} from "@/lib/catalog/catalog";
import { ru } from "@/i18n/ru";

type Content = Schemas["PublicContentOut"];
type PublicPage = Schemas["PublicPageOut"];

type PublicSiteProps = {
  slug: string;
  host?: string;
  content: Content;
  page: PublicPage;
  /** The owner's shelves and posts (personal sites). */
  catalog?: Catalog;
  /** Render the page of this title instead of the page's blocks. */
  title?: Title;
  /** Editor preview: links do not leave the editor, no entrance animation. */
  preview?: boolean;
  /** The live site at its public address: count views and offer «Пожаловаться». */
  live?: boolean;
  /** Optional URL prefix for non-subdomain demos (e.g. `/ui/sample/zxc`). */
  basePath?: string;
  /** Optional demo threads for AskBlock on hosted showcase pages. */
  demoThreads?: readonly DemoAskThread[];
  /** Custom block list renderer (used by the interactive Notion-style canvas editor). */
  renderBlocks?: (blocks: readonly AnyBlock[], ctx: RenderContext) => ReactNode;
};

function href(path: string, basePath = ""): string {
  const prefix = basePath.replace(/\/+$/, "");
  return path ? `${prefix}/${path}` : prefix || "/";
}

type NavItem = { href: string; label: string; current?: boolean };

function navItems(
  content: Content,
  page: PublicPage,
  blocks: readonly AnyBlock[],
  basePath = "",
): NavItem[] {
  if (content.pages.length > 1) {
    return content.pages.map((p) => ({
      href: href(p.path, basePath),
      label: p.title,
      current: p.path === page.path,
    }));
  }
  return blocks
    .filter((b) => !b.hidden)
    .flatMap((b) => {
      const label = (META[b.type]?.navLabel as ((s: unknown) => string | null) | undefined)?.(
        b.settings,
      );
      return label ? [{ href: `#${anchorId(b)}`, label }] : [];
    });
}

/** On a title page: the section page of its kind (when the site has one) and the title. */
function titleNav(content: Content, title: Title, basePath = ""): NavItem[] {
  const section = content.pages.find((p) => p.path === KIND_PATH[title.kind]);
  const items: NavItem[] = [
    { href: href("", basePath), label: content.pages[0]?.title ?? content.title },
  ];
  if (section) items.push({ href: href(section.path, basePath), label: section.title });
  items.push({ href: "#", label: title.name, current: true });
  return items;
}

/** A published card: address bar, navigation, blocks, «Сделано на zxcrunet». */
export function PublicSite({
  slug,
  host,
  content,
  page,
  catalog = EMPTY_CATALOG,
  title,
  preview = false,
  live = false,
  basePath = "",
  demoThreads,
  renderBlocks,
}: PublicSiteProps) {
  const t = ru.publicSite;
  const blocks = page.blocks as unknown as AnyBlock[];
  const visible = blocks.filter((b) => !b.hidden);
  const nav = title
    ? titleNav(content, title, basePath)
    : navItems(content, page, blocks, basePath);
  const address = `${slug}.${SERVICE_DOMAIN}`;
  const index = new CatalogIndex(catalog);
  const isZxc = content.theme.style === "zxc";
  const firstVisible = visible[0];
  const hasFullBleedHero =
    !title &&
    firstVisible?.type === "hero" &&
    (firstVisible.settings.layout === "fullscreen" ||
      firstVisible.settings.layout === "editorial" ||
      firstVisible.settings.layout === "dual-art");

  return (
    <SiteScope
      theme={content.theme}
      className="@container relative flex min-h-full flex-1 flex-col bg-bg text-ink"
    >
      <header
        className={cn(
          isZxc
            ? title
              ? "zxc-rule-bottom sticky top-0 z-30 bg-black/90 backdrop-blur-md"
              : "absolute top-0 right-0 left-0 z-30 bg-[linear-gradient(180deg,rgba(0,0,0,0.88)_0%,rgba(0,0,0,0.45)_68%,transparent_100%)]"
            : hasFullBleedHero
              ? "absolute top-0 right-0 left-0 z-30 bg-[linear-gradient(180deg,rgba(0,0,0,0.72)_0%,rgba(0,0,0,0.28)_66%,transparent_100%)] text-white"
              : "border-b border-line",
        )}
      >
        <div
          className={cn(
            CWRAP,
            "flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3 @3xl:min-h-[76px]",
          )}
        >
          {isZxc ? (
            <Link
              href={href("", basePath)}
              className="zxc-blood-display zxc-blood-link font-display text-[clamp(18px,2.4cqi,32px)] leading-none font-light tracking-[0.06em] uppercase no-underline"
            >
              {slug}.{SERVICE_DOMAIN}
            </Link>
          ) : (
            <Link
              href={href("", basePath)}
              className={cn(
                "flex items-center gap-2.5 font-mono text-[15px] font-medium",
                hasFullBleedHero && "text-white",
              )}
            >
              <span
                aria-hidden="true"
                className="grid size-7 place-items-center rounded-sm border-[1.5px] border-accent"
              >
                <svg viewBox="0 0 24 24" className="size-4" fill="none">
                  <path
                    d="M5 17a7 7 0 0 1 14 0"
                    stroke="var(--accent)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span>
                {slug}
                <span className={hasFullBleedHero ? "text-white/70" : "text-muted"}>
                  .{SERVICE_DOMAIN}
                </span>
              </span>
            </Link>
          )}
          {nav.length > 0 && (
            <nav aria-label={content.title} className="@max-3xl:hidden">
              <ul
                className={cn("flex flex-wrap items-center gap-y-1", isZxc ? "gap-x-6" : "gap-x-7")}
              >
                {nav.map((item, i) => (
                  <li key={`${item.href}-${i}`}>
                    <a
                      href={item.href}
                      aria-current={item.current ? "page" : undefined}
                      className={cn(
                        isZxc
                          ? cn(
                              "zxc-blood-text zxc-blood-link relative py-1.5 font-display text-[16px] tracking-[0.08em] uppercase no-underline after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-300 hover:after:scale-x-100",
                              item.current && "zxc-rule-bottom opacity-100",
                            )
                          : hasFullBleedHero
                            ? cn(
                                "relative py-2 text-[15px] font-medium transition-colors after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 after:ease-neon hover:text-white hover:after:scale-x-100",
                                item.current ? "text-white" : "text-white/80",
                              )
                            : cn(
                                "relative py-2 text-[15px] font-medium transition-colors after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 after:ease-neon hover:text-ink hover:after:scale-x-100",
                                item.current ? "text-ink" : "text-ink-2",
                              ),
                      )}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </header>

      <main className={cn("flex flex-1 flex-col", preview && "[&_[data-enter]>*]:animate-none")}>
        {title ? (
          <TitlePage title={title} index={index} basePath={basePath} />
        ) : renderBlocks ? (
          renderBlocks(blocks, {
            address,
            host,
            siteTitle: content.title,
            catalog: index,
            preview,
            live,
            basePath,
            demoThreads,
            blocks,
          })
        ) : visible.length === 0 ? (
          <div className={cn(CWRAP, "flex flex-col gap-4 py-16 @3xl:py-24")} data-enter>
            {page.path && <span className="label">{page.title}</span>}
            <h1 className="font-display text-ch1 font-medium">{content.title}</h1>
            <div className="mt-6 max-w-xl rounded-lg border border-dashed border-line-2 p-6 @lg:p-8">
              <p className="font-display text-h3 font-medium">{t.empty}</p>
              <p className="mt-2 text-ink-2">{t.emptyLead}</p>
            </div>
          </div>
        ) : (
          <Blocks
            blocks={blocks}
            ctx={{
              address,
              host,
              siteTitle: content.title,
              catalog: index,
              preview,
              live,
              basePath,
              demoThreads,
            }}
          />
        )}
      </main>

      {live && <ViewBeacon />}
      <SiteEffectsOverlay
        effects={content.theme.effects}
        accent={content.theme.accent}
        preview={preview}
      />
      <footer className="border-t border-line">
        <div
          className={cn(
            CWRAP,
            "flex min-h-[88px] flex-wrap items-center justify-between gap-4 py-6 text-sm text-muted",
          )}
        >
          <span>{content.title}</span>
          <span className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {live && <ReportButton />}
            <MadeWith />
          </span>
        </div>
      </footer>
    </SiteScope>
  );
}
