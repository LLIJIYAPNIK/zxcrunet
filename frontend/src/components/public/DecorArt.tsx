import Image from "next/image";

export const DECOR_KINDS = [
  "garland-warm",
  "garland-rose",
  "garland-stars",
  "garland-ivy",
  "garland-flags",
  "plant-fern",
  "plant-ivy",
  "plant-eucalyptus",
  "plant-monstera",
  "plant-lavender",
  "plant-rose",
  "plant-moss",
  "prop-filmstrip",
  "prop-vinyl",
  "prop-ticket",
  "prop-boarding",
  "prop-coffee-ring",
  "prop-stamp-35mm",
  "prop-stamp-secret",
  "prop-calendar",
  "sticker-sparkles",
  "sticker-heart",
  "sticker-bow",
  "sticker-arrow",
  "sticker-circle",
  "sticker-moon",
  "sticker-kiss",
  "sticker-vip",
  "custom",
] as const;
export type DecorKind = (typeof DECOR_KINDS)[number];

export type DecorCategory = "garlands" | "botanicals" | "props" | "stickers";

export const DECOR_CATALOG: readonly {
  id: Exclude<DecorKind, "custom">;
  cat: DecorCategory;
  label: string;
  defaultW: number;
}[] = [
  { id: "garland-warm", cat: "garlands", label: "Лампы Эдисона", defaultW: 440 },
  { id: "garland-rose", cat: "garlands", label: "Розовые лампы", defaultW: 440 },
  { id: "garland-stars", cat: "garlands", label: "Звёздная гирлянда", defaultW: 420 },
  { id: "garland-ivy", cat: "garlands", label: "Лиана с огнями", defaultW: 440 },
  { id: "garland-flags", cat: "garlands", label: "Флажки", defaultW: 420 },
  { id: "plant-fern", cat: "botanicals", label: "Папоротник", defaultW: 190 },
  { id: "plant-ivy", cat: "botanicals", label: "Плющ", defaultW: 220 },
  { id: "plant-eucalyptus", cat: "botanicals", label: "Эвкалипт", defaultW: 170 },
  { id: "plant-monstera", cat: "botanicals", label: "Монстера", defaultW: 190 },
  { id: "plant-lavender", cat: "botanicals", label: "Лаванда", defaultW: 150 },
  { id: "plant-rose", cat: "botanicals", label: "Роза", defaultW: 165 },
  { id: "plant-moss", cat: "botanicals", label: "Мох", defaultW: 200 },
  { id: "prop-filmstrip", cat: "props", label: "Плёнка 35mm", defaultW: 260 },
  { id: "prop-vinyl", cat: "props", label: "Винил 33⅓", defaultW: 170 },
  { id: "prop-ticket", cat: "props", label: "Билет VIP", defaultW: 200 },
  { id: "prop-boarding", cat: "props", label: "Посадочный", defaultW: 220 },
  { id: "prop-coffee-ring", cat: "props", label: "След кофе", defaultW: 150 },
  { id: "prop-stamp-35mm", cat: "props", label: "Штамп 35MM", defaultW: 160 },
  { id: "prop-stamp-secret", cat: "props", label: "TOP SECRET", defaultW: 170 },
  { id: "prop-calendar", cat: "props", label: "Календарь", defaultW: 120 },
  { id: "sticker-sparkles", cat: "stickers", label: "Искры", defaultW: 120 },
  { id: "sticker-heart", cat: "stickers", label: "Сердце мелом", defaultW: 120 },
  { id: "sticker-bow", cat: "stickers", label: "Шёлковый бант", defaultW: 140 },
  { id: "sticker-arrow", cat: "stickers", label: "Стрелка мелом", defaultW: 150 },
  { id: "sticker-circle", cat: "stickers", label: "Обводка мелом", defaultW: 170 },
  { id: "sticker-moon", cat: "stickers", label: "Луна и звёзды", defaultW: 125 },
  { id: "sticker-kiss", cat: "stickers", label: "Поцелуй", defaultW: 130 },
  { id: "sticker-vip", cat: "stickers", label: "Значок VIP", defaultW: 115 },
];

/** Scalable vector art for moodboard props, botanicals, garlands and stickers. */
export function DecorArt({
  kind,
  color,
  customUrl,
  alt = "",
  flipX = false,
}: {
  kind: DecorKind;
  color?: string | null;
  customUrl?: string | null;
  alt?: string;
  flipX?: boolean;
}) {
  const wrapStyle = flipX ? { transform: "scaleX(-1)" } : undefined;
  const accent = color || "#ebc1c2";

  if (kind === "custom" && customUrl) {
    return (
      <div style={wrapStyle} className="relative w-full select-none">
        <Image
          src={customUrl}
          alt={alt}
          width={320}
          height={320}
          unoptimized
          className="h-auto w-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.45)]"
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div style={wrapStyle} className="w-full select-none" aria-hidden="true">
      {renderVector(kind, accent)}
    </div>
  );
}

function renderVector(kind: DecorKind, accent: string) {
  switch (kind) {
    case "garland-warm":
    case "garland-rose": {
      const bulb = kind === "garland-rose" ? "#f6c0ce" : "#ffd27a";
      const glow = kind === "garland-rose" ? "#ff9dbb" : "#ffaa33";
      const pts = [52, 118, 184, 250, 316, 382, 448, 508];
      const ys = [27, 43, 53, 58, 58, 53, 43, 27];
      return (
        <svg viewBox="0 0 560 116" className="w-full">
          <path d="M10 14 Q 280 96 550 14" fill="none" stroke="#1b1817" strokeWidth="2.8" />
          {pts.map((x, i) => (
            <g key={x} transform={`translate(${x},${ys[i]})`}>
              <line x1="0" y1="0" x2="0" y2="10" stroke="#181512" strokeWidth="2" />
              <circle cx="0" cy="28" r="24" fill={glow} opacity="0.24" />
              <rect x="-4" y="8" width="8" height="7" rx="1.4" fill="#231d1f" />
              <circle cx="0" cy="26" r="9.5" fill={bulb} stroke="rgba(255,255,255,0.65)" />
              <circle cx="-2.5" cy="23" r="3" fill="#fffdf6" opacity="0.85" />
            </g>
          ))}
        </svg>
      );
    }
    case "garland-stars":
      return (
        <svg viewBox="0 0 560 105" className="w-full">
          <path d="M12 16 Q 280 96 548 16" fill="none" stroke="#d9bc7a" strokeWidth="1.6" />
          {[60, 145, 235, 325, 415, 500].map((x, i) => {
            const y = [34, 55, 66, 66, 55, 34][i];
            return (
              <g key={x}>
                <line x1={x} y1={y} x2={x} y2={y + 14} stroke="#d9bc7a" strokeWidth="1.1" />
                <circle cx={x} cy={y + 20} r="18" fill={accent} opacity="0.22" />
                <path d={`M${x} ${y + 9}l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z`} fill="#fff0b8" />
              </g>
            );
          })}
        </svg>
      );
    case "garland-ivy":
      return (
        <svg viewBox="0 0 580 110" className="w-full">
          <path d="M10 20 Q 150 84 290 48 T 570 22" fill="none" stroke="#3b6345" strokeWidth="3" />
          {[36, 78, 122, 166, 212, 258, 304, 352, 398, 444, 490, 536].map((x, i) => {
            const y = [31, 48, 60, 64, 61, 53, 45, 42, 46, 48, 40, 28][i];
            const flip = i % 2 ? 1 : -1;
            return (
              <ellipse
                key={x}
                cx={x + flip * 7}
                cy={y + flip * 10}
                rx="12"
                ry="6.5"
                transform={`rotate(${flip * 28} ${x + flip * 7} ${y + flip * 10})`}
                fill={i % 3 ? "#4d8057" : "#3a6644"}
                stroke="#294831"
              />
            );
          })}
          {[68, 154, 244, 334, 424, 510].map((x, i) => {
            const y = [44, 63, 56, 43, 48, 35][i];
            return (
              <g key={x}>
                <circle cx={x} cy={y} r="15" fill="#ffd98c" opacity="0.3" />
                <circle cx={x} cy={y} r="3.6" fill="#fff8dc" />
              </g>
            );
          })}
        </svg>
      );
    case "garland-flags":
      return (
        <svg viewBox="0 0 520 110" className="w-full">
          <path d="M10 14 Q 260 88 510 14" fill="none" stroke="#c8b9a6" strokeWidth="2" />
          {[52, 118, 186, 256, 326, 394, 460].map((x, i) => {
            const y = [27, 45, 56, 60, 56, 45, 27][i];
            const cols = [accent, "#f2ead8", "#8f243e", "#e8cfa0", accent, "#f2ead8", "#8f243e"];
            return (
              <polygon
                key={x}
                points={`${x - 24},${y - 2} ${x + 24},${y + 1} ${x},${y + 46}`}
                fill={cols[i]}
                stroke="rgba(0,0,0,0.22)"
              />
            );
          })}
        </svg>
      );
    case "plant-fern":
      return (
        <svg viewBox="0 0 180 220" className="w-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]">
          <path d="M90 212 Q 86 120 96 14" fill="none" stroke="#365c3e" strokeWidth="3" />
          {[36, 58, 82, 108, 134, 160, 182].map((y, i) => (
            <g key={y}>
              <ellipse
                cx={68 - i * 3}
                cy={y}
                rx={22 + i * 2}
                ry="7"
                transform={`rotate(-22 ${68 - i * 3} ${y})`}
                fill="#487c52"
              />
              <ellipse
                cx={112 + i * 3}
                cy={y + 4}
                rx={22 + i * 2}
                ry="7"
                transform={`rotate(22 ${112 + i * 3} ${y + 4})`}
                fill="#3d6c47"
              />
            </g>
          ))}
        </svg>
      );
    case "plant-ivy":
    case "plant-eucalyptus":
      return (
        <svg viewBox="0 0 200 180" className="w-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]">
          <path d="M18 164 Q 90 95 178 24" fill="none" stroke="#456e57" strokeWidth="3" />
          {[40, 74, 108, 140].map((x, i) => {
            const y = 148 - i * 32;
            const c = kind === "plant-eucalyptus" ? "#74a58f" : "#44784d";
            return (
              <g key={x}>
                <circle cx={x - 14} cy={y - 14} r="16" fill={c} opacity="0.92" />
                <circle cx={x + 18} cy={y + 6} r="14" fill={c} opacity="0.82" />
              </g>
            );
          })}
        </svg>
      );
    case "plant-monstera":
      return (
        <svg viewBox="0 0 180 180" className="w-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]">
          <path
            d="M90 164 C 34 150 18 96 36 52 C 50 22 76 16 90 22 C 104 16 130 22 144 52 C 162 96 146 150 90 164 Z"
            fill="#2d6642"
            stroke="#1d442b"
            strokeWidth="2"
          />
          <path d="M90 174 V 28" stroke="#1d442b" strokeWidth="3" />
          <ellipse cx="64" cy="74" rx="14" ry="5" transform="rotate(-18 64 74)" fill="#0c0b12" />
          <ellipse cx="116" cy="74" rx="14" ry="5" transform="rotate(18 116 74)" fill="#0c0b12" />
          <ellipse
            cx="66"
            cy="112"
            rx="12"
            ry="4.5"
            transform="rotate(-14 66 112)"
            fill="#0c0b12"
          />
          <ellipse
            cx="114"
            cy="112"
            rx="12"
            ry="4.5"
            transform="rotate(14 114 112)"
            fill="#0c0b12"
          />
        </svg>
      );
    case "plant-lavender":
      return (
        <svg viewBox="0 0 120 200" className="w-full drop-shadow-[0_8px_14px_rgba(0,0,0,0.4)]">
          <path d="M60 192 Q 56 120 62 28" fill="none" stroke="#5c7d5c" strokeWidth="2.8" />
          {[34, 48, 62, 76, 90, 104].map((y, i) => (
            <g key={y}>
              <ellipse cx={54 + (i % 2) * 12} cy={y} rx="9" ry="6" fill={accent} opacity="0.9" />
              <ellipse
                cx={64 - (i % 2) * 12}
                cy={y + 4}
                rx="8"
                ry="5"
                fill="#9a7fd4"
                opacity="0.85"
              />
            </g>
          ))}
        </svg>
      );
    case "plant-rose":
      return (
        <svg viewBox="0 0 160 160" className="w-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)]">
          <circle cx="80" cy="80" r="46" fill={accent} opacity="0.92" />
          <circle cx="72" cy="72" r="32" fill="rgba(255,255,255,0.22)" />
          <path
            d="M80 48 C 98 48 110 62 106 80 C 102 98 84 108 66 100 C 52 94 48 76 58 64 C 66 54 84 56 90 68 C 94 78 84 88 74 84"
            fill="none"
            stroke="rgba(40,10,20,0.45)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "plant-moss":
      return (
        <svg viewBox="0 0 220 90" className="w-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)]">
          <ellipse cx="64" cy="54" rx="52" ry="26" fill="#3a6638" />
          <ellipse cx="118" cy="48" rx="64" ry="30" fill="#4b7d42" />
          <ellipse cx="164" cy="56" rx="44" ry="22" fill="#2e542c" />
        </svg>
      );
    case "prop-filmstrip":
      return (
        <svg viewBox="0 0 320 96" className="w-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.55)]">
          <rect
            x="2"
            y="4"
            width="316"
            height="88"
            rx="3"
            fill="#16141a"
            stroke="#363240"
            strokeWidth="2"
          />
          {Array.from({ length: 16 }, (_, i) => (
            <g key={i}>
              <rect x={12 + i * 19} y="10" width="9" height="7" rx="1.5" fill="#07060a" />
              <rect x={12 + i * 19} y="79" width="9" height="7" rx="1.5" fill="#07060a" />
            </g>
          ))}
          {[16, 92, 168, 244].map((x, i) => (
            <g key={x}>
              <rect
                x={x}
                y="23"
                width="64"
                height="50"
                rx="2"
                fill={i % 2 ? "#2c2430" : "#231f2a"}
                stroke={accent}
                strokeOpacity="0.45"
              />
              <text
                x={x + 32}
                y="52"
                textAnchor="middle"
                fill={accent}
                fontFamily="monospace"
                fontSize="10"
                opacity="0.8"
              >
                35MM
              </text>
            </g>
          ))}
        </svg>
      );
    case "prop-vinyl":
      return (
        <svg viewBox="0 0 200 200" className="w-full drop-shadow-[0_12px_22px_rgba(0,0,0,0.6)]">
          <circle cx="100" cy="100" r="94" fill="#141319" stroke="#2d2b36" strokeWidth="2" />
          {[82, 70, 58, 46].map((r) => (
            <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="rgba(255,255,255,0.1)" />
          ))}
          <path
            d="M36 52 A 76 76 0 0 1 112 24"
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <circle cx="100" cy="100" r="32" fill={accent} />
          <text
            x="100"
            y="94"
            textAnchor="middle"
            fill="#181016"
            fontFamily="monospace"
            fontSize="8"
            fontWeight="bold"
          >
            SIDE A
          </text>
          <text
            x="100"
            y="116"
            textAnchor="middle"
            fill="#181016"
            fontFamily="monospace"
            fontSize="7"
          >
            33⅓ RPM
          </text>
          <circle cx="100" cy="100" r="5" fill="#141319" />
        </svg>
      );
    case "prop-ticket":
      return (
        <svg viewBox="0 0 240 110" className="w-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]">
          <path
            d="M12 8 H228 V38 A14 14 0 0 0 228 72 V102 H12 V72 A14 14 0 0 0 12 38 Z"
            fill="#efe4d0"
            stroke="#c2b092"
            strokeWidth="2"
          />
          <rect
            x="24"
            y="18"
            width="192"
            height="74"
            fill="none"
            stroke={accent}
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <line
            x1="176"
            y1="18"
            x2="176"
            y2="92"
            stroke={accent}
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
          <text
            x="100"
            y="46"
            textAnchor="middle"
            fill="#8a3245"
            fontFamily="monospace"
            fontSize="11"
            letterSpacing="3"
          >
            ADMIT ONE
          </text>
          <text
            x="100"
            y="72"
            textAnchor="middle"
            fill="#26191d"
            fontFamily="serif"
            fontSize="22"
            fontStyle="italic"
          >
            Afterparty
          </text>
          <text
            x="196"
            y="60"
            textAnchor="middle"
            fill="#8a3245"
            fontFamily="monospace"
            fontSize="11"
            transform="rotate(-90 196 60)"
          >
            VIP PASS
          </text>
        </svg>
      );
    case "prop-boarding":
      return (
        <svg viewBox="0 0 280 112" className="w-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]">
          <rect
            x="4"
            y="4"
            width="272"
            height="104"
            rx="8"
            fill="#f7f3eb"
            stroke="#d5cab8"
            strokeWidth="1.6"
          />
          <rect x="4" y="4" width="272" height="26" rx="8" fill="#1e1924" />
          <text x="18" y="21" fill={accent} fontFamily="monospace" fontSize="10" letterSpacing="2">
            BOARDING PASS · VIP
          </text>
          <text x="20" y="68" fill="#1a161e" fontFamily="monospace" fontSize="28" fontWeight="bold">
            MOW — NYC
          </text>
          <text
            x="20"
            y="92"
            fill="#6b5d62"
            fontFamily="monospace"
            fontSize="10"
            letterSpacing="1.5"
          >
            MIDNIGHT FLIGHT
          </text>
        </svg>
      );
    case "prop-coffee-ring":
      return (
        <svg viewBox="0 0 180 180" className="w-full">
          <circle
            cx="90"
            cy="90"
            r="66"
            fill="none"
            stroke="#6f4326"
            strokeWidth="7"
            opacity="0.34"
          />
          <circle
            cx="92"
            cy="88"
            r="64"
            fill="none"
            stroke="#573118"
            strokeWidth="2.6"
            opacity="0.42"
            strokeDasharray="90 12 48 8 110 15"
          />
          <circle cx="144" cy="136" r="5" fill="#6f4326" opacity="0.32" />
          <circle cx="152" cy="126" r="2.5" fill="#6f4326" opacity="0.28" />
        </svg>
      );
    case "prop-stamp-35mm":
      return (
        <svg viewBox="0 0 180 90" className="w-full">
          <rect
            x="6"
            y="8"
            width="168"
            height="74"
            rx="8"
            fill="none"
            stroke={accent}
            strokeWidth="3.5"
            strokeDasharray="14 3 40 2"
          />
          <rect
            x="13"
            y="15"
            width="154"
            height="60"
            rx="4"
            fill="none"
            stroke={accent}
            strokeWidth="1.4"
          />
          <text
            x="90"
            y="45"
            textAnchor="middle"
            fill={accent}
            fontFamily="monospace"
            fontSize="17"
            fontWeight="bold"
            letterSpacing="3"
          >
            35MM RAW
          </text>
          <text
            x="90"
            y="64"
            textAnchor="middle"
            fill={accent}
            fontFamily="monospace"
            fontSize="9.5"
            letterSpacing="2.5"
          >
            ARCHIVE · ISO 1600
          </text>
        </svg>
      );
    case "prop-stamp-secret":
      return (
        <svg viewBox="0 0 200 84" className="w-full">
          <rect
            x="5"
            y="6"
            width="190"
            height="72"
            rx="6"
            fill="rgba(220,48,64,0.08)"
            stroke={accent}
            strokeWidth="3.5"
          />
          <text
            x="100"
            y="42"
            textAnchor="middle"
            fill={accent}
            fontFamily="monospace"
            fontSize="18"
            fontWeight="bold"
            letterSpacing="2.5"
          >
            TOP SECRET
          </text>
          <text
            x="100"
            y="62"
            textAnchor="middle"
            fill={accent}
            fontFamily="monospace"
            fontSize="9"
            letterSpacing="3"
          >
            EYES ONLY
          </text>
        </svg>
      );
    case "prop-calendar":
      return (
        <svg viewBox="0 0 130 148" className="w-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.45)]">
          <rect
            x="6"
            y="10"
            width="118"
            height="132"
            rx="5"
            fill="#f7f2e8"
            stroke="#d1c4b2"
            strokeWidth="1.5"
          />
          <rect x="6" y="10" width="118" height="34" rx="5" fill={accent} />
          <circle cx="34" cy="24" r="4" fill="#f7f2e8" />
          <circle cx="96" cy="24" r="4" fill="#f7f2e8" />
          <text
            x="65"
            y="32"
            textAnchor="middle"
            fill="#181016"
            fontFamily="monospace"
            fontSize="11"
            letterSpacing="2"
          >
            DEC
          </text>
          <text
            x="65"
            y="104"
            textAnchor="middle"
            fill="#1e181d"
            fontFamily="serif"
            fontSize="58"
            fontWeight="bold"
          >
            09
          </text>
          <text
            x="65"
            y="128"
            textAnchor="middle"
            fill="#887a7d"
            fontFamily="monospace"
            fontSize="9"
            letterSpacing="2"
          >
            MIDNIGHT
          </text>
        </svg>
      );
    case "sticker-sparkles":
      return (
        <svg viewBox="0 0 140 140" className="w-full drop-shadow-[0_0_12px_rgba(255,228,232,0.4)]">
          <path d="M62 14 L70 50 L106 58 L70 66 L62 102 L54 66 L18 58 L54 50 Z" fill={accent} />
          <path
            d="M108 76 L112 94 L130 98 L112 102 L108 120 L104 102 L86 98 L104 94 Z"
            fill="#f5d28c"
          />
          <path
            d="M32 96 L35 108 L47 111 L35 114 L32 126 L29 114 L17 111 L29 108 Z"
            fill="#ffffff"
            opacity="0.9"
          />
        </svg>
      );
    case "sticker-heart":
      return (
        <svg viewBox="0 0 140 130" className="w-full drop-shadow-[0_0_12px_rgba(255,226,227,0.45)]">
          <path
            d="M70 112 C 34 86 16 62 20 38 C 23 19 42 12 56 22 C 64 28 68 35 70 40 C 72 35 76 28 84 22 C 98 12 117 19 120 38 C 124 62 106 86 70 112 Z"
            fill="none"
            stroke={accent}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "sticker-bow":
      return (
        <svg viewBox="0 0 170 120" className="w-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]">
          <path
            d="M85 48 C 56 14 18 16 20 48 C 22 76 58 72 85 52 C 112 72 148 76 150 48 C 152 16 114 14 85 48 Z"
            fill={accent}
            stroke="#ffe6ec"
            strokeWidth="2.5"
          />
          <path
            d="M78 56 Q 64 84 44 108 M92 56 Q 106 84 126 108"
            fill="none"
            stroke={accent}
            strokeWidth="11"
            strokeLinecap="round"
          />
          <circle cx="85" cy="50" r="10" fill="#ffe0e7" stroke="#c97d8e" strokeWidth="1.5" />
        </svg>
      );
    case "sticker-arrow":
      return (
        <svg viewBox="0 0 180 90" className="w-full drop-shadow-[0_0_10px_rgba(255,226,227,0.4)]">
          <path
            d="M16 66 Q 76 12 158 34"
            fill="none"
            stroke={accent}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M138 16 L162 35 L134 48"
            fill="none"
            stroke={accent}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "sticker-circle":
      return (
        <svg viewBox="0 0 220 150" className="w-full">
          <path
            d="M36 42 C 74 14 176 16 196 62 C 212 98 168 134 104 134 C 42 134 12 104 20 66 C 26 36 68 24 124 26"
            fill="none"
            stroke={accent}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "sticker-moon":
      return (
        <svg viewBox="0 0 140 140" className="w-full drop-shadow-[0_0_14px_rgba(243,220,178,0.4)]">
          <path
            d="M84 22 A 48 48 0 1 0 118 96 A 38 38 0 0 1 84 22 Z"
            fill={accent}
            stroke="#fff6e0"
            strokeWidth="2"
          />
          <path
            d="M104 34 L107 44 L117 47 L107 50 L104 60 L101 50 L91 47 L101 44 Z"
            fill="#ffe6b3"
          />
          <circle cx="92" cy="70" r="3" fill="#fff6e0" />
        </svg>
      );
    case "sticker-kiss":
      return (
        <svg viewBox="0 0 160 100" className="w-full">
          <path
            d="M18 52 C 42 26 64 26 80 38 C 96 26 118 26 142 52 C 118 46 98 50 80 48 C 62 50 42 46 18 52 Z"
            fill={accent}
          />
          <path
            d="M22 56 C 48 86 112 86 138 56 C 112 62 96 58 80 60 C 64 58 48 62 22 56 Z"
            fill={accent}
            opacity="0.88"
          />
        </svg>
      );
    case "sticker-vip":
    default:
      return (
        <svg viewBox="0 0 130 130" className="w-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]">
          <path
            d="M65 8 L78 36 L108 28 L98 58 L122 76 L92 86 L94 116 L65 100 L36 116 L38 86 L8 76 L32 58 L22 28 L52 36 Z"
            fill={accent}
            stroke="#ffeef0"
            strokeWidth="2"
          />
          <text
            x="65"
            y="71"
            textAnchor="middle"
            fill="#181016"
            fontFamily="monospace"
            fontSize="18"
            fontWeight="bold"
          >
            VIP
          </text>
        </svg>
      );
  }
}
