/**
 * A business card built like the reference «Профиль · бизнес» (fictional person).
 * Used by the component showcase (/ui/sample), unit tests and as a template idea.
 */
import type { AnyBlock } from "./schemas";

const id = (n: number) => `0195f3a0-0000-7000-8000-${String(n).padStart(12, "0")}`;

export const SAMPLE_BUSINESS_BLOCKS: AnyBlock[] = [
  {
    id: id(1),
    type: "hero",
    version: 1,
    hidden: false,
    settings: {
      label: "Продуктовый дизайн · UX",
      title: "Анна Волкова, продуктовый дизайнер интерфейсов",
      lead: "Проектирую сервисы, которыми удобно пользоваться с первого раза. Люблю исследования, дизайн-системы и аккуратные прототипы. Веду курс по UX в онлайн-школе.",
      primary: { label: "Написать в Telegram", url: "https://t.me/anna_volkova_design" },
      secondary: { label: "Смотреть проекты", url: "#b-00000004" },
      card_name: "Анна Волкова",
      card_role: "Product / UX дизайнер",
      avatar: null,
      chips: ["Figma", "UX", "Research"],
      pattern: "rings",
      layout: "card",
      media: [],
      background: null,
      background_mobile: null,
      bg_pos_x: 50,
      bg_pos_y: 50,
      dim: 45,
      align: "left",
      edge_fade: true,
      chalk_tag: "",
      note_position: "bottom-left",
      accent_color: null,
      scroll_label: "",
      scroll_href: null,
      art_left: null,
      art_right: null,
      mirror_right: true,
      top_badge: "",
      side_note: "",
      poster_frame: "clean",
      poster_shape: "rect",
      poster_fastener: "none",
      poster_aspect: "4:5",
      poster_caption: "",
    },
  },
  {
    id: id(2),
    type: "facts",
    version: 1,
    hidden: false,
    settings: {
      items: [
        { value: "7 лет", label: "в продуктовом дизайне" },
        { value: "40+", label: "интервью с пользователями в год" },
        { value: "3", label: "дизайн-системы с нуля" },
        { value: "1 раз", label: "выступала на конференции в костюме котика" },
      ],
    },
  },
  {
    id: id(3),
    type: "experience",
    version: 1,
    hidden: false,
    settings: {
      label: "Опыт",
      title: "Где училась и работаю",
      items: [
        {
          title: "Студия «Север»",
          text: "Ведущий дизайнер: веб-сервисы для банков и ритейла.",
          current: true,
        },
        {
          title: "Онлайн-школа «Курсор»",
          text: "Автор и преподаватель курса по UX.",
          current: false,
        },
        { title: "ВШЭ, дизайн", text: "Бакалавриат по коммуникационному дизайну.", current: false },
      ],
    },
  },
  {
    id: id(4),
    type: "projects",
    version: 1,
    hidden: false,
    settings: {
      layout: "grid",
      label: "Проекты",
      title: "Работы, которые можно открыть",
      all_link: { label: "Все работы на Behance", url: "https://www.behance.net/" },
      items: [
        {
          label: "Финтех",
          title: "Мобильный банк",
          text: "Переделали перевод по номеру телефона: на 30% меньше ошибок и обращений в поддержку.",
          tags: ["Figma", "Прототипы", "A/B"],
          link: { label: "Открыть кейс", url: "https://www.behance.net/" },
        },
        {
          label: "Дизайн-система",
          title: "Kit «Север»",
          text: "Компоненты, токены и документация для пяти продуктовых команд.",
          tags: ["Tokens", "Storybook"],
          link: { label: "Открыть на GitHub", url: "https://github.com/" },
        },
        {
          label: "Пет-проект",
          title: "Трекер привычек",
          text: "Маленькое приложение без лишних экранов.",
          tags: ["iOS", "SwiftUI"],
          link: null,
        },
      ],
    },
  },
  {
    id: id(7),
    type: "stack",
    version: 1,
    hidden: false,
    settings: {
      label: "Стек",
      title: "С чем работаю каждый день",
      items: [
        { name: "Figma", grade: "senior", level: 95, note: "7 лет, автолейауты и варианты" },
        { name: "UX-исследования", grade: "senior", level: 85, note: "интервью, юзабилити-тесты" },
        { name: "Дизайн-системы", grade: "lead", level: 90, note: "токены, Storybook" },
        { name: "Прототипирование", grade: "middle", level: 70, note: "ProtoPie, Framer" },
        { name: "HTML и CSS", grade: "junior", level: 40, note: "" },
        { name: "Аналитика", grade: "", level: 55, note: "Amplitude, A/B" },
      ],
    },
  },
  {
    id: id(5),
    type: "interests",
    version: 1,
    hidden: false,
    settings: {
      label: "Интересы",
      items: ["Дизайн-системы", "UX-исследования", "Доступность", "Типографика"],
    },
  },
  {
    id: id(6),
    type: "contacts",
    version: 1,
    hidden: false,
    settings: {
      layout: "cards",
      eyebrow: "",
      background: null,
      title: "Есть задача?",
      title_muted: "Напишите.",
      items: [
        {
          kind: "telegram",
          label: "Telegram",
          value: "@anna_volkova_design",
          url: "https://t.me/anna_volkova_design",
        },
        { kind: "github", label: "GitHub", value: "anna-volkova", url: "https://github.com/" },
        {
          kind: "email",
          label: "Почта",
          value: "anna@example.com",
          url: "mailto:anna@example.com",
        },
      ],
    },
  },
];
