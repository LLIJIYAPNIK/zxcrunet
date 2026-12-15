"""Block registry: one Pydantic schema per block type and version.

The frontend mirrors every schema in zod (`frontend/src/blocks`). The backend is the
authority: blocks are validated here before they reach the draft.
"""

from typing import Annotated, Any, Literal
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    StringConstraints,
    ValidationError,
    field_validator,
    model_validator,
)

from zxcrunet.shared.application.content import (
    AudioRef,
    Embed,
    Line,
    Link,
    MediaRef,
    Short,
    Text,
    Url,
    VideoRef,
    safe_url,
)
from zxcrunet.shared.application.content import (
    ContentModel as _Model,
)
from zxcrunet.shared.application.content import (
    media_ids as _media_ids,
)
from zxcrunet.shared.domain.errors import InvalidInputError

MAX_BLOCKS_PER_PAGE = 40

TitleKind = Literal["game", "book", "anime", "series", "film"]
ALL_KINDS: tuple[TitleKind, ...] = ("game", "book", "anime", "series", "film")

# Background decoration of the profile card (hero) and the personal cover (profile).
Pattern = Literal[
    "rings", "glow", "dots", "grid", "diagonal", "plus", "waves", "circuit", "topo",
    "lattice", "arches", "crosses", "stars", "none",
]  # fmt: skip


class InvalidBlockError(InvalidInputError):
    code = "invalid_block"


# --- section appearance (any block) -------------------------------------------

#: Mirror of `sites.domain.site.FONTS` (a unit test keeps them equal).
FontId = Literal[
    "onest", "inter", "manrope", "golos", "unbounded", "russo", "dela-gothic", "tektur",
    "cormorant", "cormorant-unicase", "playfair", "eb-garamond", "lora", "pt-serif",
    "old-standard", "yeseva", "prata", "ruslan", "monomakh", "rubik-glitch", "rubik-wet-paint",
    "caveat", "marck", "jetbrains", "ibm-plex-mono", "press-start", "pixelify", "poiret",
]  # fmt: skip
#: Mirror of `sites.domain.site.BODY_FONTS`.
BodyFontId = Literal[
    "onest", "inter", "manrope", "golos", "cormorant", "cormorant-unicase", "eb-garamond",
    "lora", "pt-serif", "old-standard", "jetbrains", "ibm-plex-mono",
]  # fmt: skip
Hex = Annotated[
    str, StringConstraints(strip_whitespace=True, to_lower=True, pattern=r"^#[0-9a-fA-F]{6}$")
]
SectionBackground = Literal[
    "none", "surface", "accent", "color", "gradient", "image", "video", "pattern"
]  # fmt: skip
SectionSpace = Literal["none", "s", "m", "l"]
SectionDivider = Literal["none", "line", "ornament"]

# --- shared photo-card, moodboard & editorial visual vocabularies -------------

FrameStyle = Literal[
    "frameless",
    "clean",
    "line",
    "polaroid",
    "polaroid-noir",
    "polaroid-color",
    "gilded",
    "film-35mm",
    "velvet",
    "acrylic-glass",
    "silver-chrome",
    "torn-paper",
    "vhs-crt",
    "neon-glow",
]

MediaShape = Literal["rect", "rounded", "circle", "arch", "oval", "pill", "blob"]

Fastener = Literal[
    "none",
    "tape-top",
    "tape-left",
    "tape-right",
    "tape-rose",
    "tape-black",
    "tape-stripe",
    "tape-corners",
    "pin-red",
    "pin-rose",
    "pin-gold",
    "pin-black",
    "pin-white",
    "pin-mint",
    "mag-round-rose",
    "mag-round-black",
    "mag-round-gold",
    "mag-heart",
    "mag-star",
    "mag-moon",
    "mag-vinyl",
    "mag-flower",
    "mag-bow",
    "clip-wood",
    "clip-gold",
    "clip-silver",
]

AudioSkin = Literal["default", "vinyl", "apple-glass", "scarlet", "cassette"]

BoardSurface = Literal[
    "dark-dots",
    "light-dots",
    "paper-warm",
    "cork",
    "chalkboard",
    "glass",
    "whiteboard",
    "wiregrid",
    "velvet",
    "scrapbook",
    "darkroom-35mm",
    "vogue-editorial",
    "cyber-noir",
]

GridStyle = Literal["dots", "lines", "none"]
ParticleMode = Literal["none", "flashes", "bokeh", "rain", "champagne", "stars", "fireflies"]
NoteTone = Literal["cream", "rose", "amber", "sage", "lavender", "dark", "custom"]
GarlandStyle = Literal["edison", "g40", "fairy", "rose", "neon"]
StringStyle = Literal["string", "dashed", "arrow"]
StrokeTool = Literal["chalk", "pen", "marker"]
StrokeLayer = Literal["under", "over"]
ShowcaseStyle = Literal["carpet", "gallery", "neon-runway"]
PhoneTheme = Literal["obsidian", "titanium", "rose-gold", "silver", "midnight", "cream"]

DecorKind = Literal[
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
]

CardAspect = Literal["3:4", "4:5", "1:1", "4:3", "16:9", "9:16"]


class Appearance(_Model):
    """How a section looks around its content: background, room, divider, fonts."""

    background: SectionBackground = "none"
    #: `color`: the fill; `gradient`: from `color` to `color2` at `angle` degrees.
    color: Hex = "#121722"
    color2: Hex = "#05070b"
    angle: int = Field(default=180, ge=0, le=360)
    image: MediaRef | None = None
    #: `video`: a short muted loop behind the content (`image` is its poster).
    video: VideoRef | None = None
    #: Darkening over the image or video, in percent, so the text stays readable.
    dim: int = Field(default=45, ge=0, le=90)
    pattern: Pattern = "dots"
    space: SectionSpace = "none"
    divider: SectionDivider = "none"
    #: Empty: the site's fonts.
    heading_font: FontId | Literal[""] = ""
    body_font: BodyFontId | Literal[""] = ""


# --- business blocks ----------------------------------------------------------


class HeroSettings(_Model):
    label: Short = ""
    title: Line
    lead: Text = ""
    primary: Link | None = None
    secondary: Link | None = None
    card_name: Short = ""
    card_role: Short = ""
    avatar: MediaRef | None = None
    chips: list[Short] = Field(default_factory=list, max_length=6)
    pattern: Pattern = "rings"
    #: `card`: text and profile card; `collage`: text and up to six visuals;
    #: `fullscreen`: text over a full-screen background;
    #: `editorial`: full-bleed cover (misawq style: mobile art, chalk tag, edge fade, rail);
    #: `dual-art`: dual monochrome/contrast left+right art (zxc.guru style);
    #: `poster`: 50/50 editorial typography and framed poster.
    layout: Literal["card", "collage", "fullscreen", "editorial", "dual-art", "poster"] = "card"
    media: list[MediaRef] = Field(default_factory=list, max_length=6)
    background: MediaRef | None = None
    background_mobile: MediaRef | None = None
    bg_pos_x: int = Field(default=50, ge=0, le=100)
    bg_pos_y: int = Field(default=50, ge=0, le=100)
    #: Darkening over the full-screen background, in percent.
    dim: int = Field(default=45, ge=0, le=90)
    align: Literal["left", "center"] = "left"
    # Editorial hero fields (misawq.ru style).
    edge_fade: bool = True
    chalk_tag: Short = ""
    note_position: Literal["bottom-left", "bottom-center", "bottom-right", "center"] = "bottom-left"
    accent_color: Hex | None = None
    scroll_label: Short = ""
    scroll_href: Url | None = None
    # Dual-art hero fields (zxc.guru style).
    art_left: MediaRef | None = None
    art_right: MediaRef | None = None
    mirror_right: bool = True
    top_badge: Short = ""
    side_note: Short = ""
    # Poster hero fields (50/50 editorial poster).
    poster_frame: FrameStyle = "clean"
    poster_shape: MediaShape = "rect"
    poster_fastener: Fastener = "none"
    poster_aspect: CardAspect = "4:5"
    poster_caption: Short = ""

    @field_validator("scroll_href")
    @classmethod
    def _safe_scroll_href(cls, value: str | None) -> str | None:
        return safe_url(value) if value else None


class Fact(_Model):
    value: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=16)]
    label: Line


class FactsSettings(_Model):
    items: list[Fact] = Field(min_length=1, max_length=10)


class ExperienceItem(_Model):
    title: Short
    text: Text = ""
    current: bool = False


class ExperienceSettings(_Model):
    label: Short = ""
    title: Line = ""
    items: list[ExperienceItem] = Field(min_length=1, max_length=20)


class Project(_Model):
    label: Short = ""
    title: Short
    text: Text = ""
    tags: list[Short] = Field(default_factory=list, max_length=8)
    link: Link | None = None


class ProjectsSettings(_Model):
    layout: Literal["grid", "zxc", "list"] = "grid"
    label: Short = ""
    title: Line = ""
    all_link: Link | None = None
    items: list[Project] = Field(min_length=1, max_length=12)


class InterestsSettings(_Model):
    label: Short = ""
    items: list[Short] = Field(min_length=1, max_length=24)


Grade = Literal["", "intern", "junior", "middle", "senior", "lead", "expert"]


class Skill(_Model):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=40)]
    #: Professional grade; empty means «not shown».
    grade: Grade = ""
    #: Self-assessment for the progress bar, 0 hides the bar.
    level: int = Field(default=0, ge=0, le=100)
    #: A short note: «5 лет», «FastAPI, Django».
    note: Short = ""


class StackSettings(_Model):
    label: Short = ""
    title: Line = ""
    items: list[Skill] = Field(min_length=1, max_length=24)


ContactKind = Literal["telegram", "github", "email", "phone", "vk", "linkedin", "website"]


class Contact(_Model):
    kind: ContactKind
    label: Short
    value: Short
    url: Url

    @field_validator("url")
    @classmethod
    def _safe(cls, value: str) -> str:
        return safe_url(value)


class ContactsSettings(_Model):
    layout: Literal["cards", "zxc"] = "cards"
    eyebrow: Short = ""
    title: Line
    title_muted: Short = ""
    background: MediaRef | None = None
    items: list[Contact] = Field(min_length=1, max_length=8)


class ResumeSettings(_Model):
    label: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]
    #: None until the PDF is uploaded; such a block renders nothing.
    file: MediaRef | None = None


# --- personal blocks ----------------------------------------------------------
# Shelves, «now», characters and posts come from the owner's catalog when the page is
# rendered; blocks keep only presentation and references (title ids) to it.

Required = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]


class ProfileSettings(_Model):
    layout: Literal["banner", "zxc"] = "banner"
    cover: MediaRef | None = None
    avatar: MediaRef | None = None
    eyebrow: Short = ""
    index_text: Short = ""
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=160)]
    role_line: Short = ""
    lead: Text = ""
    mood: Short = ""
    side_note: Short = ""
    art_left: MediaRef | None = None
    art_right: MediaRef | None = None
    mirror_right: bool = True
    cta: Link | None = None
    pattern: Pattern = "glow"


class NowSettings(_Model):
    label: Short = ""
    kinds: list[TitleKind] = Field(
        default_factory=lambda: list(ALL_KINDS),
        min_length=1,
        max_length=5,
    )
    limit: int = Field(default=3, ge=1, le=6)


ShelfStyle = Literal[
    "cards", "bento", "spines", "tickets", "tracker", "zxc", "magazine", "strip", "ledger"
]


class ShelfSettings(_Model):
    kind: TitleKind
    style: ShelfStyle = "cards"
    #: Number of columns for the `cards` style.
    columns: Literal[2, 3, 4] = 4
    label: Short = ""
    title: Line = ""
    lead: Text = ""
    #: Status filters, sorting and views for guests (their choice is remembered).
    controls: bool = False
    limit: int = Field(default=12, ge=1, le=60)
    all_link: Link | None = None


class CharactersSettings(_Model):
    label: Short = ""
    title: Line = ""


class TopSettings(_Model):
    label: Short = ""
    title: Line = ""
    items: list[UUID] = Field(min_length=1, max_length=10)


class ChallengeSettings(_Model):
    label: Short = ""
    kind: TitleKind = "book"
    year: int = Field(ge=2000, le=2100)
    goal: int = Field(ge=1, le=1000)


class Quote(_Model):
    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1200)]
    source: Line = ""
    title_id: UUID | None = None


class QuotesSettings(_Model):
    layout: Literal["cards", "editorial"] = "cards"
    label: Short = ""
    title: Line = ""
    items: list[Quote] = Field(min_length=1, max_length=20)


PlaylistLayout = Literal["deck", "vinyl", "list"]


class PlaylistTrack(_Model):
    track: Required
    artist: Short = ""
    title_id: UUID | None = None
    cover: MediaRef | None = None
    url: Url | None = None
    audio: AudioRef | None = None
    audio_url: Annotated[str, StringConstraints(strip_whitespace=True, max_length=500)] | None = (
        None
    )
    duration: Annotated[str, StringConstraints(strip_whitespace=True, max_length=16)] = ""

    @field_validator("url")
    @classmethod
    def _safe(cls, value: str | None) -> str | None:
        return safe_url(value) if value else None

    @field_validator("audio_url")
    @classmethod
    def _audio_url_safe(cls, value: str | None) -> str | None:
        if value is not None and not value.lower().startswith(("https://", "http://")):
            raise ValueError("audio URL must use HTTP or HTTPS")
        return value


class PlaylistSettings(_Model):
    layout: PlaylistLayout = "deck"
    label: Short = ""
    title: Line = ""
    lead: Text = ""
    items: list[PlaylistTrack] = Field(min_length=1, max_length=30)


class PostsSettings(_Model):
    layout: Literal["grid", "editorial", "list"] = "grid"
    label: Short = ""
    title: Line = ""
    kind: Literal["all", "review", "note"] = "all"
    limit: int = Field(default=6, ge=1, le=24)


# --- media blocks (any site) -------------------------------------------------

Aspect = Literal["16:9", "9:16", "4:3", "1:1", "21:9"]


class VideoSettings(_Model):
    label: Short = ""
    title: Line = ""
    lead: Text = ""
    #: `embed`: YouTube, VK Video or Rutube; `file`: an uploaded clip.
    source: Literal["embed", "file"] = "embed"
    embed: Embed | None = None
    file: VideoRef | None = None
    poster: MediaRef | None = None
    #: For files: a player with controls, or a silent endless loop.
    mode: Literal["player", "loop"] = "player"
    aspect: Aspect = "16:9"


class CarouselItem(_Model):
    media: MediaRef
    #: Read by screen readers; never shown under the picture.
    alt: Short = ""
    link: Link | None = None


class CarouselSettings(_Model):
    label: Short = ""
    title: Line = ""
    items: list[CarouselItem] = Field(default_factory=list, max_length=30)
    #: `slides`: one frame after another; `marquee`: a strip that runs without stopping.
    mode: Literal["slides", "marquee"] = "slides"
    autoplay: bool = True
    #: Seconds per slide.
    interval: int = Field(default=5, ge=2, le=15)
    #: Seconds per lap of the strip.
    speed: int = Field(default=40, ge=10, le=120)
    direction: Literal["left", "right"] = "left"
    height: Literal["s", "m", "l"] = "m"
    pause_on_hover: bool = True


# --- collage: tiles on a 12-column grid (4 columns on phones) ------------------

DESKTOP_COLUMNS = 12
PHONE_COLUMNS = 4
MAX_ROW = 60
MAX_SPAN_ROWS = 24


class Place(_Model):
    """Cell coordinates: `x`/`y` from the top-left corner, `w`×`h` cells."""

    x: int = Field(ge=0, lt=DESKTOP_COLUMNS)
    y: int = Field(ge=0, lt=MAX_ROW)
    w: int = Field(ge=1, le=DESKTOP_COLUMNS)
    h: int = Field(ge=1, le=MAX_SPAN_ROWS)


class CollageTile(_Model):
    id: Annotated[str, StringConstraints(pattern=r"^[a-z0-9]{1,16}$")]
    kind: Literal["image", "video", "embed", "audio", "text", "button"]
    #: `image`: a picture; `video`: an uploaded clip (always a silent loop).
    media: MediaRef | None = None
    embed: Embed | None = None
    audio_url: Annotated[str, StringConstraints(strip_whitespace=True, max_length=500)] | None = (
        None
    )
    audio_file: MediaRef | None = None
    audio_title: Short = ""
    audio_artist: Short = ""
    audio_animation: Literal["none", "equalizer", "vinyl"] = "equalizer"
    audio_progress: Literal["line", "wave", "segments"] = "line"
    audio_skin: AudioSkin = "default"
    audio_color: Hex = "#b8ff3b"
    audio_background: Hex = "#171a20"
    text: Text = ""
    text_style: Literal["heading", "body", "quote", "label"] = "body"
    text_font: FontId | None = None
    text_size: int | None = Field(default=None, ge=10)
    text_color: Hex | None = None
    align: Literal["left", "center", "right"] = "left"
    #: `button`: the button itself; `image`/`video`: where a click leads.
    link: Link | None = None
    #: Behind the text of a text or button tile.
    fill: Literal["none", "surface", "accent"] = "none"
    fit: Literal["cover", "contain"] = "cover"
    rounded: bool = True
    #: Optional stylized photo/video frame, shape, custom colours, fastener and caption.
    frame_style: FrameStyle | None = None
    frame_color: Hex | None = None
    frame_bg: Hex | None = None
    frame_width: int = Field(default=2, ge=1, le=12)
    shape: MediaShape = "rect"
    fastener: Fastener = "none"
    fastener_color: Hex | None = None
    caption: Short = ""
    caption_color: Hex | None = None
    rotation: int = Field(default=0, ge=-45, le=45)
    #: Read by screen readers.
    alt: Short = ""
    desktop: Place
    #: Ignored while the collage lays itself out on phones (`CollageSettings.phone`).
    phone: Place | None = None
    #: Higher layers cover lower ones where tiles overlap.
    layer: int = Field(default=1, ge=0, le=10)

    @field_validator("audio_url")
    @classmethod
    def _audio_url_safe(cls, value: str | None) -> str | None:
        if value is not None and not value.lower().startswith(("https://", "http://")):
            raise ValueError("audio URL must use HTTP or HTTPS")
        return value

    @model_validator(mode="after")
    def _fits(self) -> "CollageTile":
        if self.desktop.x + self.desktop.w > DESKTOP_COLUMNS:
            msg = "tile is wider than the grid"
            raise ValueError(msg)
        if self.phone and self.phone.x + self.phone.w > PHONE_COLUMNS:
            msg = "tile is wider than the phone grid"
            raise ValueError(msg)
        return self


class CollageSettings(_Model):
    label: Short = ""
    title: Line = ""
    tiles: list[CollageTile] = Field(default_factory=list, max_length=24)
    #: Height of one grid row.
    cell: Literal["s", "m", "l"] = "m"
    gap: Literal["none", "s", "m"] = "s"
    #: `auto`: tiles stack in reading order; `custom`: each tile's `phone` place.
    phone: Literal["auto", "custom"] = "auto"
    #: Stretch past the content width to the screen edges.
    bleed: bool = False

    @field_validator("tiles")
    @classmethod
    def _unique_ids(cls, tiles: list[CollageTile]) -> list[CollageTile]:
        if len({t.id for t in tiles}) != len(tiles):
            msg = "tile ids must be unique"
            raise ValueError(msg)
        return tiles


# --- moodboard: free-form interactive canvas (Miro-style) ---------------------

BoardId = Annotated[str, StringConstraints(pattern=r"^[a-z0-9_-]{1,24}$")]


class MoodboardItem(_Model):
    id: BoardId
    kind: Literal["photo", "video", "note", "text", "audio", "decor"]
    x: float = Field(default=80.0, ge=-4000.0, le=8000.0)
    y: float = Field(default=80.0, ge=-4000.0, le=8000.0)
    w: float = Field(default=240.0, ge=48.0, le=1200.0)
    rot: float = Field(default=0.0, ge=-180.0, le=180.0)
    z: int = Field(default=2, ge=0, le=200)
    # Photo / video
    media: MediaRef | None = None
    aspect: CardAspect = "3:4"
    frame_style: FrameStyle = "polaroid"
    frame_color: Hex | None = None
    frame_bg: Hex | None = None
    frame_width: int = Field(default=2, ge=1, le=12)
    shape: MediaShape = "rect"
    fastener: Fastener = "tape-top"
    fastener_color: Hex | None = None
    caption: Short = ""
    caption_color: Hex | None = None
    muted: bool = True
    # Note / free text
    text: Text = ""
    note_tone: NoteTone = "rose"
    note_bg: Hex | None = None
    note_color: Hex | None = None
    text_font: FontId | None = None
    text_size: int = Field(default=24, ge=10, le=120)
    text_color: Hex | None = None
    align: Literal["left", "center", "right"] = "left"
    # Audio card
    audio_file: MediaRef | None = None
    audio_url: Annotated[str, StringConstraints(strip_whitespace=True, max_length=500)] | None = (
        None
    )
    audio_title: Short = ""
    audio_artist: Short = ""
    audio_skin: AudioSkin = "vinyl"
    audio_color: Hex | None = None
    audio_background: Hex | None = None
    # Decor / sticker
    decor_kind: DecorKind = "sticker-sparkles"
    decor_color: Hex | None = None
    flip_x: bool = False

    @field_validator("audio_url")
    @classmethod
    def _audio_url_safe(cls, value: str | None) -> str | None:
        if value is not None and not value.lower().startswith(("https://", "http://")):
            raise ValueError("audio URL must use HTTP or HTTPS")
        return value


class MoodboardFrame(_Model):
    """Named background zone on the moodboard canvas."""

    id: BoardId
    title: Short = "Zone"
    x: float = Field(default=40.0, ge=-4000.0, le=8000.0)
    y: float = Field(default=40.0, ge=-4000.0, le=8000.0)
    w: float = Field(default=520.0, ge=160.0, le=3000.0)
    h: float = Field(default=380.0, ge=120.0, le=3000.0)
    material: Literal["dark", "cork", "chalkboard", "glass", "whiteboard", "wiregrid", "velvet"] = (
        "cork"
    )
    color: Hex | None = None


class MoodboardString(_Model):
    """Pinned string / connector line between two canvas points."""

    id: BoardId
    x1: float = Field(ge=-4000.0, le=8000.0)
    y1: float = Field(ge=-4000.0, le=8000.0)
    x2: float = Field(ge=-4000.0, le=8000.0)
    y2: float = Field(ge=-4000.0, le=8000.0)
    color: Hex = "#e63946"
    sag: float = Field(default=32.0, ge=0.0, le=240.0)
    style: StringStyle = "string"


class MoodboardGarland(_Model):
    """Hanging bulb garland across two canvas points."""

    id: BoardId
    x1: float = Field(ge=-4000.0, le=8000.0)
    y1: float = Field(ge=-4000.0, le=8000.0)
    x2: float = Field(ge=-4000.0, le=8000.0)
    y2: float = Field(ge=-4000.0, le=8000.0)
    sag: float = Field(default=64.0, ge=0.0, le=260.0)
    style: GarlandStyle = "edison"
    color: Hex | None = None
    brightness: int = Field(default=100, ge=20, le=150)
    flicker: bool = True


class MoodboardStroke(_Model):
    """Freehand vector stroke drawn under or over the moodboard items."""

    id: BoardId
    layer: StrokeLayer = "over"
    tool: StrokeTool = "chalk"
    color: Hex = "#ffe2e3"
    width: int = Field(default=5, ge=1, le=36)
    glow: int = Field(default=10, ge=0, le=32)
    points: list[tuple[float, float]] = Field(min_length=2, max_length=250)


class MoodboardSettings(_Model):
    label: Short = ""
    title: Line = ""
    height: int = Field(default=640, ge=360, le=1200)
    surface: BoardSurface = "dark-dots"
    grid_style: GridStyle = "dots"
    bg_color: Hex | None = None
    bg_image: MediaRef | None = None
    bg_video: VideoRef | None = None
    bg_opacity: int = Field(default=100, ge=10, le=100)
    bg_blur: int = Field(default=0, ge=0, le=32)
    particles: ParticleMode = "none"
    show_minimap: bool = True
    allow_zoom: bool = True
    items: list[MoodboardItem] = Field(default_factory=list, max_length=60)
    frames: list[MoodboardFrame] = Field(default_factory=list, max_length=12)
    strings: list[MoodboardString] = Field(default_factory=list, max_length=30)
    garlands: list[MoodboardGarland] = Field(default_factory=list, max_length=10)
    strokes: list[MoodboardStroke] = Field(default_factory=list, max_length=120)


# --- editorial, showcase, panorama & ask blocks -------------------------------


class PressItem(_Model):
    label: Short
    value: Short


class SpotlightThumb(_Model):
    media: MediaRef
    tag: Short = ""
    badge: Short = ""


class SpotlightSettings(_Model):
    kicker: Short = ""
    title: Line
    subtitle: Text = ""
    bg_color: Hex | None = None
    glow_color: Hex | None = None
    glow_opacity: int = Field(default=16, ge=0, le=80)
    marquee_enabled: bool = True
    marquee_line1: Line = ""
    marquee_line2: Line = ""
    marquee_color: Hex | None = None
    marquee_stroke: Hex | None = None
    marquee_opacity: int = Field(default=14, ge=0, le=60)
    marquee_speed: int = Field(default=38, ge=12, le=90)
    press_items: list[PressItem] = Field(default_factory=list, max_length=6)
    masthead_left: Short = ""
    masthead_right: Short = ""
    frame_style: FrameStyle = "clean"
    frame_color: Hex | None = None
    frame_bg: Hex | None = None
    show_hud: bool = True
    autograph_text: Short = ""
    autograph_image: MediaRef | None = None
    autograph_color: Hex | None = None
    autograph_glow: bool = True
    cutout_image: MediaRef | None = None
    cutout_width: int = Field(default=180, ge=80, le=360)
    thumbs: list[SpotlightThumb] = Field(default_factory=list, max_length=8)


class GalleryItem(_Model):
    media: MediaRef
    caption: Short = ""
    alt: Short = ""
    frame_style: FrameStyle | None = None
    frame_color: Hex | None = None
    frame_bg: Hex | None = None
    shape: MediaShape | None = None
    fastener: Fastener | None = None
    fastener_color: Hex | None = None
    rotation: int | None = Field(default=None, ge=-15, le=15)


class GallerySettings(_Model):
    label: Short = ""
    title: Line = ""
    lead: Text = ""
    columns: Literal[2, 3, 4] = 3
    aspect: CardAspect = "3:4"
    frame_style: FrameStyle = "polaroid"
    frame_color: Hex | None = None
    frame_bg: Hex | None = None
    frame_width: int = Field(default=2, ge=1, le=12)
    shape: MediaShape = "rect"
    fastener: Fastener = "none"
    fastener_color: Hex | None = None
    caption_color: Hex | None = None
    show_captions: bool = True
    show_hud: bool = False
    tilt: bool = False
    lightbox: bool = True
    items: list[GalleryItem] = Field(default_factory=list, max_length=24)


class SplitSettings(_Model):
    layout: Literal["image-right", "image-left", "zxc-about"] = "image-right"
    kicker: Short = ""
    title: Line
    lead: Text = ""
    body: Text = ""
    quote: Text = ""
    caption: Short = ""
    tags: list[Short] = Field(default_factory=list, max_length=12)
    button: Link | None = None
    media: MediaRef | None = None
    aspect: CardAspect = "4:5"
    frame_style: FrameStyle = "clean"
    frame_color: Hex | None = None
    frame_bg: Hex | None = None
    frame_width: int = Field(default=2, ge=1, le=12)
    shape: MediaShape = "rect"
    fastener: Fastener = "none"
    fastener_color: Hex | None = None
    show_hud: bool = True
    hud_left: Short = "REC · STORY"
    hud_right: Short = "35MM"
    accent_color: Hex | None = None


class MarqueeBannerSettings(_Model):
    kicker: Short = ""
    title: Line
    sub: Line = ""
    button: Link | None = None
    align: Literal["left", "center", "right"] = "center"
    marquee_enabled: bool = True
    marquee_line1: Line = ""
    marquee_line2: Line = ""
    marquee_color: Hex | None = None
    marquee_stroke: Hex | None = None
    marquee_opacity: int = Field(default=18, ge=0, le=60)
    marquee_speed: int = Field(default=36, ge=12, le=90)
    accent_color: Hex | None = None
    bg_color: Hex | None = None


class ShowcaseStand(_Model):
    id: BoardId
    title: Line
    kicker: Short = ""
    badge: Short = ""
    meta: Short = ""
    cta: Short = "Открыть"
    accent_color: Hex = "#ffe2e3"
    poster: MediaRef | None = None
    frame_style: FrameStyle = "clean"
    link: Link | None = None
    #: Optional ID of a moodboard block on the same page to open in a fullscreen modal.
    board_block_id: str = Field(default="", max_length=64)


class ShowcaseSettings(_Model):
    kicker: Short = ""
    title: Line = ""
    style: ShowcaseStyle = "carpet"
    runner_color: Hex = "#c81422"
    show_runner: bool = True
    show_ropes: bool = True
    flashes: bool = True
    stands: list[ShowcaseStand] = Field(default_factory=list, max_length=12)


class PanoramaSettings(_Model):
    panorama: MediaRef | None = None
    vehicle: MediaRef | None = None
    scroll_height: int = Field(default=280, ge=180, le=460)
    edge_fades: bool = True
    show_billboard: bool = True
    billboard_text: Short = "Let's Start"
    billboard_cta: Short = ""
    billboard_href: Url | None = None
    billboard_color: Hex = "#ffe678"
    billboard_bg: Hex = "#1a1412"
    billboard_bulbs: bool = True
    show_hud: bool = True
    hud_start: Short = "START"
    hud_end: Short = "FINISH"
    theme_tint: Hex = "#0b0812"

    @field_validator("billboard_href")
    @classmethod
    def _safe_href(cls, value: str | None) -> str | None:
        return safe_url(value) if value else None


class AskSettings(_Model):
    kicker: Short = ""
    title: Line = "Задай вопрос"
    subtitle: Text = ""
    phone_theme: PhoneTheme = "obsidian"
    accent_color: Hex | None = None
    bubble_in_color: Hex | None = None
    bubble_out_color: Hex | None = None
    show_artifacts: bool = True
    polaroid_media: MediaRef | None = None
    polaroid_tag: Short = ""
    polaroid_style: FrameStyle = "polaroid"
    ticket_eyebrow: Short = "ADMIT ONE"
    ticket_title: Short = "Secret Inbox"
    ticket_sub: Short = "VIP LINE"
    owner_name: Short = ""
    inbox_title: Short = "Сообщения"
    phone_note: Short = "или просто расскажи секрет..."
    chalk_lead: Short = "Напиши анонимно"
    form_title: Short = "Новое сообщение"
    form_badge: Short = "100% анонимно"
    alias_placeholder: Short = "Подпись (необязательно)"
    question_placeholder: Line = "Спроси о чём угодно — ответ появится в телефоне..."
    submit_label: Short = "Отправить"
    prompts: list[Short] = Field(default_factory=list, max_length=8)
    allow_submissions: bool = True
    sound_enabled: bool = True


SCHEMAS: dict[str, dict[int, type[_Model]]] = {
    "hero": {1: HeroSettings},
    "facts": {1: FactsSettings},
    "experience": {1: ExperienceSettings},
    "projects": {1: ProjectsSettings},
    "interests": {1: InterestsSettings},
    "stack": {1: StackSettings},
    "contacts": {1: ContactsSettings},
    "resume": {1: ResumeSettings},
    "profile": {1: ProfileSettings},
    "now": {1: NowSettings},
    "shelf": {1: ShelfSettings},
    "characters": {1: CharactersSettings},
    "top": {1: TopSettings},
    "challenge": {1: ChallengeSettings},
    "quotes": {1: QuotesSettings},
    "playlist": {1: PlaylistSettings},
    "posts": {1: PostsSettings},
    "video": {1: VideoSettings},
    "carousel": {1: CarouselSettings},
    "collage": {1: CollageSettings},
    "moodboard": {1: MoodboardSettings},
    "spotlight": {1: SpotlightSettings},
    "gallery": {1: GallerySettings},
    "split": {1: SplitSettings},
    "marquee_banner": {1: MarqueeBannerSettings},
    "showcase": {1: ShowcaseSettings},
    "panorama": {1: PanoramaSettings},
    "ask": {1: AskSettings},
}

BlockType = Literal[
    "hero",
    "facts",
    "experience",
    "projects",
    "interests",
    "stack",
    "contacts",
    "resume",
    "profile",
    "now",
    "shelf",
    "characters",
    "top",
    "challenge",
    "quotes",
    "playlist",
    "posts",
    "video",
    "carousel",
    "collage",
    "moodboard",
    "spotlight",
    "gallery",
    "split",
    "marquee_banner",
    "showcase",
    "panorama",
    "ask",
]


class BlockIn(BaseModel):
    """Envelope the editor sends; `settings` is checked against the type's schema."""

    model_config = ConfigDict(extra="forbid")

    id: UUID
    type: BlockType
    version: int = Field(default=1, ge=1)
    hidden: bool = False
    settings: dict[str, Any]
    appearance: Appearance | None = None


def _errors(exc: ValidationError) -> list[dict[str, Any]]:
    return [
        {"loc": [str(p) for p in err["loc"]], "msg": err["msg"], "type": err["type"]}
        for err in exc.errors()
    ]


COMMON_BLOCKS = frozenset(
    {
        "hero",
        "interests",
        "contacts",
        "playlist",
        "video",
        "carousel",
        "collage",
        "moodboard",
        "spotlight",
        "gallery",
        "split",
        "marquee_banner",
        "showcase",
        "panorama",
        "ask",
    }
)
PERSONAL_ONLY = frozenset(
    {"profile", "now", "shelf", "characters", "top", "challenge", "quotes", "posts"}
)
BUSINESS_ONLY = frozenset(SCHEMAS) - COMMON_BLOCKS - PERSONAL_ONLY


def allowed_for(site_kind: str) -> frozenset[str]:
    """Block types a site of this kind may use (catalog blocks only on personal sites)."""
    return COMMON_BLOCKS | (PERSONAL_ONLY if site_kind == "personal" else BUSINESS_ONLY)


def validate_blocks(blocks: list[BlockIn], site_kind: str | None = None) -> list[dict[str, Any]]:
    """Validate and normalise; returns plain dicts ready to be stored."""
    if len(blocks) > MAX_BLOCKS_PER_PAGE:
        raise InvalidBlockError("Too many blocks", {"max": MAX_BLOCKS_PER_PAGE})
    if len({b.id for b in blocks}) != len(blocks):
        raise InvalidBlockError("Block ids must be unique")
    allowed = allowed_for(site_kind) if site_kind else frozenset(SCHEMAS)
    result: list[dict[str, Any]] = []
    for index, block in enumerate(blocks):
        if block.type not in allowed:
            raise InvalidBlockError(
                "Block is not available for this kind of site",
                {"index": index, "type": block.type},
            )
        schema = SCHEMAS[block.type].get(block.version)
        if schema is None:
            raise InvalidBlockError("Unknown block version", {"index": index, "type": block.type})
        try:
            settings = schema.model_validate(block.settings)
        except ValidationError as exc:
            raise InvalidBlockError(
                "Block settings are invalid",
                {"index": index, "type": block.type, "errors": _errors(exc)},
            ) from exc
        stored: dict[str, Any] = {
            "id": str(block.id),
            "type": block.type,
            "version": block.version,
            "hidden": block.hidden,
            "settings": settings.model_dump(mode="json"),
        }
        if block.appearance is not None and block.appearance != Appearance():
            stored["appearance"] = block.appearance.model_dump(mode="json")
        result.append(stored)
    return result


def media_ids(blocks: list[dict[str, Any]]) -> set[UUID]:
    """Every uploaded file a list of validated blocks refers to."""
    return _media_ids([[b["settings"], b.get("appearance")] for b in blocks])
