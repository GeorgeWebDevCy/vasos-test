import json
from pathlib import Path


ROOT = Path(r"D:\GitHub Projects\vasos-test")
HOME_PATH = ROOT / "elementor-templates" / "home-page.json"


def load_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: Path, data: dict) -> None:
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def main() -> None:
    doc = load_json(HOME_PATH)
    content = doc["content"]

    hero = content[0]
    about = content[1]
    objectives = content[2]

    hero["elements"] = [child for child in hero["elements"] if child.get("widgetType") != "image"]
    hero_content = hero["elements"][0]
    hero_content["elements"] = hero_content["elements"][:2]
    hero_content["settings"]["flex_gap"] = {"column": "0", "row": "36", "isLinked": False, "unit": "px"}
    hero_content["settings"]["css_classes"] = "hero-content"

    hero["settings"]["flex_justify_content"] = "flex-start"
    hero["settings"]["flex_align_items"] = "flex-start"
    hero["settings"]["flex_gap"] = {"column": "0", "row": "0", "isLinked": False, "unit": "px"}
    hero["settings"]["padding"] = {
        "unit": "px",
        "top": "140",
        "right": "80",
        "bottom": "140",
        "left": "80",
        "isLinked": False,
    }
    hero["settings"]["background_color"] = "#EDF3FB"
    hero["settings"]["css_classes"] = "section-hero hero"

    badge = hero_content["elements"][0]
    heading = hero_content["elements"][1]
    badge["settings"]["editor"] = '<p class="hero-badge">✦ Erasmus+ · 2025–2027</p>'
    heading["settings"]["title"] = 'Rethinking Teaching<br>in the <em>Age of AI</em>'
    heading["settings"]["title_color"] = "#F4F7FC"

    about["elements"] = []
    about["settings"]["background_color"] = "#FFFFFF"
    about["settings"]["padding"] = {
        "unit": "px",
        "top": "0",
        "right": "0",
        "bottom": "0",
        "left": "0",
        "isLinked": False,
    }
    about["settings"]["min_height"] = {"unit": "px", "size": 760, "sizes": []}
    about["settings"]["flex_justify_content"] = "flex-start"
    about["settings"]["flex_align_items"] = "stretch"
    about["settings"]["css_classes"] = "section-full"

    objectives["elements"] = []
    objectives["settings"]["background_color"] = "#1A5276"
    objectives["settings"]["padding"] = {
        "unit": "px",
        "top": "0",
        "right": "0",
        "bottom": "0",
        "left": "0",
        "isLinked": False,
    }
    objectives["settings"]["min_height"] = {"unit": "px", "size": 920, "sizes": []}
    objectives["settings"]["flex_direction"] = "column"
    objectives["settings"]["flex_justify_content"] = "center"
    objectives["settings"]["flex_align_items"] = "stretch"
    objectives["settings"]["css_classes"] = "section-full"

    doc["content"] = [hero, about, objectives]
    write_json(HOME_PATH, doc)
    print("Home page simplified to approved shell structure.")


if __name__ == "__main__":
    main()
