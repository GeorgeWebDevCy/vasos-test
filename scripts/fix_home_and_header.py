import json
from pathlib import Path


ROOT = Path(r"D:\GitHub Projects\vasos-test")


def load_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: Path, data: dict) -> None:
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def prune_images(node: dict) -> None:
    if isinstance(node, dict) and isinstance(node.get("elements"), list):
        node["elements"] = [child for child in node["elements"] if child.get("widgetType") != "image"]
        for child in node["elements"]:
            prune_images(child)


def fix_home() -> None:
    backup_path = ROOT / "output" / "elementor" / "live-backup-post-6-20260410T165056Z.json"
    home_path = ROOT / "elementor-templates" / "home-page.json"

    backup = load_json(backup_path)
    doc = backup["initial_document"]
    home = {
        "version": "0.4",
        "title": "AI4TEACHERS - Home",
        "type": "page",
        "page_settings": {"hide_title": "yes", "template": "default"},
        "content": doc["elements"],
    }

    hero_inner = home["content"][0]["elements"][0]
    if len(hero_inner.get("elements", [])) > 4:
        hero_inner["elements"] = hero_inner["elements"][:4]
    home["content"][0]["elements"] = [child for child in home["content"][0]["elements"] if child.get("id") != "e4ae2350"]

    about_inner = home["content"][1]["elements"][0]
    prune_images(about_inner)
    home["content"][1]["elements"] = [child for child in home["content"][1]["elements"] if child.get("id") != "2c5ce630"]
    about_inner.setdefault("settings", {})
    about_inner["settings"]["flex_direction"] = "column"
    about_inner["settings"]["flex_align_items"] = "flex-start"
    about_inner["settings"]["flex_justify_content"] = "flex-start"
    about_inner["settings"]["flex_gap"] = {"column": "0", "row": "20", "isLinked": False, "unit": "px"}
    about_inner["settings"]["padding"] = {
        "unit": "px",
        "top": "96",
        "right": "80",
        "bottom": "96",
        "left": "80",
        "isLinked": False,
    }

    write_json(home_path, home)


def fix_header() -> None:
    header_path = ROOT / "elementor-templates" / "theme-header.json"
    header = load_json(header_path)
    root = header["content"][0]
    if len(root["elements"]) == 2 and root["elements"][1].get("id") == "header-right":
        logo = root["elements"][0]
        right = root["elements"][1]
        nav = right["elements"][0]
        button = right["elements"][1]
    else:
        logo, nav, button = root["elements"]
        right = None

    root["elements"] = [
        logo,
        {
            "id": "header-right",
            "elType": "container",
            "isInner": True,
            "isLocked": False,
            "settings": {
                "content_width": "full",
                "flex_direction": "row",
                "flex_justify_content": "flex-end",
                "flex_align_items": "center",
                "flex_gap": {"column": "24", "row": "0", "isLinked": False, "unit": "px"},
                "_flex_grow": 1,
                "_flex_shrink": 1,
            },
            "elements": [
                {
                    **nav,
                    "settings": {
                        **nav["settings"],
                        "_flex_grow": 1,
                        "_flex_shrink": 1,
                    },
                },
                {
                    **button,
                    "settings": {
                        **button["settings"],
                        "_flex_grow": 0,
                        "_flex_shrink": 0,
                    },
                },
            ],
        },
    ]

    root.setdefault("settings", {})
    root["settings"]["flex_wrap"] = "nowrap"
    root["settings"]["flex_align_items"] = "center"
    root["settings"]["flex_justify_content"] = "space-between"
    root["settings"]["flex_gap"] = {"column": "20", "row": "0", "isLinked": False, "unit": "px"}
    root["settings"]["padding"] = {
        "unit": "px",
        "top": "0",
        "right": "48",
        "bottom": "0",
        "left": "48",
        "isLinked": False,
    }
    root["settings"]["min_height"] = {"unit": "px", "size": 72, "sizes": []}
    write_json(header_path, header)


if __name__ == "__main__":
    fix_home()
    fix_header()
    print("Restored home template and tightened header layout.")
