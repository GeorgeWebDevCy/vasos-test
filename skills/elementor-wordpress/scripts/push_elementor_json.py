import json
import re
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

import requests


def load_env(path: Path) -> dict[str, str]:
    env: dict[str, str] = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        if "=" in line:
            key, value = line.split("=", 1)
            env[key] = value
    return env


def extract_json_assignment(html: str, marker: str) -> dict:
    var_name = marker.replace("var", "", 1).replace("=", "", 1).strip()
    pattern = re.compile(rf"var\s+{re.escape(var_name)}\s*=\s*", re.S)
    match = pattern.search(html)
    if not match:
        start = html.find(marker)
    else:
        start = match.end()

    if start == -1:
        raise RuntimeError(f"Could not find marker: {marker}")

    while start < len(html) and html[start].isspace():
        start += 1

    brace_depth = 0
    end = None
    for idx, ch in enumerate(html[start:], start):
        if ch == "{":
            brace_depth += 1
        elif ch == "}":
            brace_depth -= 1
            if brace_depth == 0:
                end = idx + 1
                break
    if end is None:
        raise RuntimeError(f"Could not parse JSON for marker: {marker}")
    return json.loads(html[start:end])


def login(session: requests.Session, env: dict[str, str], site_root: str, editor_url: str) -> None:
    login_url = f"{site_root}/wp-login.php"
    session.get(login_url, timeout=60)
    payload = {
        "log": env["WP_USERNAME"],
        "pwd": env["WP_PASSWORD"],
        "rememberme": "forever",
        "wp-submit": "Log In",
        "redirect_to": editor_url,
        "testcookie": "1",
    }
    session.post(login_url, data=payload, allow_redirects=True, timeout=60)


def page_title(html: str) -> str:
    match = re.search(r"<title>(.*?)</title>", html, re.I | re.S)
    if not match:
        return ""
    return re.sub(r"\s+", " ", match.group(1)).strip()


def fetch_editor_state(session: requests.Session, editor_url: str) -> tuple[dict, dict]:
    last_error: Exception | None = None
    last_url = editor_url
    last_title = ""
    last_html = ""
    for attempt in range(3):
        response = session.get(editor_url, timeout=60)
        html = response.text
        last_url = response.url
        last_title = page_title(html)
        last_html = html
        try:
            elementor_config = extract_json_assignment(html, "var ElementorConfig = ")
            common_config = extract_json_assignment(html, "var elementorCommonConfig = ")
            return elementor_config, common_config
        except RuntimeError as exc:
            last_error = exc
            if attempt < 2:
                time.sleep(2)
    snippet = re.sub(r"\s+", " ", last_html[:400])
    raise RuntimeError(
        f"{last_error}; url={last_url}; title={last_title!r}; snippet={snippet!r}"
    ) from last_error


def build_payload(doc_id: int, nonce: str, template_path: Path) -> dict[str, str]:
    template = json.loads(template_path.read_text(encoding="utf-8"))
    settings = dict(template.get("page_settings", {}))
    settings["post_status"] = "publish"
    actions = {
        f"sync-{doc_id}": {
            "action": "save_builder",
            "data": {
                "status": "publish",
                "elements": template["content"],
                "settings": settings,
            },
        }
    }
    return {
        "action": "elementor_ajax",
        "_nonce": nonce,
        "editor_post_id": str(doc_id),
        "initial_document_id": str(doc_id),
        "actions": json.dumps(actions, ensure_ascii=False),
    }


def backup_live_state(doc_id: int, elementor_config: dict) -> Path:
    backup_dir = Path("output/elementor")
    backup_dir.mkdir(parents=True, exist_ok=True)
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    backup_path = backup_dir / f"live-backup-post-{doc_id}-{timestamp}.json"
    live_snapshot = {
        "document_id": doc_id,
        "saved_at_utc": timestamp,
        "initial_document": elementor_config["initial_document"],
    }
    backup_path.write_text(json.dumps(live_snapshot, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return backup_path


def site_root_from_editor_url(editor_url: str) -> str:
    marker = "/wp-admin/"
    if marker not in editor_url:
        raise RuntimeError("Editor URL must include /wp-admin/")
    return editor_url.split(marker, 1)[0]


def push_template(template_path: Path, editor_url: str) -> None:
    env = load_env(Path(".env"))
    site_root = site_root_from_editor_url(editor_url)
    session = requests.Session()
    login(session, env, site_root, editor_url)
    elementor_config, common_config = fetch_editor_state(session, editor_url)

    doc_id = int(elementor_config["initial_document"]["id"])
    backup_path = backup_live_state(doc_id, elementor_config)

    nonce = common_config["ajax"]["nonce"]
    ajax_url = common_config["ajax"]["url"]
    if ajax_url.startswith("/"):
        ajax_url = f"{site_root}{ajax_url}"

    payload = build_payload(doc_id, nonce, template_path)
    response = session.post(ajax_url, data=payload, timeout=120)
    response.raise_for_status()
    data = response.json()

    action_key = f"sync-{doc_id}"
    try:
        action_response = data["data"]["responses"][action_key]
    except Exception as exc:  # noqa: BLE001
        raise RuntimeError(f"Unexpected save response: {json.dumps(data)[:2000]}") from exc

    if not action_response.get("success"):
        raise RuntimeError(f"Elementor save failed: {json.dumps(action_response)[:2000]}")

    print(f"Saved post {doc_id} from {template_path}")
    print(f"Backup: {backup_path}")


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit(
            "Usage: python skills/elementor-wordpress/scripts/push_elementor_json.py <template-json-path> <elementor-editor-url>"
        )
    template_path = Path(sys.argv[1])
    editor_url = sys.argv[2]
    push_template(template_path, editor_url)


if __name__ == "__main__":
    main()
