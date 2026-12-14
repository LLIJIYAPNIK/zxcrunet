"use client";

import { useState, type ReactNode } from "react";

import { DrawingStudio } from "@/components/builder/DrawingStudio";
import { FrameStyleFields } from "@/components/builder/FrameStyleFields";
import { ColorPicker } from "@/components/theme/ColorPicker";
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/ui/Segmented";
import { ru } from "@/i18n/ru";

import {
  ChipsField,
  LinkField,
  ListField,
  MediaField,
  NumberField,
  RangeField,
  SelectField,
  TextField,
  ToggleField,
} from "./fields";
import {
  CARD_ASPECTS,
  FRAME_STYLES,
  PHONE_THEMES,
  SHOWCASE_STYLES,
  type SettingsOf,
} from "./schemas";

type EditorProps<
  T extends "spotlight" | "gallery" | "split" | "marquee_banner" | "showcase" | "panorama" | "ask",
> = {
  value: SettingsOf<T>;
  onChange: (value: SettingsOf<T>) => void;
};

const st = ru.builder.studio;

function Stack({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-5">{children}</div>;
}

export function SpotlightEditor({ value: v, onChange }: EditorProps<"spotlight">) {
  const [drawOpen, setDrawOpen] = useState(false);
  const set = (patch: Partial<SettingsOf<"spotlight">>) => onChange({ ...v, ...patch });

  return (
    <Stack>
      <TextField
        label="Надзаголовок (меловой)"
        value={v.kicker}
        max={80}
        onChange={(kicker) => set({ kicker })}
      />
      <TextField
        label="Заголовок (*курсив акцент*)"
        value={v.title}
        onChange={(title) => set({ title })}
      />
      <TextField
        label="Описание"
        value={v.subtitle}
        max={1200}
        multiline
        onChange={(subtitle) => set({ subtitle })}
      />

      <ListField
        label="Обложки и миниатюры"
        items={v.thumbs}
        min={0}
        max={8}
        title={(item, i) => item.tag || `Обложка ${i + 1}`}
        make={() => ({
          media: v.thumbs[0]?.media ?? {
            id: "00000000-0000-0000-0000-000000000000",
            url: "/media/placeholder.webp",
          },
          tag: "",
          badge: "",
        })}
        onChange={(thumbs) => set({ thumbs })}
      >
        {(item, update) => (
          <div className="flex flex-col gap-3">
            <MediaField
              label="Фото обложки"
              purpose="image"
              value={item.media.url.includes("placeholder") ? null : item.media}
              onChange={(media) => media && update({ ...item, media })}
            />
            <TextField
              label="Подпись / автограф кадра"
              value={item.tag}
              max={80}
              onChange={(tag) => update({ ...item, tag })}
            />
            <TextField
              label="Бейдж (верхний правый угол)"
              value={item.badge}
              max={40}
              onChange={(badge) => update({ ...item, badge })}
            />
          </div>
        )}
      </ListField>

      <ListField
        label="Строка характеристик (Press Line)"
        items={v.press_items}
        min={0}
        max={6}
        title={(item, i) => item.label || `Поле ${i + 1}`}
        make={() => ({ label: "ISSUE", value: "EDITION" })}
        onChange={(press_items) => set({ press_items })}
      >
        {(item, update) => (
          <div className="grid grid-cols-2 gap-2">
            <TextField
              label="Метка"
              value={item.label}
              max={40}
              onChange={(label) => update({ ...item, label })}
            />
            <TextField
              label="Значение"
              value={item.value}
              max={60}
              onChange={(value) => update({ ...item, value })}
            />
          </div>
        )}
      </ListField>

      <div className="grid grid-cols-2 gap-3">
        <TextField
          label="Шапка обложки слева"
          value={v.masthead_left}
          max={60}
          onChange={(masthead_left) => set({ masthead_left })}
        />
        <TextField
          label="Шапка справа"
          value={v.masthead_right}
          max={40}
          onChange={(masthead_right) => set({ masthead_right })}
        />
      </div>

      <FrameStyleFields
        value={{ frame_style: v.frame_style, frame_color: v.frame_color, frame_bg: v.frame_bg }}
        showCaption={false}
        showRotation={false}
        showFastener={false}
        onChange={(patch) =>
          set({
            ...(patch.frame_style ? { frame_style: patch.frame_style } : {}),
            ...(patch.frame_color !== undefined ? { frame_color: patch.frame_color } : {}),
            ...(patch.frame_bg !== undefined ? { frame_bg: patch.frame_bg } : {}),
          })
        }
      />

      <ToggleField
        label="Показывать видоискатель (HUD)"
        checked={v.show_hud}
        onChange={(show_hud) => set({ show_hud })}
      />

      <div className="flex flex-col gap-3 rounded-md border border-line bg-bg p-3.5">
        <span className="text-sm font-medium text-ink-2">Автограф</span>
        <TextField
          label="Текст автографа"
          value={v.autograph_text}
          max={80}
          onChange={(autograph_text) => set({ autograph_text })}
        />
        <MediaField
          label="Или картинка / рисунок автографа"
          purpose="image"
          value={v.autograph_image}
          onChange={(autograph_image) => set({ autograph_image })}
        />
        <Button
          size="sm"
          variant="secondary"
          className="self-start"
          onClick={() => setDrawOpen(true)}
        >
          ✎ Нарисовать автограф от руки
        </Button>
        <ToggleField
          label="Неоновое свечение автографа"
          checked={v.autograph_glow}
          onChange={(autograph_glow) => set({ autograph_glow })}
        />
      </div>

      <MediaField
        label="Плавающая вырезка (PNG без фона)"
        purpose="image"
        value={v.cutout_image}
        onChange={(cutout_image) => set({ cutout_image })}
      />
      {v.cutout_image && (
        <RangeField
          label="Ширина вырезки"
          value={v.cutout_width}
          min={80}
          max={360}
          unit="px"
          onChange={(cutout_width) => set({ cutout_width })}
        />
      )}

      <ToggleField
        label="Бегущая строка на фоне (Marquee)"
        checked={v.marquee_enabled}
        onChange={(marquee_enabled) => set({ marquee_enabled })}
      />
      {v.marquee_enabled && (
        <>
          <TextField
            label="Строка 1 (*обводка*)"
            value={v.marquee_line1}
            onChange={(marquee_line1) => set({ marquee_line1 })}
          />
          <TextField
            label="Строка 2 (*обводка*)"
            value={v.marquee_line2}
            onChange={(marquee_line2) => set({ marquee_line2 })}
          />
          <RangeField
            label="Прозрачность бегущей строки"
            value={v.marquee_opacity}
            min={0}
            max={60}
            unit="%"
            onChange={(marquee_opacity) => set({ marquee_opacity })}
          />
          <RangeField
            label="Скорость (сек/круг)"
            value={v.marquee_speed}
            min={12}
            max={90}
            unit="с"
            onChange={(marquee_speed) => set({ marquee_speed })}
          />
        </>
      )}

      <DrawingStudio
        open={drawOpen}
        title="Нарисовать автограф"
        onClose={() => setDrawOpen(false)}
        onSave={(media) => set({ autograph_image: media })}
      />
    </Stack>
  );
}

export function GalleryEditor({ value: v, onChange }: EditorProps<"gallery">) {
  const set = (patch: Partial<SettingsOf<"gallery">>) => onChange({ ...v, ...patch });

  return (
    <Stack>
      <TextField
        label={ru.builder.fields.label}
        value={v.label}
        max={80}
        onChange={(label) => set({ label })}
      />
      <TextField
        label={ru.builder.fields.title}
        value={v.title}
        onChange={(title) => set({ title })}
      />
      <TextField
        label={ru.builder.fields.lead}
        value={v.lead}
        max={1200}
        multiline
        onChange={(lead) => set({ lead })}
      />

      <div className="grid grid-cols-2 gap-3">
        <Segmented
          label="Колонки"
          value={String(v.columns) as "2" | "3" | "4"}
          onChange={(c) => set({ columns: Number(c) as 2 | 3 | 4 })}
          options={[
            { value: "2", label: "2" },
            { value: "3", label: "3" },
            { value: "4", label: "4" },
          ]}
        />
        <SelectField
          label="Пропорции"
          value={v.aspect}
          options={CARD_ASPECTS.map((a) => ({ value: a, label: a }))}
          onChange={(aspect) => set({ aspect })}
        />
      </div>

      <FrameStyleFields
        value={{
          frame_style: v.frame_style,
          frame_color: v.frame_color,
          frame_bg: v.frame_bg,
          frame_width: v.frame_width,
          shape: v.shape,
          fastener: v.fastener,
          fastener_color: v.fastener_color,
          caption_color: v.caption_color,
        }}
        showCaption={false}
        showRotation={false}
        onChange={(patch) =>
          set({
            ...(patch.frame_style ? { frame_style: patch.frame_style } : {}),
            ...(patch.frame_color !== undefined ? { frame_color: patch.frame_color } : {}),
            ...(patch.frame_bg !== undefined ? { frame_bg: patch.frame_bg } : {}),
            ...(patch.frame_width !== undefined ? { frame_width: patch.frame_width } : {}),
            ...(patch.shape ? { shape: patch.shape } : {}),
            ...(patch.fastener ? { fastener: patch.fastener } : {}),
            ...(patch.fastener_color !== undefined ? { fastener_color: patch.fastener_color } : {}),
            ...(patch.caption_color !== undefined ? { caption_color: patch.caption_color } : {}),
          })
        }
      />

      <ToggleField
        label="Показывать подписи на карточках"
        checked={v.show_captions}
        onChange={(show_captions) => set({ show_captions })}
      />
      <ToggleField
        label="Живой наклон карточек"
        checked={v.tilt}
        onChange={(tilt) => set({ tilt })}
      />
      <ToggleField
        label="Рамка видоискателя (HUD)"
        checked={v.show_hud}
        onChange={(show_hud) => set({ show_hud })}
      />
      <ToggleField
        label="Открывать кадр в лайтбоксе"
        checked={v.lightbox}
        onChange={(lightbox) => set({ lightbox })}
      />

      <ListField
        label="Фотографии галереи (можно задать индивидуальный стиль каждой!)"
        items={v.items}
        min={0}
        max={24}
        title={(item, i) => item.caption || `Фото ${i + 1}`}
        make={() => ({
          media: v.items[0]?.media ?? {
            id: "00000000-0000-0000-0000-000000000000",
            url: "/media/placeholder.webp",
          },
          caption: "",
          alt: "",
          frame_style: null,
          frame_color: null,
          frame_bg: null,
          shape: null,
          fastener: null,
          fastener_color: null,
          rotation: null,
        })}
        onChange={(items) => set({ items })}
      >
        {(item, update) => (
          <div className="flex flex-col gap-3">
            <MediaField
              label="Фото"
              purpose="image"
              value={item.media.url.includes("placeholder") ? null : item.media}
              onChange={(media) => media && update({ ...item, media })}
            />
            <TextField
              label="Подпись"
              value={item.caption}
              max={80}
              onChange={(caption) => update({ ...item, caption })}
            />
            <SelectField
              label="Своя рамка для этого фото"
              value={item.frame_style ?? ""}
              options={[
                { value: "", label: "Как у всей галереи" },
                ...FRAME_STYLES.map((f) => ({ value: f, label: st.frames[f] })),
              ]}
              onChange={(val) =>
                update({
                  ...item,
                  frame_style: val ? (val as SettingsOf<"gallery">["frame_style"]) : null,
                })
              }
            />
          </div>
        )}
      </ListField>
    </Stack>
  );
}

export function SplitEditor({ value: v, onChange }: EditorProps<"split">) {
  const set = (patch: Partial<SettingsOf<"split">>) => onChange({ ...v, ...patch });
  const isZxcAbout = v.layout === "zxc-about";

  return (
    <Stack>
      <Segmented
        label="Расположение"
        value={v.layout}
        onChange={(layout) => set({ layout })}
        options={[
          { value: "image-right", label: "Фото справа" },
          { value: "image-left", label: "Фото слева" },
          { value: "zxc-about", label: "ZXC «О себе»" },
        ]}
      />
      <TextField
        label="Надзаголовок"
        value={v.kicker}
        max={80}
        onChange={(kicker) => set({ kicker })}
      />
      <TextField
        label={isZxcAbout ? "Заголовок" : "Заголовок (*курсив акцент*)"}
        value={v.title}
        multiline={isZxcAbout}
        onChange={(title) => set({ title })}
      />
      {isZxcAbout && (
        <TextField
          label="Крупный вводный абзац"
          value={v.lead ?? ""}
          max={1200}
          multiline
          onChange={(lead) => set({ lead })}
        />
      )}
      <TextField
        label="Текст"
        value={v.body}
        max={1200}
        multiline
        onChange={(body) => set({ body })}
      />
      {isZxcAbout && (
        <>
          <TextField
            label="Цитата (прописными)"
            value={v.quote ?? ""}
            max={1200}
            multiline
            onChange={(quote) => set({ quote })}
          />
          <TextField
            label="Подпись в углу фото (например, моя вайфу)"
            value={v.caption ?? ""}
            max={80}
            onChange={(caption) => set({ caption })}
          />
          <ChipsField
            label="Полоса разделов через /"
            value={v.tags ?? []}
            max={12}
            onChange={(tags) => set({ tags })}
          />
        </>
      )}
      <LinkField label="Кнопка" value={v.button} onChange={(button) => set({ button })} />
      <MediaField
        label="Фото"
        purpose="image"
        value={v.media}
        onChange={(media) => set({ media })}
      />
      {!isZxcAbout && (
        <>
          <SelectField
            label="Пропорции фото"
            value={v.aspect}
            options={CARD_ASPECTS.map((a) => ({ value: a, label: a }))}
            onChange={(aspect) => set({ aspect })}
          />
          <FrameStyleFields
            value={{
              frame_style: v.frame_style,
              frame_color: v.frame_color,
              frame_bg: v.frame_bg,
              frame_width: v.frame_width,
              shape: v.shape,
              fastener: v.fastener,
              fastener_color: v.fastener_color,
            }}
            showCaption={false}
            showRotation={false}
            onChange={(patch) =>
              set({
                ...(patch.frame_style ? { frame_style: patch.frame_style } : {}),
                ...(patch.frame_color !== undefined ? { frame_color: patch.frame_color } : {}),
                ...(patch.frame_bg !== undefined ? { frame_bg: patch.frame_bg } : {}),
                ...(patch.frame_width !== undefined ? { frame_width: patch.frame_width } : {}),
                ...(patch.shape ? { shape: patch.shape } : {}),
                ...(patch.fastener ? { fastener: patch.fastener } : {}),
                ...(patch.fastener_color !== undefined
                  ? { fastener_color: patch.fastener_color }
                  : {}),
              })
            }
          />
          <ToggleField
            label="Видоискатель HUD при наведении"
            checked={v.show_hud}
            onChange={(show_hud) => set({ show_hud })}
          />
          {v.show_hud && (
            <div className="grid grid-cols-2 gap-3">
              <TextField
                label="HUD слева"
                value={v.hud_left}
                max={40}
                onChange={(hud_left) => set({ hud_left })}
              />
              <TextField
                label="HUD справа"
                value={v.hud_right}
                max={40}
                onChange={(hud_right) => set({ hud_right })}
              />
            </div>
          )}
        </>
      )}
    </Stack>
  );
}

export function MarqueeBannerEditor({ value: v, onChange }: EditorProps<"marquee_banner">) {
  const set = (patch: Partial<SettingsOf<"marquee_banner">>) => onChange({ ...v, ...patch });

  return (
    <Stack>
      <TextField
        label="Надзаголовок"
        value={v.kicker}
        max={80}
        onChange={(kicker) => set({ kicker })}
      />
      <TextField
        label="Заголовок / цитата (*курсив*)"
        value={v.title}
        onChange={(title) => set({ title })}
      />
      <TextField label="Подпись снизу" value={v.sub} onChange={(sub) => set({ sub })} />
      <LinkField label="Кнопка" value={v.button} onChange={(button) => set({ button })} />
      <Segmented
        label="Выравнивание"
        value={v.align}
        onChange={(align) => set({ align })}
        options={[
          { value: "left", label: "Слева" },
          { value: "center", label: "По центру" },
          { value: "right", label: "Справа" },
        ]}
      />
      <ToggleField
        label="Показывать бегущую строку на фоне"
        checked={v.marquee_enabled}
        onChange={(marquee_enabled) => set({ marquee_enabled })}
      />
      {v.marquee_enabled && (
        <>
          <TextField
            label="Строка 1 (*контур*)"
            value={v.marquee_line1}
            onChange={(marquee_line1) => set({ marquee_line1 })}
          />
          <TextField
            label="Строка 2 (*контур*)"
            value={v.marquee_line2}
            onChange={(marquee_line2) => set({ marquee_line2 })}
          />
          <RangeField
            label="Прозрачность строки"
            value={v.marquee_opacity}
            min={0}
            max={60}
            unit="%"
            onChange={(marquee_opacity) => set({ marquee_opacity })}
          />
          <RangeField
            label="Скорость (сек/круг)"
            value={v.marquee_speed}
            min={12}
            max={90}
            unit="с"
            onChange={(marquee_speed) => set({ marquee_speed })}
          />
        </>
      )}
      <ColorPicker
        label="Акцентный цвет текста"
        value={v.accent_color ?? "#ebc1c2"}
        onChange={(accent_color) => set({ accent_color })}
      />
    </Stack>
  );
}

export function ShowcaseEditor({ value: v, onChange }: EditorProps<"showcase">) {
  const set = (patch: Partial<SettingsOf<"showcase">>) => onChange({ ...v, ...patch });

  return (
    <Stack>
      <TextField
        label="Надзаголовок"
        value={v.kicker}
        max={80}
        onChange={(kicker) => set({ kicker })}
      />
      <TextField
        label="Заголовок (*курсив*)"
        value={v.title}
        onChange={(title) => set({ title })}
      />
      <SelectField
        label="Стиль витрины"
        value={v.style}
        options={SHOWCASE_STYLES.map((id) => ({ value: id, label: st.showcaseStyles[id] }))}
        onChange={(style) => set({ style })}
      />
      <ColorPicker
        label="Цвет дорожки / подиума"
        value={v.runner_color}
        onChange={(runner_color) => set({ runner_color })}
      />
      <ToggleField
        label="Показывать дорожку"
        checked={v.show_runner}
        onChange={(show_runner) => set({ show_runner })}
      />
      <ToggleField
        label="Ограждения (канаты)"
        checked={v.show_ropes}
        onChange={(show_ropes) => set({ show_ropes })}
      />
      <ToggleField
        label="Вспышки папарацци"
        checked={v.flashes}
        onChange={(flashes) => set({ flashes })}
      />

      <ListField
        label="Стенды витрины"
        items={v.stands}
        min={0}
        max={12}
        title={(stand, i) => stand.title || `Стенд ${i + 1}`}
        make={() => ({
          id: `st${Date.now().toString(36).slice(-5)}`,
          title: "Новый *стенд*",
          kicker: "new chapter",
          badge: "FRAMES",
          meta: "collection",
          cta: "Открыть",
          accent_color: "#ffe2e3",
          poster: null,
          frame_style: "clean" as const,
          link: null,
          board_block_id: "",
        })}
        onChange={(stands) => set({ stands })}
      >
        {(stand, update) => (
          <div className="flex flex-col gap-3">
            <MediaField
              label="Постер стенда"
              purpose="image"
              value={stand.poster}
              onChange={(poster) => update({ ...stand, poster })}
            />
            <TextField
              label="Название (*курсив*)"
              value={stand.title}
              onChange={(title) => update({ ...stand, title })}
            />
            <TextField
              label="Надзаголовок"
              value={stand.kicker}
              max={80}
              onChange={(kicker) => update({ ...stand, kicker })}
            />
            <div className="grid grid-cols-2 gap-2">
              <TextField
                label="Бейдж"
                value={stand.badge}
                max={40}
                onChange={(badge) => update({ ...stand, badge })}
              />
              <TextField
                label="Кнопка (CTA)"
                value={stand.cta}
                max={40}
                onChange={(cta) => update({ ...stand, cta })}
              />
            </div>
            <TextField
              label="Подпись внизу"
              value={stand.meta}
              max={80}
              onChange={(meta) => update({ ...stand, meta })}
            />
            <SelectField
              label="Рамка постера"
              value={stand.frame_style}
              options={FRAME_STYLES.map((f) => ({ value: f, label: st.frames[f] }))}
              onChange={(frame_style) => update({ ...stand, frame_style })}
            />
            <ColorPicker
              label="Акцент стенда"
              value={stand.accent_color}
              onChange={(accent_color) => update({ ...stand, accent_color })}
            />
            <LinkField
              label="Ссылка по клику"
              value={stand.link}
              onChange={(link) => update({ ...stand, link })}
            />
          </div>
        )}
      </ListField>
    </Stack>
  );
}

export function PanoramaEditor({ value: v, onChange }: EditorProps<"panorama">) {
  const set = (patch: Partial<SettingsOf<"panorama">>) => onChange({ ...v, ...patch });

  return (
    <Stack>
      <MediaField
        label="Широкая панорама (фон)"
        purpose="image"
        value={v.panorama}
        onChange={(panorama) => set({ panorama })}
      />
      <MediaField
        label="Движущийся объект (PNG без фона, напр. такси)"
        purpose="image"
        value={v.vehicle}
        onChange={(vehicle) => set({ vehicle })}
      />
      <NumberField
        label="Длина скролл-сцены (vh)"
        value={v.scroll_height}
        min={180}
        max={460}
        fallback={280}
        onChange={(scroll_height) => set({ scroll_height })}
      />
      <ToggleField
        label="Показывать билборд в конце пути"
        checked={v.show_billboard}
        onChange={(show_billboard) => set({ show_billboard })}
      />
      {v.show_billboard && (
        <>
          <TextField
            label="Текст на билборде"
            value={v.billboard_text}
            max={80}
            onChange={(billboard_text) => set({ billboard_text })}
          />
          <TextField
            label="Кнопка билборда"
            value={v.billboard_cta}
            max={80}
            onChange={(billboard_cta) => set({ billboard_cta })}
          />
          <TextField
            label="Ссылка билборда (#якорь или https://)"
            value={v.billboard_href ?? ""}
            max={500}
            onChange={(url) => set({ billboard_href: url.trim() || null })}
          />
          <ToggleField
            label="Лампочки по периметру билборда"
            checked={v.billboard_bulbs}
            onChange={(billboard_bulbs) => set({ billboard_bulbs })}
          />
          <ColorPicker
            label="Цвет текста и лампочек"
            value={v.billboard_color}
            onChange={(billboard_color) => set({ billboard_color })}
          />
          <ColorPicker
            label="Фон билборда"
            value={v.billboard_bg}
            onChange={(billboard_bg) => set({ billboard_bg })}
          />
        </>
      )}
      <ToggleField
        label="Шкала прогресса поездки (HUD)"
        checked={v.show_hud}
        onChange={(show_hud) => set({ show_hud })}
      />
      {v.show_hud && (
        <div className="grid grid-cols-2 gap-3">
          <TextField
            label="Начало пути"
            value={v.hud_start}
            max={40}
            onChange={(hud_start) => set({ hud_start })}
          />
          <TextField
            label="Финиш"
            value={v.hud_end}
            max={40}
            onChange={(hud_end) => set({ hud_end })}
          />
        </div>
      )}
      <ToggleField
        label="Плавные края сверху и снизу"
        checked={v.edge_fades}
        onChange={(edge_fades) => set({ edge_fades })}
      />
      <ColorPicker
        label="Оттенок фона"
        value={v.theme_tint}
        onChange={(theme_tint) => set({ theme_tint })}
      />
    </Stack>
  );
}

export function AskEditor({ value: v, onChange }: EditorProps<"ask">) {
  const set = (patch: Partial<SettingsOf<"ask">>) => onChange({ ...v, ...patch });

  return (
    <Stack>
      <TextField
        label="Надзаголовок"
        value={v.kicker}
        max={80}
        onChange={(kicker) => set({ kicker })}
      />
      <TextField
        label="Заголовок (*курсив*)"
        value={v.title}
        onChange={(title) => set({ title })}
      />
      <TextField
        label="Подзаголовок"
        value={v.subtitle}
        max={300}
        multiline
        onChange={(subtitle) => set({ subtitle })}
      />
      <SelectField
        label="Корпус и тема телефона"
        value={v.phone_theme}
        options={PHONE_THEMES.map((id) => ({ value: id, label: st.phoneThemes[id] }))}
        onChange={(phone_theme) => set({ phone_theme })}
      />
      <ColorPicker
        label="Акцентный цвет (кнопка, аватар, ответы)"
        value={v.accent_color ?? "#ebc1c2"}
        onChange={(accent_color) => set({ accent_color })}
      />
      <ColorPicker
        label="Цвет пузыря входящего вопроса"
        value={v.bubble_in_color ?? "#25242c"}
        onChange={(bubble_in_color) => set({ bubble_in_color })}
      />
      <ColorPicker
        label="Цвет пузыря вашего ответа"
        value={v.bubble_out_color ?? "#ebc1c2"}
        onChange={(bubble_out_color) => set({ bubble_out_color })}
      />
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label="Имя автора в чате"
          value={v.owner_name}
          max={40}
          onChange={(owner_name) => set({ owner_name })}
        />
        <TextField
          label="Заголовок инбокса"
          value={v.inbox_title}
          max={40}
          onChange={(inbox_title) => set({ inbox_title })}
        />
      </div>
      <TextField
        label="Надпись мелом над формой"
        value={v.chalk_lead}
        max={80}
        onChange={(chalk_lead) => set({ chalk_lead })}
      />
      <TextField
        label="Заголовок формы"
        value={v.form_title}
        max={60}
        onChange={(form_title) => set({ form_title })}
      />
      <TextField
        label="Бейдж формы"
        value={v.form_badge}
        max={40}
        onChange={(form_badge) => set({ form_badge })}
      />
      <TextField
        label="Подсказка поля вопроса"
        value={v.question_placeholder}
        onChange={(question_placeholder) => set({ question_placeholder })}
      />
      <TextField
        label="Текст кнопки отправки"
        value={v.submit_label}
        max={40}
        onChange={(submit_label) => set({ submit_label })}
      />
      <ChipsField
        label="Идеи для вопросов (чипы)"
        value={v.prompts}
        max={8}
        onChange={(prompts) => set({ prompts })}
      />
      <ToggleField
        label="Принимать новые анонимные вопросы"
        checked={v.allow_submissions}
        onChange={(allow_submissions) => set({ allow_submissions })}
      />
      <ToggleField
        label="Мягкие звуки уведомлений"
        checked={v.sound_enabled}
        onChange={(sound_enabled) => set({ sound_enabled })}
      />
      <ToggleField
        label="Показывать декор стола (полароид и VIP-билет)"
        checked={v.show_artifacts}
        onChange={(show_artifacts) => set({ show_artifacts })}
      />
      {v.show_artifacts && (
        <>
          <MediaField
            label="Фото для полароида"
            purpose="image"
            value={v.polaroid_media}
            onChange={(polaroid_media) => set({ polaroid_media })}
          />
          <TextField
            label="Подпись полароида"
            value={v.polaroid_tag}
            max={60}
            onChange={(polaroid_tag) => set({ polaroid_tag })}
          />
          <SelectField
            label="Стиль фоторамки"
            value={v.polaroid_style}
            options={FRAME_STYLES.map((f) => ({ value: f, label: st.frames[f] }))}
            onChange={(polaroid_style) => set({ polaroid_style })}
          />
          <div className="grid grid-cols-2 gap-2">
            <TextField
              label="Билет — верх"
              value={v.ticket_eyebrow}
              max={40}
              onChange={(ticket_eyebrow) => set({ ticket_eyebrow })}
            />
            <TextField
              label="Билет — заголовок"
              value={v.ticket_title}
              max={60}
              onChange={(ticket_title) => set({ ticket_title })}
            />
          </div>
          <TextField
            label="Билет — низ"
            value={v.ticket_sub}
            max={60}
            onChange={(ticket_sub) => set({ ticket_sub })}
          />
        </>
      )}
    </Stack>
  );
}

export const EDITORIAL_EDITORS = {
  spotlight: SpotlightEditor,
  gallery: GalleryEditor,
  split: SplitEditor,
  marquee_banner: MarqueeBannerEditor,
  showcase: ShowcaseEditor,
  panorama: PanoramaEditor,
  ask: AskEditor,
};
