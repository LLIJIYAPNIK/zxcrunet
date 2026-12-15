"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";

import { CollageEditor } from "@/components/builder/CollageEditor";
import { MoodboardEditor } from "@/components/builder/MoodboardEditor";
import { ColorPicker } from "@/components/theme/ColorPicker";
import { Segmented } from "@/components/ui/Segmented";
import { ru } from "@/i18n/ru";
import { favoriteCharacters, initials } from "@/lib/catalog/catalog";
import { cn } from "@/lib/cn";

import { useCatalog } from "./catalog-context";
import { EDITORIAL_EDITORS } from "./editorial-editors";
import { CarouselEditor, VideoEditor } from "./media-editors";

import {
  ChipsField,
  LinkField,
  ListField,
  MediaField,
  NumberField,
  PatternField,
  RangeField,
  SelectField,
  TextField,
  TitlePicker,
  ToggleField,
} from "./fields";
import {
  CARD_ASPECTS,
  CONTACT_KINDS,
  FASTENERS,
  FRAME_STYLES,
  GRADES,
  HERO_LAYOUTS,
  HERO_NOTE_POSITIONS,
  KIND_TITLES,
  MEDIA_SHAPES,
  SHELF_STYLES,
  STYLE_TITLES,
  TITLE_KINDS,
  type AnyBlock,
  type ContactKind,
  type SettingsOf,
} from "./schemas";

const f = ru.builder.fields;
const h = ru.builder.hero;

type EditorProps<T extends AnyBlock["type"]> = {
  value: SettingsOf<T>;
  onChange: (value: SettingsOf<T>) => void;
};

function Stack({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-5">{children}</div>;
}

const HERO_SWATCHES = [
  "#ffe2e3",
  "#ebc1c2",
  "#c81422",
  "#e7c882",
  "#5ab9fc",
  "#b8ff3b",
  "#d48cff",
  "#ffffff",
] as const;

function HeroAccentField({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-ink-2">{h.accentColor}</span>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-xs text-muted hover:text-ink"
          >
            {ru.builder.collage.colorReset}
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {HERO_SWATCHES.map((hex) => (
          <button
            key={hex}
            type="button"
            aria-label={`${h.accentColor}: ${hex}`}
            onClick={() => onChange(hex)}
            className={cn(
              "size-6 rounded-full border transition-transform hover:scale-110",
              value?.toLowerCase() === hex
                ? "border-accent ring-2 ring-accent/50"
                : "border-white/25",
            )}
            style={{ backgroundColor: hex }}
          />
        ))}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="rounded-full border border-line-2 bg-surface px-2.5 py-1 font-mono text-[11px] text-ink-2 hover:border-accent"
        >
          {value ?? "Свой"}
        </button>
      </div>
      {open && (
        <ColorPicker
          label={h.accentColor}
          value={value ?? "#ffe2e3"}
          onChange={(hex) => onChange(hex)}
        />
      )}
    </div>
  );
}

function HeroEditor({ value: v, onChange }: EditorProps<"hero">) {
  const set = (patch: Partial<SettingsOf<"hero">>) => onChange({ ...v, ...patch });
  const richTitle = v.layout === "editorial" || v.layout === "dual-art" || v.layout === "poster";
  const st = ru.builder.studio;

  return (
    <Stack>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-2">{h.layout}</span>
        <div
          role="group"
          aria-label={h.layout}
          className="grid grid-cols-2 gap-1.5 rounded-md border border-line bg-surface p-1.5"
        >
          {HERO_LAYOUTS.map((l) => {
            const active = v.layout === l;
            return (
              <button
                key={l}
                type="button"
                aria-pressed={active}
                onClick={() => set({ layout: l })}
                className={cn(
                  "min-h-10 rounded-[9px] px-2.5 py-1.5 text-center text-[14px] leading-tight font-medium transition-colors duration-200",
                  active ? "bg-accent text-accent-ink" : "text-ink-2 hover:text-ink",
                )}
              >
                {h.layouts[l]}
              </button>
            );
          })}
        </div>
        <p className="text-[13px] text-muted">{h.layoutHints[v.layout]}</p>
      </div>

      <TextField label={f.label} value={v.label} max={80} onChange={(label) => set({ label })} />
      <TextField
        label={f.title}
        value={v.title}
        hint={richTitle ? h.titleHint : undefined}
        onChange={(title) => set({ title })}
      />
      <TextField
        label={f.lead}
        value={v.lead}
        max={1200}
        multiline
        onChange={(lead) => set({ lead })}
      />
      <LinkField label={f.primary} value={v.primary} onChange={(primary) => set({ primary })} />
      <LinkField
        label={f.secondary}
        value={v.secondary}
        onChange={(secondary) => set({ secondary })}
      />

      {v.layout === "card" && (
        <>
          <MediaField
            label={f.avatar}
            purpose="image"
            value={v.avatar}
            onChange={(avatar) => set({ avatar })}
          />
          <TextField
            label={f.cardName}
            value={v.card_name}
            max={80}
            onChange={(card_name) => set({ card_name })}
          />
          <TextField
            label={f.cardRole}
            value={v.card_role}
            max={80}
            onChange={(card_role) => set({ card_role })}
          />
          <ChipsField
            label={f.chips}
            value={v.chips}
            max={6}
            onChange={(chips) => set({ chips })}
          />
          <PatternField
            label={f.cardPattern}
            value={v.pattern}
            onChange={(pattern) => set({ pattern })}
          />
        </>
      )}

      {v.layout === "collage" && (
        <div className="flex flex-col gap-3">
          <span className="text-sm font-medium text-ink-2">{h.media}</span>
          {v.media.map((item, i) => (
            <MediaField
              key={item.id}
              label={`${i + 1}`}
              purpose="visual"
              value={item}
              onChange={(next) =>
                set({
                  media: next
                    ? v.media.map((m, j) => (j === i ? next : m))
                    : v.media.filter((_, j) => j !== i),
                })
              }
            />
          ))}
          {v.media.length < 6 && (
            <MediaField
              key={`new-${v.media.length}`}
              label={`${v.media.length + 1}`}
              purpose="visual"
              value={null}
              onChange={(next) => next && set({ media: [...v.media, next] })}
            />
          )}
          <p className="text-sm text-muted">{h.mediaHint}</p>
        </div>
      )}

      {v.layout === "fullscreen" && (
        <>
          <MediaField
            label={h.background}
            purpose="visual"
            value={v.background}
            onChange={(background) => set({ background })}
          />
          <MediaField
            label={h.backgroundMobile}
            purpose="visual"
            hint={h.backgroundMobileHint}
            value={v.background_mobile}
            onChange={(background_mobile) => set({ background_mobile })}
          />
          <RangeField
            label={h.bgPosX}
            value={v.bg_pos_x}
            onChange={(bg_pos_x) => set({ bg_pos_x })}
          />
          <RangeField
            label={h.bgPosY}
            value={v.bg_pos_y}
            onChange={(bg_pos_y) => set({ bg_pos_y })}
          />
          <RangeField
            label={h.dim}
            value={v.dim}
            max={90}
            onChange={(dim) => set({ dim: Math.min(90, dim) })}
          />
          <Segmented
            label={h.align}
            value={v.align}
            onChange={(align) => set({ align })}
            options={(["left", "center"] as const).map((a) => ({
              value: a,
              label: h.aligns[a],
            }))}
          />
        </>
      )}

      {v.layout === "editorial" && (
        <>
          <MediaField
            label={h.background}
            purpose="visual"
            value={v.background}
            onChange={(background) => set({ background })}
          />
          <MediaField
            label={h.backgroundMobile}
            purpose="visual"
            hint={h.backgroundMobileHint}
            value={v.background_mobile}
            onChange={(background_mobile) => set({ background_mobile })}
          />
          <RangeField
            label={h.bgPosX}
            value={v.bg_pos_x}
            onChange={(bg_pos_x) => set({ bg_pos_x })}
          />
          <RangeField
            label={h.bgPosY}
            value={v.bg_pos_y}
            onChange={(bg_pos_y) => set({ bg_pos_y })}
          />
          <RangeField
            label={h.dim}
            value={v.dim}
            max={90}
            onChange={(dim) => set({ dim: Math.min(90, dim) })}
          />
          <ToggleField
            label={h.edgeFade}
            checked={v.edge_fade}
            onChange={(edge_fade) => set({ edge_fade })}
          />
          <TextField
            label={h.chalkTag}
            value={v.chalk_tag}
            max={80}
            onChange={(chalk_tag) => set({ chalk_tag })}
          />
          <SelectField
            label={h.notePosition}
            value={v.note_position}
            options={HERO_NOTE_POSITIONS.map((p) => ({ value: p, label: h.notePositions[p] }))}
            onChange={(note_position) => set({ note_position })}
          />
          <HeroAccentField
            value={v.accent_color}
            onChange={(accent_color) => set({ accent_color })}
          />
          <TextField
            label={h.scrollLabel}
            value={v.scroll_label}
            max={80}
            onChange={(scroll_label) => set({ scroll_label })}
          />
          {v.scroll_label && (
            <TextField
              label={h.scrollHref}
              value={v.scroll_href ?? ""}
              max={500}
              onChange={(raw) => set({ scroll_href: raw.trim() ? raw.trim() : null })}
            />
          )}
        </>
      )}

      {v.layout === "dual-art" && (
        <>
          <MediaField
            label={h.artLeft}
            purpose="visual"
            value={v.art_left}
            onChange={(art_left) => set({ art_left })}
          />
          <MediaField
            label={h.artRight}
            purpose="visual"
            value={v.art_right}
            onChange={(art_right) => set({ art_right })}
          />
          <ToggleField
            label={h.mirrorRight}
            checked={v.mirror_right}
            onChange={(mirror_right) => set({ mirror_right })}
          />
          <RangeField
            label={h.bgPosX}
            value={v.bg_pos_x}
            onChange={(bg_pos_x) => set({ bg_pos_x })}
          />
          <RangeField
            label={h.bgPosY}
            value={v.bg_pos_y}
            onChange={(bg_pos_y) => set({ bg_pos_y })}
          />
          <RangeField
            label={h.dim}
            value={v.dim}
            max={90}
            onChange={(dim) => set({ dim: Math.min(90, dim) })}
          />
          <TextField
            label={h.topBadge}
            value={v.top_badge}
            max={80}
            onChange={(top_badge) => set({ top_badge })}
          />
          <TextField
            label={h.sideNote}
            value={v.side_note}
            max={80}
            onChange={(side_note) => set({ side_note })}
          />
          <HeroAccentField
            value={v.accent_color}
            onChange={(accent_color) => set({ accent_color })}
          />
        </>
      )}

      {v.layout === "poster" && (
        <>
          <MediaField
            label={h.posterMedia}
            purpose="visual"
            value={v.background}
            onChange={(background) => set({ background })}
          />
          <RangeField
            label={h.bgPosX}
            value={v.bg_pos_x}
            onChange={(bg_pos_x) => set({ bg_pos_x })}
          />
          <RangeField
            label={h.bgPosY}
            value={v.bg_pos_y}
            onChange={(bg_pos_y) => set({ bg_pos_y })}
          />
          <SelectField
            label={h.posterAspect}
            value={v.poster_aspect}
            options={CARD_ASPECTS.map((a) => ({ value: a, label: a }))}
            onChange={(poster_aspect) => set({ poster_aspect })}
          />
          <SelectField
            label={h.posterFrame}
            value={v.poster_frame}
            options={FRAME_STYLES.map((id) => ({ value: id, label: st.frames[id] }))}
            onChange={(poster_frame) => set({ poster_frame })}
          />
          <SelectField
            label={h.posterShape}
            value={v.poster_shape}
            options={MEDIA_SHAPES.map((id) => ({ value: id, label: st.shapes[id] }))}
            onChange={(poster_shape) => set({ poster_shape })}
          />
          <SelectField
            label={h.posterFastener}
            value={v.poster_fastener}
            options={FASTENERS.map((id) => ({ value: id, label: st.fasteners[id] }))}
            onChange={(poster_fastener) => set({ poster_fastener })}
          />
          <TextField
            label={h.posterCaption}
            value={v.poster_caption}
            max={80}
            onChange={(poster_caption) => set({ poster_caption })}
          />
          <HeroAccentField
            value={v.accent_color}
            onChange={(accent_color) => set({ accent_color })}
          />
        </>
      )}
    </Stack>
  );
}

function FactsEditor({ value: v, onChange }: EditorProps<"facts">) {
  return (
    <ListField
      label={f.items}
      items={v.items}
      max={10}
      make={() => ({ value: "1", label: "" })}
      title={(item) => item.value || "—"}
      onChange={(items) => onChange({ ...v, items })}
    >
      {(item, update) => (
        <>
          <TextField
            label={f.value}
            value={item.value}
            max={16}
            onChange={(value) => update({ ...item, value })}
          />
          <TextField
            label={f.text}
            value={item.label}
            onChange={(label) => update({ ...item, label })}
          />
        </>
      )}
    </ListField>
  );
}

function ExperienceEditor({ value: v, onChange }: EditorProps<"experience">) {
  return (
    <Stack>
      <TextField
        label={f.label}
        value={v.label}
        max={80}
        onChange={(label) => onChange({ ...v, label })}
      />
      <TextField label={f.title} value={v.title} onChange={(title) => onChange({ ...v, title })} />
      <ListField
        label={f.items}
        items={v.items}
        max={20}
        make={() => ({ title: "", text: "", current: false })}
        title={(item) => item.title || "—"}
        onChange={(items) => onChange({ ...v, items })}
      >
        {(item, update) => (
          <>
            <TextField
              label={f.title}
              value={item.title}
              max={80}
              onChange={(title) => update({ ...item, title })}
            />
            <TextField
              label={f.text}
              value={item.text}
              max={1200}
              multiline
              onChange={(text) => update({ ...item, text })}
            />
            <ToggleField
              label={f.current}
              checked={item.current}
              onChange={(current) => update({ ...item, current })}
            />
          </>
        )}
      </ListField>
    </Stack>
  );
}

function ProjectsEditor({ value: v, onChange }: EditorProps<"projects">) {
  const set = (patch: Partial<SettingsOf<"projects">>) => onChange({ ...v, ...patch });
  return (
    <Stack>
      <Segmented
        label="Сетка проектов"
        value={v.layout ?? "grid"}
        onChange={(layout) => set({ layout })}
        options={[
          { value: "grid", label: "Сетка" },
          { value: "zxc", label: "ZXC" },
          { value: "list", label: "Список" },
        ]}
      />
      <TextField label={f.label} value={v.label} max={80} onChange={(label) => set({ label })} />
      <TextField label={f.title} value={v.title} onChange={(title) => set({ title })} />
      <LinkField label={f.allLink} value={v.all_link} onChange={(all_link) => set({ all_link })} />
      <ListField
        label={f.items}
        items={v.items}
        max={12}
        make={() => ({ label: "", title: "", text: "", tags: [], link: null })}
        title={(item) => item.title || "—"}
        onChange={(items) => onChange({ ...v, items })}
      >
        {(item, update) => (
          <>
            <TextField
              label={f.label}
              value={item.label}
              max={80}
              onChange={(label) => update({ ...item, label })}
            />
            <TextField
              label={f.title}
              value={item.title}
              max={80}
              onChange={(title) => update({ ...item, title })}
            />
            <TextField
              label={f.text}
              value={item.text}
              max={1200}
              multiline
              onChange={(text) => update({ ...item, text })}
            />
            <ChipsField
              label={f.tags}
              value={item.tags}
              onChange={(tags) => update({ ...item, tags })}
            />
            <LinkField
              label={f.projectLink}
              value={item.link}
              onChange={(link) => update({ ...item, link })}
            />
          </>
        )}
      </ListField>
    </Stack>
  );
}

function InterestsEditor({ value: v, onChange }: EditorProps<"interests">) {
  return (
    <Stack>
      <TextField
        label={f.label}
        value={v.label}
        max={80}
        onChange={(label) => onChange({ ...v, label })}
      />
      <ChipsField
        label={f.chips}
        value={v.items}
        max={24}
        onChange={(items) => onChange({ ...v, items })}
      />
    </Stack>
  );
}

const gradeOptions = GRADES.map((g) => ({ value: g, label: ru.builder.grades[g] }));

function StackEditor({ value: v, onChange }: EditorProps<"stack">) {
  return (
    <Stack>
      <TextField
        label={f.label}
        value={v.label}
        max={80}
        onChange={(label) => onChange({ ...v, label })}
      />
      <TextField label={f.title} value={v.title} onChange={(title) => onChange({ ...v, title })} />
      <ListField
        label={f.skills}
        items={v.items}
        max={24}
        make={() => ({ name: "", grade: "" as const, level: 50, note: "" })}
        title={(item) =>
          [item.name || "—", item.grade && ru.builder.grades[item.grade]]
            .filter(Boolean)
            .join(" · ")
        }
        onChange={(items) => onChange({ ...v, items })}
      >
        {(item, update) => (
          <>
            <TextField
              label={f.skill}
              value={item.name}
              max={40}
              onChange={(name) => update({ ...item, name })}
            />
            <SelectField
              label={f.grade}
              value={item.grade}
              options={gradeOptions}
              onChange={(grade) => update({ ...item, grade })}
            />
            <RangeField
              label={f.level}
              hint={f.levelHint}
              value={item.level}
              onChange={(level) => update({ ...item, level })}
            />
            <TextField
              label={f.skillNote}
              value={item.note}
              max={80}
              onChange={(note) => update({ ...item, note })}
            />
          </>
        )}
      </ListField>
    </Stack>
  );
}

const URL_HINT: Record<ContactKind, (value: string) => string> = {
  telegram: (v) => `https://t.me/${v.replace(/^@/, "")}`,
  github: (v) => `https://github.com/${v.replace(/^@/, "")}`,
  email: (v) => `mailto:${v}`,
  phone: (v) => `tel:${v.replace(/[^\d+]/g, "")}`,
  vk: (v) => `https://vk.com/${v.replace(/^@/, "")}`,
  linkedin: (v) => `https://www.linkedin.com/in/${v.replace(/^@/, "")}`,
  website: (v) => (/^https?:\/\//.test(v) ? v : `https://${v}`),
};

function ContactsEditor({ value: v, onChange }: EditorProps<"contacts">) {
  const kinds = ru.builder.contactKinds;
  const set = (patch: Partial<SettingsOf<"contacts">>) => onChange({ ...v, ...patch });
  return (
    <Stack>
      <Segmented
        label="Раскладка контактов"
        value={v.layout ?? "cards"}
        onChange={(layout) => set({ layout })}
        options={[
          { value: "cards", label: "Карточки" },
          { value: "zxc", label: "ZXC-экран" },
        ]}
      />
      {v.layout === "zxc" && (
        <>
          <TextField
            label="Надзаголовок"
            value={v.eyebrow ?? ""}
            max={80}
            placeholder="Я абсолют"
            onChange={(eyebrow) => set({ eyebrow })}
          />
          <MediaField
            label="Фоновый ч/б арт справа"
            purpose="image"
            value={v.background ?? null}
            onChange={(background) => set({ background })}
          />
        </>
      )}
      <TextField label={f.title} value={v.title} onChange={(title) => set({ title })} />
      <TextField
        label={f.titleMuted}
        value={v.title_muted}
        max={80}
        onChange={(title_muted) => set({ title_muted })}
      />
      <ListField
        label={f.items}
        items={v.items}
        max={8}
        make={() => ({ kind: "email" as ContactKind, label: kinds.email, value: "", url: "" })}
        title={(item) => item.label || kinds[item.kind]}
        onChange={(items) => onChange({ ...v, items })}
      >
        {(item, update) => (
          <>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-ink-2">
              {f.kind}
              <select
                value={item.kind}
                onChange={(e) => {
                  const kind = e.target.value as ContactKind;
                  update({
                    ...item,
                    kind,
                    label: kinds[kind],
                    url: item.value ? URL_HINT[kind](item.value) : item.url,
                  });
                }}
                className="h-12 rounded-md border border-line-2 bg-surface px-3 text-base text-ink"
              >
                {CONTACT_KINDS.map((kind) => (
                  <option key={kind} value={kind}>
                    {kinds[kind]}
                  </option>
                ))}
              </select>
            </label>
            <TextField
              label={f.value}
              value={item.value}
              max={80}
              onChange={(value) => update({ ...item, value, url: URL_HINT[item.kind](value) })}
            />
            <TextField
              label={f.linkUrl}
              value={item.url}
              max={500}
              onChange={(url) => update({ ...item, url: url.trim() })}
            />
          </>
        )}
      </ListField>
    </Stack>
  );
}

function ResumeEditor({ value: v, onChange }: EditorProps<"resume">) {
  return (
    <Stack>
      <TextField
        label={f.linkLabel}
        value={v.label}
        max={80}
        onChange={(label) => onChange({ ...v, label })}
      />
      <MediaField
        label={f.file}
        purpose="resume"
        value={v.file}
        onChange={(file) => onChange({ ...v, file })}
      />
    </Stack>
  );
}

// --- personal blocks --------------------------------------------------------------

const cf = ru.catalog.fields;
const pf = ru.builder.personal;
const kindOptions = TITLE_KINDS.map((k) => ({ value: k, label: KIND_TITLES[k] }));

/** Label and title, the first two fields of almost every personal block. */
function Heading<T extends { label: string; title: string }>({
  value: v,
  onChange,
}: {
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <>
      <TextField
        label={f.label}
        value={v.label}
        max={80}
        onChange={(label) => onChange({ ...v, label })}
      />
      <TextField label={f.title} value={v.title} onChange={(title) => onChange({ ...v, title })} />
    </>
  );
}

function ProfileEditor({ value: v, onChange }: EditorProps<"profile">) {
  const set = (patch: Partial<SettingsOf<"profile">>) => onChange({ ...v, ...patch });
  const isZxc = v.layout === "zxc";
  return (
    <Stack>
      <Segmented
        label="Раскладка шапки"
        value={v.layout ?? "banner"}
        onChange={(layout) => set({ layout })}
        options={[
          { value: "banner", label: "Баннер" },
          { value: "zxc", label: "ZXC (двойной арт)" },
        ]}
      />
      {isZxc ? (
        <>
          <MediaField
            label="Левый фоновый арт"
            purpose="image"
            value={v.art_left ?? null}
            onChange={(art_left) => set({ art_left })}
          />
          <MediaField
            label="Правый фоновый арт"
            purpose="image"
            value={v.art_right ?? null}
            onChange={(art_right) => set({ art_right })}
          />
          <ToggleField
            label="Отразить правый арт по горизонтали"
            checked={v.mirror_right ?? true}
            onChange={(mirror_right) => set({ mirror_right })}
          />
          <TextField
            label="Индекс сверху (например, 0/13/0 SF MID)"
            value={v.index_text ?? ""}
            max={80}
            onChange={(index_text) => set({ index_text })}
          />
          <TextField
            label="Надзаголовок"
            value={v.eyebrow ?? ""}
            max={80}
            onChange={(eyebrow) => set({ eyebrow })}
          />
          <TextField
            label={f.title}
            value={v.title}
            multiline
            onChange={(title) => set({ title })}
          />
          <TextField
            label="Строка роли / ника"
            value={v.role_line ?? ""}
            max={80}
            onChange={(role_line) => set({ role_line })}
          />
          <TextField
            label={f.lead}
            value={v.lead}
            max={1200}
            multiline
            onChange={(lead) => set({ lead })}
          />
          <TextField
            label="Вертикальная подпись справа"
            value={v.side_note ?? ""}
            max={80}
            onChange={(side_note) => set({ side_note })}
          />
          <LinkField
            label="Ссылка-действие (например, Открыть полки ↓)"
            value={v.cta ?? null}
            onChange={(cta) => set({ cta })}
          />
          <TextField label={pf.mood} value={v.mood} max={80} onChange={(mood) => set({ mood })} />
        </>
      ) : (
        <>
          <MediaField
            label={pf.cover}
            purpose="image"
            value={v.cover}
            onChange={(cover) => set({ cover })}
          />
          <PatternField
            label={f.coverPattern}
            hint={f.coverPatternHint}
            value={v.pattern}
            onChange={(pattern) => set({ pattern })}
          />
          <MediaField
            label={f.avatar}
            purpose="image"
            value={v.avatar}
            onChange={(avatar) => set({ avatar })}
          />
          <TextField label={f.title} value={v.title} onChange={(title) => set({ title })} />
          <TextField
            label={f.lead}
            value={v.lead}
            max={1200}
            multiline
            onChange={(lead) => set({ lead })}
          />
          <TextField label={pf.mood} value={v.mood} max={80} onChange={(mood) => set({ mood })} />
        </>
      )}
    </Stack>
  );
}

function NowEditor({ value: v, onChange }: EditorProps<"now">) {
  return (
    <Stack>
      <TextField
        label={f.label}
        value={v.label}
        max={80}
        onChange={(label) => onChange({ ...v, label })}
      />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-sm font-medium text-ink-2">{pf.shelves}</legend>
        {TITLE_KINDS.map((kind) => (
          <ToggleField
            key={kind}
            label={KIND_TITLES[kind]}
            checked={v.kinds.includes(kind)}
            onChange={(on) =>
              onChange({
                ...v,
                kinds: on ? [...v.kinds, kind] : v.kinds.filter((k) => k !== kind),
              })
            }
          />
        ))}
      </fieldset>
      <NumberField
        label={pf.limit}
        value={v.limit}
        min={1}
        max={6}
        fallback={3}
        onChange={(limit) => onChange({ ...v, limit })}
      />
      <p className="text-sm text-muted">{pf.nowHint}</p>
    </Stack>
  );
}

function ShelfEditor({ value: v, onChange }: EditorProps<"shelf">) {
  const set = (patch: Partial<SettingsOf<"shelf">>) => onChange({ ...v, ...patch });
  return (
    <Stack>
      <SelectField
        label={pf.kind}
        value={v.kind}
        options={kindOptions}
        onChange={(kind) => set({ kind })}
      />
      <SelectField
        label={pf.style}
        value={v.style}
        options={SHELF_STYLES.map((s) => ({ value: s, label: STYLE_TITLES[s] }))}
        onChange={(style) => set({ style })}
      />
      {v.style === "cards" && !v.controls && (
        <Segmented
          label="Колонки сетки"
          value={String(v.columns ?? 4)}
          onChange={(cols) => set({ columns: Number(cols) as 2 | 3 | 4 })}
          options={[
            { value: "2", label: "2 колонки" },
            { value: "3", label: "3 колонки" },
            { value: "4", label: "4 колонки" },
          ]}
        />
      )}
      <ToggleField
        label={pf.controls}
        checked={v.controls}
        onChange={(controls) => set({ controls })}
      />
      <Heading value={v} onChange={onChange} />
      <TextField
        label={f.lead}
        value={v.lead}
        max={1200}
        multiline
        onChange={(lead) => set({ lead })}
      />
      <NumberField
        label={pf.limit}
        value={v.limit}
        min={1}
        max={60}
        fallback={12}
        onChange={(limit) => set({ limit })}
      />
      <LinkField label={pf.allLink} value={v.all_link} onChange={(all_link) => set({ all_link })} />
      <p className="text-sm text-muted">{pf.shelfHint}</p>
    </Stack>
  );
}

function CharactersEditor({ value: v, onChange }: EditorProps<"characters">) {
  const people = favoriteCharacters(useCatalog().catalog);
  return (
    <Stack>
      <Heading value={v} onChange={onChange} />
      <p className="text-sm text-muted">{pf.charactersHint}</p>
      {people.length ? (
        <ul className="flex flex-col gap-2">
          {people.map((p) => (
            <li
              key={`${p.title.id}-${p.name}`}
              className="flex items-center gap-3 rounded-md border border-line bg-bg p-2.5"
            >
              <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-raised text-sm font-medium">
                {p.avatar ? (
                  <Image
                    src={p.avatar.url}
                    alt=""
                    fill
                    sizes="40px"
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  initials(p.name)
                )}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <b className="truncate text-sm font-medium">{p.name}</b>
                <span className="truncate text-xs text-muted">
                  {[p.title.name, !p.avatar && pf.characterNoAvatar].filter(Boolean).join(" · ")}
                </span>
              </span>
              <a
                href={`/app/catalog/${p.title.id}`}
                target="_blank"
                rel="noopener"
                className="shrink-0 text-sm text-accent hover:text-ink"
              >
                {pf.characterEdit}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-2">{pf.charactersEmpty}</p>
      )}
    </Stack>
  );
}

function TopEditor({ value: v, onChange }: EditorProps<"top">) {
  const index = useCatalog();
  const free = () => index.catalog.titles.find((t) => !v.items.includes(t.id))?.id ?? "";
  return (
    <Stack>
      <Heading value={v} onChange={onChange} />
      <ListField
        label={pf.titles}
        items={v.items}
        max={10}
        min={0}
        make={free}
        title={(id) => index.get(id)?.name ?? "—"}
        onChange={(items) => onChange({ ...v, items: items.filter(Boolean) })}
      >
        {(id, update) => (
          <TitlePicker
            label={pf.title}
            value={id || null}
            allowEmpty={false}
            onChange={(next) => update(next ?? "")}
          />
        )}
      </ListField>
    </Stack>
  );
}

function ChallengeEditor({ value: v, onChange }: EditorProps<"challenge">) {
  const set = (patch: Partial<SettingsOf<"challenge">>) => onChange({ ...v, ...patch });
  return (
    <Stack>
      <TextField label={f.label} value={v.label} max={80} onChange={(label) => set({ label })} />
      <SelectField
        label={pf.kind}
        value={v.kind}
        options={kindOptions}
        onChange={(kind) => set({ kind })}
      />
      <NumberField
        label={pf.year}
        value={v.year}
        min={2000}
        max={2100}
        fallback={new Date().getFullYear()}
        onChange={(year) => set({ year })}
      />
      <NumberField
        label={pf.goal}
        value={v.goal}
        min={1}
        max={1000}
        fallback={1}
        onChange={(goal) => set({ goal })}
      />
      <p className="text-sm text-muted">{pf.challengeHint}</p>
    </Stack>
  );
}

function QuotesEditor({ value: v, onChange }: EditorProps<"quotes">) {
  const set = (patch: Partial<SettingsOf<"quotes">>) => onChange({ ...v, ...patch });
  return (
    <Stack>
      <Segmented
        label="Раскладка цитат"
        value={v.layout ?? "cards"}
        onChange={(layout) => set({ layout })}
        options={[
          { value: "cards", label: "Карточки" },
          { value: "editorial", label: "Журнал" },
        ]}
      />
      <Heading value={v} onChange={onChange} />
      <ListField
        label={f.items}
        items={v.items}
        max={20}
        make={() => ({ text: "", source: "", title_id: null })}
        title={(q) => q.text.slice(0, 40) || "—"}
        onChange={(items) => onChange({ ...v, items })}
      >
        {(q, update) => (
          <>
            <TextField
              label={pf.quote}
              value={q.text}
              max={1200}
              multiline
              onChange={(text) => update({ ...q, text })}
            />
            <TextField
              label={pf.source}
              value={q.source}
              onChange={(source) => update({ ...q, source })}
            />
            <TitlePicker
              label={pf.title}
              value={q.title_id}
              onChange={(title_id) => update({ ...q, title_id })}
            />
          </>
        )}
      </ListField>
    </Stack>
  );
}

function PlaylistEditor({ value: v, onChange }: EditorProps<"playlist">) {
  const index = useCatalog();
  const hasCatalog = index.catalog.titles.length > 0;
  const set = (patch: Partial<SettingsOf<"playlist">>) => onChange({ ...v, ...patch });
  return (
    <Stack>
      <Segmented
        label="Режим плеера"
        value={v.layout ?? "deck"}
        onChange={(layout) => set({ layout })}
        options={[
          { value: "deck", label: "Дека" },
          { value: "vinyl", label: "Винил" },
          { value: "list", label: "Список" },
        ]}
      />
      <Heading value={v} onChange={onChange} />
      <TextField
        label={f.lead}
        value={v.lead}
        max={1200}
        multiline
        onChange={(lead) => set({ lead })}
      />
      <ListField
        label={pf.tracks}
        items={v.items}
        max={30}
        make={() => ({
          track: "",
          artist: "",
          title_id: null,
          cover: null,
          url: null,
          audio: null,
          audio_url: null,
          duration: "",
        })}
        title={(t) => t.track || "—"}
        onChange={(items) => set({ items })}
      >
        {(t, update) => (
          <>
            <TextField
              label={cf.track}
              value={t.track}
              max={80}
              onChange={(track) => update({ ...t, track })}
            />
            <TextField
              label={cf.artist}
              value={t.artist}
              max={80}
              onChange={(artist) => update({ ...t, artist })}
            />
            <TextField
              label="Длительность (опционально)"
              value={t.duration ?? ""}
              max={16}
              placeholder="3:42"
              onChange={(duration) => update({ ...t, duration })}
            />
            <MediaField
              label="Обложка трека"
              purpose="image"
              hint={
                hasCatalog
                  ? "Если не задана, подтянется обложка привязанного тайтла."
                  : "Показывается на деке или в центре пластинки."
              }
              value={t.cover ?? null}
              onChange={(cover) => update({ ...t, cover })}
            />
            <MediaField
              label={cf.trackAudio}
              purpose="audio"
              hint={cf.trackAudioHint}
              value={t.audio ?? null}
              onChange={(audio) =>
                update({ ...t, audio: audio as SettingsOf<"playlist">["items"][number]["audio"] })
              }
            />
            <TextField
              label="Прямая ссылка на аудио (HTTPS)"
              value={t.audio_url ?? ""}
              max={500}
              placeholder="https://example.com/track.mp3"
              onChange={(audio_url) => update({ ...t, audio_url: audio_url.trim() || null })}
            />
            {hasCatalog && (
              <TitlePicker
                label={pf.title}
                value={t.title_id}
                onChange={(title_id) => update({ ...t, title_id })}
              />
            )}
            <TextField
              label="Ссылка на стриминг (Яндекс / Spotify)"
              value={t.url ?? ""}
              max={500}
              placeholder="https://"
              onChange={(url) => update({ ...t, url: url.trim() || null })}
            />
          </>
        )}
      </ListField>
    </Stack>
  );
}

function PostsEditor({ value: v, onChange }: EditorProps<"posts">) {
  const set = (patch: Partial<SettingsOf<"posts">>) => onChange({ ...v, ...patch });
  return (
    <Stack>
      <Segmented
        label="Сетка постов"
        value={v.layout ?? "grid"}
        onChange={(layout) => set({ layout })}
        options={[
          { value: "grid", label: "Сетка" },
          { value: "editorial", label: "Главная + лента" },
          { value: "list", label: "Строки" },
        ]}
      />
      <Heading value={v} onChange={onChange} />
      <SelectField
        label={pf.postKind}
        value={v.kind}
        options={[
          { value: "all", label: pf.allPosts },
          { value: "review", label: ru.catalog.postKinds.review },
          { value: "note", label: ru.catalog.postKinds.note },
        ]}
        onChange={(kind) => set({ kind })}
      />
      <NumberField
        label={pf.limit}
        value={v.limit}
        min={1}
        max={24}
        fallback={6}
        onChange={(limit) => set({ limit })}
      />
      <p className="text-sm text-muted">{pf.postsHint}</p>
    </Stack>
  );
}

export const EDITORS: { [T in AnyBlock["type"]]: (props: EditorProps<T>) => ReactNode } = {
  hero: HeroEditor,
  facts: FactsEditor,
  experience: ExperienceEditor,
  projects: ProjectsEditor,
  interests: InterestsEditor,
  stack: StackEditor,
  contacts: ContactsEditor,
  resume: ResumeEditor,
  profile: ProfileEditor,
  now: NowEditor,
  shelf: ShelfEditor,
  characters: CharactersEditor,
  top: TopEditor,
  challenge: ChallengeEditor,
  quotes: QuotesEditor,
  playlist: PlaylistEditor,
  posts: PostsEditor,
  video: VideoEditor,
  carousel: CarouselEditor,
  collage: CollageEditor,
  moodboard: MoodboardEditor,
  ...EDITORIAL_EDITORS,
};
