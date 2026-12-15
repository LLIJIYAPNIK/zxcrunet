from datetime import UTC, datetime
from typing import Any, get_args
from uuid import UUID, uuid4

import pytest
from pydantic import ValidationError

from zxcrunet.sites.application.blocks import (
    MAX_BLOCKS_PER_PAGE,
    BlockIn,
    BodyFontId,
    FontId,
    InvalidBlockError,
    media_ids,
    validate_blocks,
)
from zxcrunet.sites.domain.site import BODY_FONTS, FONTS, Site, SiteKind, Slug

NOW = datetime(2026, 11, 12, tzinfo=UTC)


def block(type_: str, settings: dict[str, Any], **extra: Any) -> BlockIn:
    return BlockIn(id=uuid4(), type=type_, settings=settings, **extra)


HERO = {
    "label": "Backend · Python",
    "title": "  Анна Волкова, продуктовый дизайнер ",
    "primary": {"label": "Написать", "url": "https://t.me/anna"},
    "chips": ["Figma"],
}


def test_valid_blocks_are_normalised() -> None:
    [hero] = validate_blocks([block("hero", HERO)])

    assert hero["type"] == "hero"
    assert hero["version"] == 1
    assert hero["hidden"] is False
    assert hero["settings"]["title"] == "Анна Волкова, продуктовый дизайнер"
    assert hero["settings"]["secondary"] is None
    assert hero["settings"]["pattern"] == "rings"


def test_card_and_cover_patterns() -> None:
    [hero] = validate_blocks([block("hero", {**HERO, "pattern": "circuit"})])
    [profile] = validate_blocks([block("profile", {"title": "Обо мне"})], "personal")

    assert hero["settings"]["pattern"] == "circuit"
    assert profile["settings"]["pattern"] == "glow"
    with pytest.raises(InvalidBlockError):
        validate_blocks([block("hero", {**HERO, "pattern": "url(javascript:x)"})])


@pytest.mark.parametrize(
    "url",
    ["javascript:alert(1)", "data:text/html,x", "//evil.example", "https://a b", "vbscript:x"],
)
def test_unsafe_links_are_rejected(url: str) -> None:
    with pytest.raises(InvalidBlockError) as info:
        validate_blocks([block("hero", {**HERO, "primary": {"label": "x", "url": url}})])

    assert info.value.details["index"] == 0
    assert info.value.details["errors"][0]["loc"][:2] == ["primary", "url"]


@pytest.mark.parametrize(
    "url",
    [
        "https://github.com/anna",
        "mailto:anna@example.com",
        "tel:+79990000000",
        "tg://resolve?domain=a",
        "#b-1",
    ],
)
def test_safe_links(url: str) -> None:
    validate_blocks([block("hero", {**HERO, "primary": {"label": "x", "url": url}})])


def test_unknown_fields_and_missing_required_fail() -> None:
    with pytest.raises(InvalidBlockError):
        validate_blocks([block("hero", {**HERO, "html": "<script>"})])
    with pytest.raises(InvalidBlockError):
        validate_blocks([block("facts", {"items": []})])


def test_unknown_version_and_duplicates() -> None:
    with pytest.raises(InvalidBlockError, match="version"):
        validate_blocks([block("hero", HERO, version=9)])
    same = block("hero", HERO)
    with pytest.raises(InvalidBlockError, match="unique"):
        validate_blocks([same, same])


def test_block_count_limit() -> None:
    blocks = [block("interests", {"items": ["a"]}) for _ in range(MAX_BLOCKS_PER_PAGE + 1)]

    with pytest.raises(InvalidBlockError, match="Too many"):
        validate_blocks(blocks)


def test_media_ids_are_found_anywhere() -> None:
    avatar, resume = uuid4(), uuid4()
    blocks = validate_blocks(
        [
            block("hero", {**HERO, "avatar": {"id": str(avatar), "url": "/media/2026/11/a.webp"}}),
            block("resume", {"label": "PDF", "file": {"id": str(resume), "url": "/media/r.pdf"}}),
        ]
    )

    assert media_ids(blocks) == {avatar, resume}


def test_media_url_must_be_local() -> None:
    with pytest.raises(InvalidBlockError):
        validate_blocks(
            [block("resume", {"label": "PDF", "file": {"id": str(uuid4()), "url": "https://x"}})]
        )


def test_snapshot_drops_hidden_blocks_and_counts_changes() -> None:
    site = Site.create(uuid4(), SiteKind.BUSINESS, Slug.parse("anna"), "Анна", NOW)
    home = site.pages[0]
    blocks = validate_blocks(
        [block("hero", HERO), block("interests", {"items": ["DDD"]}, hidden=True)]
    )

    site.set_blocks(home.id, blocks, NOW)
    site.publish(NOW, owner_email_verified=True)

    assert [b["type"] for b in site.published["pages"][0]["blocks"]] == ["hero"]  # type: ignore[index]
    assert site.unpublished_changes == 0
    site.set_blocks(home.id, blocks[:1], NOW)
    site.rename("Анна В.", NOW)
    assert site.unpublished_changes == 2


CONTACTS: dict[str, Any] = {
    "title": "Пишите",
    "items": [
        {"kind": "telegram", "label": "Telegram", "value": "@sasha", "url": "https://t.me/sasha"}
    ],
}

PERSONAL: dict[str, dict[str, Any]] = {
    "profile": {"title": "Саша Кулебякин: игры, книги и сериалы", "mood": "Дочитываю Канемана"},
    "now": {},
    "shelf": {"kind": "game", "style": "bento", "controls": True},
    "characters": {"title": "Мои персонажи"},
    "top": {"items": [str(uuid4())]},
    "challenge": {"year": 2026, "goal": 15},
    "quotes": {"items": [{"text": "Ничто в жизни не важно настолько…", "source": "Канеман"}]},
    "playlist": {"items": [{"track": "Firelink Shrine", "url": "https://music.example/x"}]},
    "posts": {"kind": "review"},
}


@pytest.mark.parametrize("type_", sorted(PERSONAL))
def test_personal_blocks_validate_on_personal_sites(type_: str) -> None:
    (stored,) = validate_blocks([block(type_, PERSONAL[type_])], "personal")

    assert stored["type"] == type_


def test_personal_blocks_are_not_for_business_sites() -> None:
    with pytest.raises(InvalidBlockError, match="not available"):
        validate_blocks([block("shelf", PERSONAL["shelf"])], "business")
    with pytest.raises(InvalidBlockError, match="not available"):
        validate_blocks([block("facts", {"items": [{"value": "1", "label": "x"}]})], "personal")
    # Shared blocks work everywhere.
    validate_blocks([block("contacts", CONTACTS)], "personal")


@pytest.mark.parametrize(
    ("type_", "settings"),
    [
        ("shelf", {"kind": "music"}),
        ("now", {"limit": 7}),
        ("top", {"items": []}),
        ("challenge", {"year": 2026, "goal": 0}),
        ("playlist", {"items": [{"track": "x", "url": "javascript:alert(1)"}]}),
    ],
)
def test_personal_blocks_reject_bad_settings(type_: str, settings: dict[str, Any]) -> None:
    with pytest.raises(InvalidBlockError):
        validate_blocks([block(type_, settings)], "personal")


def test_facts_take_up_to_ten_items() -> None:
    fact = {"value": "1", "label": "x"}
    (stored,) = validate_blocks([block("facts", {"items": [fact] * 10})], "business")

    assert len(stored["settings"]["items"]) == 10
    with pytest.raises(InvalidBlockError):
        validate_blocks([block("facts", {"items": [fact] * 11})])


def test_stack_skills_with_grade_and_level() -> None:
    skills = [
        {"name": " Python ", "grade": "senior", "level": 90, "note": "8 лет"},
        {"name": "Go"},
    ]
    (stored,) = validate_blocks([block("stack", {"items": skills})], "business")

    python, go = stored["settings"]["items"]
    assert python == {"name": "Python", "grade": "senior", "level": 90, "note": "8 лет"}
    assert go == {"name": "Go", "grade": "", "level": 0, "note": ""}


@pytest.mark.parametrize(
    "skill",
    [{"name": "Python", "grade": "god"}, {"name": "Python", "level": 101}, {"name": " "}],
)
def test_stack_rejects_bad_skills(skill: dict[str, Any]) -> None:
    with pytest.raises(InvalidBlockError):
        validate_blocks([block("stack", {"items": [skill]})])


def test_stack_is_business_only() -> None:
    with pytest.raises(InvalidBlockError, match="not available"):
        validate_blocks([block("stack", {"items": [{"name": "Python"}]})], "personal")


def test_fonts_mirror_the_domain() -> None:
    assert get_args(FontId) == FONTS
    assert set(get_args(BodyFontId)) == BODY_FONTS


def test_appearance_is_stored_only_when_set() -> None:
    cover = uuid4()
    plain, styled = validate_blocks(
        [
            block("hero", HERO, appearance={}),
            block(
                "facts",
                {"items": [{"value": "8", "label": "лет"}]},
                appearance={
                    "background": "image",
                    "image": {"id": str(cover), "url": "/media/2026/11/c.webp"},
                    "dim": 60,
                    "color": "#AABBCC",
                    "divider": "ornament",
                    "heading_font": "ruslan",
                    "body_font": "lora",
                },
            ),
        ]
    )

    assert "appearance" not in plain
    assert styled["appearance"]["background"] == "image"
    assert styled["appearance"]["color"] == "#aabbcc"
    assert styled["appearance"]["space"] == "none"
    assert media_ids([plain, styled]) == {cover}


@pytest.mark.parametrize(
    "appearance",
    [
        {"background": "hologram"},
        {"color": "red"},
        {"dim": 95},
        {"angle": 400},
        {"heading_font": "comic-sans"},
        {"body_font": "ruslan"},
        {"extra": 1},
    ],
)
def test_bad_appearance_is_rejected(appearance: dict[str, Any]) -> None:
    with pytest.raises(ValidationError):
        block("hero", HERO, appearance=appearance)


VIDEO_FILE = {"id": "0195f3a0-0000-7000-8000-000000000001", "url": "/media/2026/11/a.mp4"}
PICTURE = {"id": "0195f3a0-0000-7000-8000-000000000002", "url": "/media/2026/11/b.webp"}


@pytest.mark.parametrize(
    "embed",
    [
        {"provider": "youtube", "id": "dQw4w9WgXcQ"},
        {"provider": "vk", "id": "-22822305_456241864", "hash": "a1b2c3d4e5f6"},
        {"provider": "rutube", "id": "c6cc4d620b1d4338901770a44b3e82f4"},
    ],
)
def test_video_embeds_by_provider_and_id(embed: dict[str, str]) -> None:
    [video] = validate_blocks([block("video", {"embed": embed})], "personal")

    assert video["settings"]["embed"]["id"] == embed["id"]
    assert video["settings"]["source"] == "embed"


@pytest.mark.parametrize(
    "embed",
    [
        {"provider": "youtube", "id": "https://youtu.be/dQw4w9WgXcQ"},
        {"provider": "youtube", "id": "dQw4w9WgXc'"},
        {"provider": "vk", "id": "video-1_2"},
        {"provider": "rutube", "id": "C6CC4D620B1D4338901770A44B3E82F4"},
        {"provider": "vimeo", "id": "123"},
        {"provider": "vk", "id": "-1_2", "hash": "zz"},
    ],
)
def test_video_embeds_reject_anything_but_ids(embed: dict[str, str]) -> None:
    with pytest.raises(InvalidBlockError):
        validate_blocks([block("video", {"embed": embed})])


def test_uploaded_video_must_be_a_clip() -> None:
    [video] = validate_blocks(
        [block("video", {"source": "file", "file": VIDEO_FILE, "mode": "loop", "aspect": "9:16"})]
    )
    assert video["settings"]["file"]["url"].endswith(".mp4")
    assert media_ids([video]) == {UUID(VIDEO_FILE["id"])}
    with pytest.raises(InvalidBlockError):
        validate_blocks([block("video", {"source": "file", "file": PICTURE})])


def test_carousel_with_pictures_and_clips() -> None:
    [carousel] = validate_blocks(
        [
            block(
                "carousel",
                {
                    "items": [
                        {"media": PICTURE, "alt": "Закат"},
                        {"media": VIDEO_FILE, "link": {"label": "", "url": "https://x.example"}},
                    ],
                    "mode": "marquee",
                    "speed": 30,
                    "direction": "right",
                },
            )
        ],
        "business",
    )

    assert carousel["settings"]["autoplay"] is True
    assert len(carousel["settings"]["items"]) == 2
    for bad in ({"interval": 1}, {"speed": 500}, {"items": [{"media": PICTURE}] * 31}):
        with pytest.raises(InvalidBlockError):
            validate_blocks([block("carousel", bad)])


def test_video_background_takes_a_clip() -> None:
    [hero] = validate_blocks(
        [block("hero", HERO, appearance={"background": "video", "video": VIDEO_FILE})]
    )
    assert hero["appearance"]["video"]["url"] == VIDEO_FILE["url"]
    with pytest.raises(ValidationError):
        block("hero", HERO, appearance={"background": "video", "video": PICTURE})


def tile(tile_id: str, kind: str = "text", **extra: Any) -> dict[str, Any]:
    return {"id": tile_id, "kind": kind, "desktop": {"x": 0, "y": 0, "w": 6, "h": 3}, **extra}


def test_collage_places_tiles_on_both_grids() -> None:
    [collage] = validate_blocks(
        [
            block(
                "collage",
                {
                    "tiles": [
                        tile("a", "image", media=PICTURE, layer=3),
                        tile("b", text="Тень и пламя", text_style="heading"),
                        tile(
                            "c",
                            "button",
                            link={"label": "Написать", "url": "https://t.me/anna"},
                            desktop={"x": 8, "y": 4, "w": 4, "h": 1},
                            phone={"x": 0, "y": 9, "w": 4, "h": 1},
                        ),
                        tile("d", "embed", embed={"provider": "youtube", "id": "dQw4w9WgXcQ"}),
                        tile("e", "video", media=VIDEO_FILE),
                    ],
                    "phone": "custom",
                },
            )
        ],
        "personal",
    )

    tiles = collage["settings"]["tiles"]
    assert [t["kind"] for t in tiles] == ["image", "text", "button", "embed", "video"]
    assert tiles[0]["layer"] == 3
    assert tiles[2]["phone"] == {"x": 0, "y": 9, "w": 4, "h": 1}
    assert media_ids([collage]) == {UUID(PICTURE["id"]), UUID(VIDEO_FILE["id"])}


@pytest.mark.parametrize(
    "tiles",
    [
        [tile("a", desktop={"x": 8, "y": 0, "w": 6, "h": 2})],
        [tile("a", phone={"x": 2, "y": 0, "w": 3, "h": 2})],
        [tile("a"), tile("a")],
        [tile("A")],
        [tile("a", "sticker")],
        [tile("a", desktop={"x": 0, "y": 0, "w": 6, "h": 30})],
        [tile("a", "button", link={"label": "x", "url": "javascript:alert(1)"})],
        [tile(f"t{i}") for i in range(25)],
    ],
)
def test_collage_rejects_bad_tiles(tiles: list[dict[str, Any]]) -> None:
    with pytest.raises(InvalidBlockError):
        validate_blocks([block("collage", {"tiles": tiles})])


def test_hero_layouts() -> None:
    [card, collage, full] = validate_blocks(
        [
            block("hero", HERO),
            block("hero", {**HERO, "layout": "collage", "media": [PICTURE, VIDEO_FILE]}),
            block(
                "hero",
                {**HERO, "layout": "fullscreen", "background": VIDEO_FILE, "align": "center"},
            ),
        ]
    )

    assert card["settings"]["layout"] == "card"
    assert len(collage["settings"]["media"]) == 2
    assert full["settings"]["dim"] == 45
    with pytest.raises(InvalidBlockError):
        validate_blocks([block("hero", {**HERO, "media": [PICTURE] * 7})])


def test_collage_tile_styled_frames_shapes_and_fasteners() -> None:
    [collage] = validate_blocks(
        [
            block(
                "collage",
                {
                    "tiles": [
                        tile(
                            "p1",
                            "image",
                            media=PICTURE,
                            frame_style="polaroid-color",
                            frame_color="#FFE2E3",
                            frame_bg="#14131A",
                            frame_width=4,
                            shape="arch",
                            fastener="pin-gold",
                            fastener_color="#E7C882",
                            caption="Ночной кадр",
                            caption_color="#FFFFFF",
                            rotation=-6,
                        ),
                        tile(
                            "a1",
                            "audio",
                            audio_title="Track",
                            audio_skin="cassette",
                            audio_color="#FFE2E3",
                            audio_background="#1A161E",
                        ),
                    ]
                },
            )
        ]
    )
    img_tile, audio_tile = collage["settings"]["tiles"]
    assert img_tile["frame_style"] == "polaroid-color"
    assert img_tile["frame_color"] == "#ffe2e3"
    assert img_tile["shape"] == "arch"
    assert img_tile["fastener"] == "pin-gold"
    assert img_tile["rotation"] == -6
    assert audio_tile["audio_skin"] == "cassette"


def test_new_studio_blocks_validate_for_both_site_kinds() -> None:
    audio_file = {"id": "0195f3a0-0000-7000-8000-000000000003", "url": "/media/2026/11/a.mp3"}
    studio_blocks = [
        block(
            "moodboard",
            {
                "title": "Мудборд",
                "surface": "cork",
                "particles": "flashes",
                "items": [
                    {
                        "id": "p1",
                        "kind": "photo",
                        "media": PICTURE,
                        "frame_style": "film-35mm",
                        "shape": "rounded",
                        "fastener": "tape-rose",
                        "rot": -4.5,
                    },
                    {
                        "id": "n1",
                        "kind": "note",
                        "text": "Идея дня",
                        "note_tone": "custom",
                        "note_bg": "#ffe2e3",
                        "note_color": "#141016",
                    },
                    {
                        "id": "a1",
                        "kind": "audio",
                        "audio_file": audio_file,
                        "audio_title": "Midnight",
                        "audio_skin": "vinyl",
                    },
                    {
                        "id": "d1",
                        "kind": "decor",
                        "decor_kind": "prop-vinyl",
                        "decor_color": "#ebc1c2",
                    },
                ],
                "frames": [{"id": "f1", "title": "Zone A", "material": "velvet"}],
                "strings": [{"id": "s1", "x1": 10, "y1": 10, "x2": 200, "y2": 180}],
                "garlands": [{"id": "g1", "x1": 0, "y1": 20, "x2": 800, "y2": 20}],
                "strokes": [{"id": "k1", "points": [[10, 10], [40, 50], [90, 30]]}],
            },
        ),
        block(
            "spotlight",
            {
                "title": "All eyes *on you*",
                "kicker": "cover story",
                "press_items": [{"label": "ISSUE", "value": "NIGHT"}],
                "thumbs": [{"media": PICTURE, "tag": "mirror flash"}],
                "cutout_image": PICTURE,
            },
        ),
        block(
            "gallery",
            {
                "title": "Кадры",
                "columns": 3,
                "frame_style": "gilded",
                "items": [{"media": PICTURE, "caption": "Кадр 1", "frame_style": "vhs-crt"}],
            },
        ),
        block(
            "split",
            {
                "layout": "image-left",
                "title": "Between *frames*",
                "media": PICTURE,
                "frame_style": "acrylic-glass",
            },
        ),
        block(
            "marquee_banner",
            {"title": "Стиль говорит сам за себя", "marquee_line1": "ARCHIVE · NIGHT"},
        ),
        block(
            "showcase",
            {
                "title": "Red *carpet*",
                "runner_color": "#c81422",
                "stands": [{"id": "s1", "title": "Mirror & *Flash*", "poster": PICTURE}],
            },
        ),
        block(
            "panorama",
            {
                "panorama": PICTURE,
                "billboard_text": "Let's Start",
                "billboard_href": "#showcase",
            },
        ),
        block(
            "ask",
            {
                "title": "Ask *anything*",
                "phone_theme": "rose-gold",
                "polaroid_media": PICTURE,
                "prompts": ["Что в плейлисте?"],
            },
        ),
    ]

    for kind in ("business", "personal"):
        validated = validate_blocks(studio_blocks, kind)
        assert len(validated) == len(studio_blocks)
        assert media_ids(validated) == {UUID(PICTURE["id"]), UUID(audio_file["id"])}


def test_new_blocks_reject_unsafe_urls_and_invalid_frames() -> None:
    with pytest.raises(InvalidBlockError):
        validate_blocks([block("panorama", {"billboard_href": "javascript:alert(1)"})])
    with pytest.raises(InvalidBlockError):
        validate_blocks([block("gallery", {"frame_style": "unknown-frame"})])
    with pytest.raises(InvalidBlockError):
        validate_blocks([block("moodboard", {"items": [{"id": "a", "kind": "photo", "w": 10}]})])


def test_editorial_style_and_theme_effects() -> None:
    from zxcrunet.sites.domain.errors import InvalidThemeError  # noqa: PLC0415
    from zxcrunet.sites.domain.site import SiteStyle, Theme, ThemeEffects  # noqa: PLC0415

    theme = Theme().with_look(SiteStyle.EDITORIAL, "cormorant", "inter")
    effects = ThemeEffects.parse(
        {
            "particles": "flashes",
            "cursor_spotlight": True,
            "music_enabled": True,
            "music_title": "Midnight Velvet",
            "music_audio_url": "/media/2026/11/song.mp3",
            "music_accent": "#FFE2E3",
        }
    )
    theme = theme.with_effects(effects)
    data = theme.as_dict()
    assert data["style"] == "editorial"
    assert data["effects"]["particles"] == "flashes"
    assert data["effects"]["music_accent"] == "#ffe2e3"

    with pytest.raises(InvalidThemeError):
        ThemeEffects.parse({"particles": "fireworks"})
    with pytest.raises(InvalidThemeError):
        ThemeEffects.parse({"music_audio_url": "https://evil.example/a.mp3"})


def test_zxc_style_and_cormorant_unicase_font() -> None:
    from zxcrunet.sites.domain.site import SiteStyle, Theme  # noqa: PLC0415

    theme = Theme.parse("#e3242b", "#f0e6e6").with_look(
        SiteStyle.ZXC, "cormorant-unicase", "cormorant-unicase"
    )
    data = theme.as_dict()
    assert data["style"] == "zxc"
    assert data["heading_font"] == "cormorant-unicase"
    assert data["body_font"] == "cormorant-unicase"


def test_zxc_block_layouts_validate() -> None:
    media = {"id": "0195f3c0-0000-7000-b000-000000000050", "url": "/media/2026/12/art.png"}
    validated = validate_blocks(
        [
            block(
                "profile",
                {
                    "layout": "zxc",
                    "eyebrow": "Игры · Аниме",
                    "index_text": "0/13/0 SF MID",
                    "title": "Александр Кулебякин",
                    "role_line": "LLIJIYAPNIK / ZXC",
                    "side_note": "МАСТЕР СВОЕГО ПИТОНА",
                    "art_left": media,
                    "art_right": media,
                    "mirror_right": True,
                    "cta": {"label": "Открыть полки", "url": "#games"},
                },
            ),
            block(
                "split",
                {
                    "layout": "zxc-about",
                    "kicker": "1000-7",
                    "title": "Я люблю DxD",
                    "lead": "Собираю полки.",
                    "body": "Здесь всё, что остаётся со мной после кода.",
                    "quote": "Как дотер не состоялся, зато коллекцию собрал",
                    "caption": "моя вайфу",
                    "tags": ["Игры", "Аниме", "Фильмы", "Сериалы"],
                    "media": media,
                },
            ),
            block("shelf", {"kind": "game", "style": "zxc", "title": "Игры"}),
            block(
                "contacts",
                {
                    "layout": "zxc",
                    "eyebrow": "Я абсолют",
                    "title": "1000-7 гуль дединсайд?",
                    "background": media,
                    "items": [
                        {
                            "kind": "github",
                            "label": "GitHub",
                            "value": "github.com/LLIJIYAPNIK",
                            "url": "https://github.com/LLIJIYAPNIK",
                        }
                    ],
                },
            ),
        ],
        site_kind=SiteKind.PERSONAL,
    )
    assert [b["type"] for b in validated] == ["profile", "split", "shelf", "contacts"]
    assert validated[0]["settings"]["layout"] == "zxc"
    assert validated[1]["settings"]["layout"] == "zxc-about"
    assert validated[2]["settings"]["style"] == "zxc"
    assert validated[3]["settings"]["layout"] == "zxc"


def test_grid_layout_variants_validate() -> None:
    personal = validate_blocks(
        [
            block("shelf", {"kind": "anime", "style": "magazine"}),
            block("shelf", {"kind": "film", "style": "strip"}),
            block("shelf", {"kind": "series", "style": "ledger"}),
            block("shelf", {"kind": "book", "style": "cards", "columns": 3}),
            block("posts", {"layout": "editorial", "kind": "all"}),
            block("posts", {"layout": "list", "kind": "review"}),
            block("quotes", {"layout": "editorial", "items": [{"text": "1000-7"}]}),
        ],
        site_kind=SiteKind.PERSONAL,
    )
    assert [b["settings"]["style"] for b in personal[:4]] == [
        "magazine",
        "strip",
        "ledger",
        "cards",
    ]
    assert personal[3]["settings"]["columns"] == 3
    assert personal[4]["settings"]["layout"] == "editorial"
    assert personal[5]["settings"]["layout"] == "list"
    assert personal[6]["settings"]["layout"] == "editorial"

    business = validate_blocks(
        [
            block("projects", {"layout": "zxc", "items": [{"title": "libsocial-sdk"}]}),
            block("projects", {"layout": "list", "items": [{"title": "anipy.ru"}]}),
        ],
        site_kind=SiteKind.BUSINESS,
    )
    assert [b["settings"]["layout"] for b in business] == ["zxc", "list"]

    with pytest.raises(InvalidBlockError):
        validate_blocks(
            [block("shelf", {"kind": "game", "style": "cards", "columns": 5})], "personal"
        )
    with pytest.raises(InvalidBlockError):
        validate_blocks([block("posts", {"layout": "masonry"})], "personal")
    with pytest.raises(InvalidBlockError):
        validate_blocks(
            [block("projects", {"layout": "masonry", "items": [{"title": "x"}]})], "business"
        )


def test_playlist_soundtrack_player_validates_for_both_site_kinds() -> None:
    audio_file = {"id": "0195f3a0-0000-7000-8000-000000000003", "url": "/media/2026/12/ost.mp3"}
    for kind in (SiteKind.BUSINESS, SiteKind.PERSONAL):
        validated = validate_blocks(
            [
                block(
                    "playlist",
                    {
                        "layout": "vinyl",
                        "label": "OST",
                        "title": "Саундтрек ночи",
                        "items": [
                            {
                                "track": "Slave Knight Gael",
                                "artist": "Yuka Kitamura",
                                "cover": PICTURE,
                                "audio": audio_file,
                                "duration": "0:16",
                                "url": "https://music.yandex.ru/",
                            },
                            {
                                "track": "Nightcall",
                                "artist": "Kavinsky",
                                "audio_url": "https://cdn.example/nightcall.mp3",
                            },
                        ],
                    },
                )
            ],
            site_kind=kind,
        )
        assert validated[0]["settings"]["layout"] == "vinyl"
        assert media_ids(validated) == {UUID(PICTURE["id"]), UUID(audio_file["id"])}

    with pytest.raises(InvalidBlockError):
        validate_blocks(
            [
                block(
                    "playlist",
                    {"items": [{"track": "x", "audio_url": "javascript:alert(1)"}]},
                )
            ],
            site_kind=SiteKind.PERSONAL,
        )


def test_hero_editorial_dual_art_and_poster_layouts() -> None:
    mobile_pic = {"id": str(uuid4()), "url": "/media/2026/12/hero-m.webp"}
    left_pic = {"id": str(uuid4()), "url": "/media/2026/12/left.webp"}
    right_pic = {"id": str(uuid4()), "url": "/media/2026/12/right.webp"}

    validated = validate_blocks(
        [
            block(
                "hero",
                {
                    "title": "Raw city, *sharp* mind.",
                    "layout": "editorial",
                    "background": PICTURE,
                    "background_mobile": mobile_pic,
                    "bg_pos_x": 45,
                    "bg_pos_y": 30,
                    "edge_fade": True,
                    "chalk_tag": "all eyes on m♡",
                    "note_position": "bottom-left",
                    "accent_color": "#EBC1C2",
                    "scroll_label": "Cover Story",
                    "scroll_href": "#b-00000002",
                },
            ),
            block(
                "hero",
                {
                    "title": "Александр Кулебякин",
                    "layout": "dual-art",
                    "art_left": left_pic,
                    "art_right": right_pic,
                    "mirror_right": True,
                    "top_badge": "0/13/0 SF MID",
                    "side_note": "МАСТЕР СВОЕГО ПИТОНА",
                },
            ),
            block(
                "hero",
                {
                    "title": "Продуктовый *дизайнер*",
                    "layout": "poster",
                    "background": PICTURE,
                    "poster_frame": "polaroid-noir",
                    "poster_shape": "arch",
                    "poster_fastener": "tape-top",
                    "poster_aspect": "4:5",
                    "poster_caption": "2026 · Москва",
                },
            ),
        ],
        site_kind=SiteKind.BUSINESS,
    )

    assert validated[0]["settings"]["accent_color"] == "#ebc1c2"
    assert validated[0]["settings"]["scroll_href"] == "#b-00000002"
    assert validated[1]["settings"]["top_badge"] == "0/13/0 SF MID"
    assert validated[2]["settings"]["poster_frame"] == "polaroid-noir"
    assert media_ids(validated) == {
        UUID(PICTURE["id"]),
        UUID(mobile_pic["id"]),
        UUID(left_pic["id"]),
        UUID(right_pic["id"]),
    }

    with pytest.raises(InvalidBlockError):
        validate_blocks(
            [block("hero", {"title": "x", "layout": "editorial", "scroll_href": "javascript:x"})]
        )
