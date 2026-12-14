/**
 * Fills an existing account with ready cards built from the showcase samples:
 * - business card (/ui/sample, slug `anna`),
 * - personal card (/ui/sample/personal, slug `sasha`),
 * - gothic card (/ui/sample/gothic, slug `mira`),
 * - ZXC personal card (/ui/sample/zxc, slug `guru`, use `--only zxc` on a 3-site free plan
 *   or `--with-zxc` on a higher plan).
 * Goes through the public API like the cabinet does.
 *
 *   node scripts/seed-demo.mjs --email test@zxc.local --password test-password-123
 *   node scripts/seed-demo.mjs --email test@zxc.local --password test-password-123 --only zxc
 *
 * Options: --api http://localhost:8000, --origin http://localhost:3000,
 * --business anna, --personal sasha, --gothic mira, --zxc guru (slugs),
 * --only zxc (seed only the ZXC personal card), --with-zxc (also seed ZXC alongside the 3 defaults).
 * Re-running recreates the sites; catalog titles and posts are matched by name and not duplicated.
 * Needs Node 22.18+ (imports the TypeScript samples with type stripping).
 */
import { readFile } from "node:fs/promises";
import { parseArgs } from "node:util";

import { SAMPLE_BUSINESS_BLOCKS } from "../src/blocks/sample.ts";
import {
  DEMO_FILES,
  SAMPLE_GOTHIC_BLOCKS,
  SAMPLE_GOTHIC_THEME,
  demo,
} from "../src/blocks/sample-gothic.ts";
import {
  SAMPLE_CATALOG,
  SAMPLE_GAMES_BLOCKS,
  SAMPLE_PERSONAL_BLOCKS,
} from "../src/blocks/sample-personal.ts";
import {
  SAMPLE_ZXC_BLOCKS,
  SAMPLE_ZXC_CATALOG,
  SAMPLE_ZXC_THEME,
  ZXC_DEMO_FILES,
  zxcAsset,
} from "../src/blocks/sample-zxc.ts";

const { values: opts } = parseArgs({
  options: {
    email: { type: "string" },
    password: { type: "string" },
    api: { type: "string", default: "http://localhost:8000" },
    origin: { type: "string", default: "http://localhost:3000" },
    business: { type: "string", default: "anna" },
    personal: { type: "string", default: "sasha" },
    gothic: { type: "string", default: "mira" },
    zxc: { type: "string", default: "guru" },
    only: { type: "string", default: "" },
    "with-zxc": { type: "boolean", default: false },
  },
});

if (!opts.email || !opts.password) {
  console.error("Usage: node scripts/seed-demo.mjs --email <email> --password <password>");
  process.exit(2);
}

let cookie = "";

async function call(method, path, body) {
  const response = await fetch(`${opts.api}${path}`, {
    method,
    headers: {
      Origin: opts.origin,
      ...(cookie ? { Cookie: cookie } : {}),
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const setCookie = response.headers.get("set-cookie");
  if (setCookie) cookie = setCookie.split(";")[0];
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const error = data?.error ?? data;
    throw new Error(`${method} ${path} → ${response.status}: ${JSON.stringify(error)}`);
  }
  return data;
}

/** Copies `value` without the given top-level keys. */
function omit(value, ...keys) {
  const copy = { ...value };
  for (const key of keys) delete copy[key];
  return copy;
}

/** Replaces sample ids/urls (in blocks, entries, posts) with the values the API gave. */
function remap(value, pairs) {
  let json = JSON.stringify(value);
  for (const [from, to] of pairs) json = json.replaceAll(from, to);
  return JSON.parse(json);
}

function mimeOf(file) {
  if (file.endsWith(".mp3")) return "audio/mpeg";
  if (file.endsWith(".wav")) return "audio/wav";
  if (file.endsWith(".ogg")) return "audio/ogg";
  if (file.endsWith(".mp4")) return "video/mp4";
  if (file.endsWith(".png")) return "image/png";
  if (file.endsWith(".jpg") || file.endsWith(".jpeg")) return "image/jpeg";
  return "image/webp";
}

/** Uploads files from `public/<dir>/`; returns [sample id or url, uploaded id or url] pairs. */
async function uploadFiles(dir, entries, resolveSample) {
  const pairs = [];
  for (const [name, { file }] of Object.entries(entries)) {
    const audio = /\.(mp3|wav|ogg|flac|m4a)$/i.test(file);
    const video = file.endsWith(".mp4");
    const form = new FormData();
    const bytes = await readFile(new URL(`../public/${dir}/${file}`, import.meta.url));
    const uploadName = file.split("/").pop() || file;
    form.append("file", new Blob([bytes], { type: mimeOf(file) }), uploadName);
    form.append("purpose", audio ? "audio" : video ? "video" : "image");
    const response = await fetch(`${opts.api}/api/media`, {
      method: "POST",
      headers: { Origin: opts.origin, Cookie: cookie },
      body: form,
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(`upload ${file} → ${response.status}: ${JSON.stringify(data)}`);
    const sample = resolveSample(name);
    pairs.push([sample.id, data.id], [sample.url, data.url]);
  }
  console.log(`  uploaded ${Object.keys(entries).length} files from public/${dir}`);
  return pairs;
}

async function recreateSite(kind, slug, title) {
  const { sites } = await call("GET", "/api/sites");
  const old = sites.find((s) => s.slug === slug);
  if (old) {
    await call("DELETE", `/api/sites/${old.id}`);
    console.log(`  removed old ${slug}`);
  }
  return call("POST", "/api/sites", { kind, slug, title });
}

async function seedCatalog(sourceCatalog, mediaPairs = []) {
  const existing = await call("GET", "/api/catalog");
  const byName = new Map(existing.titles.map((t) => [`${t.kind}:${t.name}`, t.id]));
  const ids = new Map();

  // Series first, so their parts can point at them.
  const titles = [...sourceCatalog.titles].sort(
    (a, b) => Number(b.is_series) - Number(a.is_series),
  );
  const bodyOf = (t) => remap(omit(t, "id", "updated_at"), [...mediaPairs, ...ids]);
  let created = 0;
  const withLinks = [];
  for (const t of titles) {
    const found = byName.get(`${t.kind}:${t.name}`);
    if (found) {
      ids.set(t.id, found);
      continue;
    }
    // «Related» links may point at titles that do not exist yet: add them in a second pass.
    const body = bodyOf(t);
    const related = body.entry?.details?.related ?? [];
    if (related.length) {
      body.entry.details.related = [];
      withLinks.push(t);
    }
    const saved = await call("POST", "/api/catalog/titles", body);
    ids.set(t.id, saved.id);
    created += 1;
  }
  for (const t of withLinks) {
    await call("PUT", `/api/catalog/titles/${ids.get(t.id)}`, bodyOf(t));
  }

  const headings = new Set(existing.posts.map((p) => p.heading));
  for (const post of sourceCatalog.posts) {
    if (headings.has(post.heading)) continue;
    await call("POST", "/api/catalog/posts", remap(omit(post, "id"), [...mediaPairs, ...ids]));
  }
  console.log(`  catalog: ${created} new titles, ${titles.length - created} already there`);
  return ids;
}

async function seedZxc() {
  console.log("ZXC personal card");
  const files = await uploadFiles("zxc", ZXC_DEMO_FILES, zxcAsset);
  const ids = await seedCatalog(SAMPLE_ZXC_CATALOG, files);
  const site = await recreateSite("personal", opts.zxc, "Александр Кулебякин · ZXC");
  await call("PUT", `/api/sites/${site.id}/pages/${site.pages[0].id}/blocks`, {
    blocks: remap(SAMPLE_ZXC_BLOCKS, [...files, ...ids]),
  });
  await call("PATCH", `/api/sites/${site.id}`, {
    ...SAMPLE_ZXC_THEME,
    seo_title: "Александр Кулебякин — ZXC медиа-архив",
    seo_description:
      "Dark Souls III, Cyberpunk 2077, Dota 2, аниме, фильмы и сериалы в стиле zxc.guru.",
  });
  await call("POST", `/api/sites/${site.id}/publish`);
  console.log(`  published: ${site.host}`);
}

async function main() {
  await call("POST", "/api/auth/login", { email: opts.email, password: opts.password });
  console.log(`Signed in as ${opts.email}`);

  if (opts.only === "zxc") {
    await seedZxc();
    return;
  }

  console.log("Business card");
  const business = await recreateSite("business", opts.business, "Анна Волкова");
  const blocks = SAMPLE_BUSINESS_BLOCKS.map((b) =>
    b.type === "hero" ? { ...b, settings: { ...b.settings, pattern: "circuit" } } : b,
  );
  await call("PUT", `/api/sites/${business.id}/pages/${business.pages[0].id}/blocks`, { blocks });
  await call("PATCH", `/api/sites/${business.id}`, {
    accent: "#5ab9fc",
    second: "#ffb545",
    seo_title: "Анна Волкова — продуктовый дизайнер",
  });
  await call("POST", `/api/sites/${business.id}/publish`);
  console.log(`  published: ${business.host}`);

  console.log("Personal card");
  const ids = await seedCatalog(SAMPLE_CATALOG);
  const personal = await recreateSite("personal", opts.personal, "Саша Орлов");
  await call("PUT", `/api/sites/${personal.id}/pages/${personal.pages[0].id}/blocks`, {
    blocks: remap(SAMPLE_PERSONAL_BLOCKS, ids),
  });
  const games = await call("POST", `/api/sites/${personal.id}/pages`, {
    path: "games",
    title: "Игры",
  });
  await call("PUT", `/api/sites/${personal.id}/pages/${games.id}/blocks`, {
    blocks: remap(SAMPLE_GAMES_BLOCKS, ids),
  });
  await call("PATCH", `/api/sites/${personal.id}`, { accent: "#b6ff2e", second: "#ff4f8b" });
  await call("POST", `/api/sites/${personal.id}/publish`);
  console.log(`  published: ${personal.host}`);

  console.log("Gothic card");
  const files = await uploadFiles("demo", DEMO_FILES, demo);
  const gothic = await recreateSite("business", opts.gothic, "Мира Чернова");
  await call("PUT", `/api/sites/${gothic.id}/pages/${gothic.pages[0].id}/blocks`, {
    blocks: remap(SAMPLE_GOTHIC_BLOCKS, files),
  });
  await call("PATCH", `/api/sites/${gothic.id}`, {
    ...SAMPLE_GOTHIC_THEME,
    seo_title: "Мира Чернова — готическая иллюстрация и тату",
  });
  await call("POST", `/api/sites/${gothic.id}/publish`);
  console.log(`  published: ${gothic.host}`);

  if (opts["with-zxc"]) {
    await seedZxc();
  }
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
