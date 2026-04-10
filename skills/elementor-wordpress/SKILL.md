---
name: elementor-wordpress
description: Use when building, planning, or implementing WordPress pages with Elementor and Elementor Pro. Covers Hello Elementor theme setup, site intake, industry-specific design direction, Playwright-driven approval flow, importable JSON generation, DOM structure, layout rules, responsive design, navigation, and the fluid spacing system.
---

# Elementor WordPress Builder

## How to Install & Use This Skill

### Claude Code (CLI)

1. Copy the `elementor-wordpress/` folder into `~/.claude/skills/`:
   ```bash
   cp -r elementor-wordpress ~/.claude/skills/
   ```
2. In any Claude Code session, activate it with:
   ```
   /skill elementor-wordpress
   ```
   Or just tell Claude: *"Use the elementor-wordpress skill"* and it will load automatically when relevant.

### Codex (OpenAI)

1. Copy the `elementor-wordpress/` folder into `~/.agents/skills/`:
   ```bash
   cp -r elementor-wordpress ~/.agents/skills/
   ```
2. Activate with the `skill` tool or say: *"Use the elementor-wordpress skill"*

### Claude.ai / API (no CLI)

Paste the full contents of `SKILL.md` at the start of your conversation as a system-level instruction, or include it in your system prompt.

---

## Automation Helpers

If a helper script is needed for this workflow, keep it in `scripts/` next to this `SKILL.md` so it stays part of the skill instead of turning into a forgotten repo-local one-off.

Run these from the **repo root**, not from inside the skill folder.

### Included helpers

- `skills/elementor-wordpress/scripts/push_elementor_json.py`
  - Purpose: push a local Elementor JSON file directly into a live Elementor document through Elementor's authenticated `save_builder` AJAX flow
  - Use when: the JSON is ready, browser import steps are flaky or slow, or you need to update the actual live site reliably
  - Safety: automatically backs up the current live Elementor document to `output/elementor/` before saving
  - Example:
    ```bash
    python skills/elementor-wordpress/scripts/push_elementor_json.py elementor-templates/home-page.json "https://example.com/wp-admin/post.php?post=123&action=elementor"
    ```

- `skills/elementor-wordpress/scripts/sync_approved_homepage.js`
  - Purpose: project-specific patch helper for the current AI4TEACHERS homepage/footer JSON
  - Use when: the approved mockup is already known and the local JSON needs repeated structured corrections before pushing live
  - Example:
    ```bash
    node skills/elementor-wordpress/scripts/sync_approved_homepage.js
    ```

### Rule for future builds

If repeated JSON corrections are needed for a specific project or page:

1. create a dedicated helper script in `skills/elementor-wordpress/scripts/`
2. name it clearly for the page or purpose
3. make it patch the local JSON deterministically
4. push the result with `push_elementor_json.py`
5. rerun Step 8 verification after every live push

Do not leave critical live-sync logic only in chat memory.

---

## The Build Flow (follow in order, no skipping)

```
Step 0: WordPress Baseline → install + activate Hello Elementor and Fluent Snippets first
Step 1: Site Intake        → ask questions, read content file
Step 2: Design Direction   → propose 3 industry-specific styles, user picks one
Step 3: Page Planning      → agree on pages + section structure per page
Step 4: Asset Finding      → source and approve images/icons from Freepik + Flaticon
Step 5: Section-by-section preview → render HTML mockup → Playwright → approve or redo
Step 6: JSON Generation    → build importable Elementor JSON for each approved page
Step 7: Header + Footer    → build sitewide Theme Builder templates last
Step 8: Final Verification → compare the live result to the approved plan and selected direction before handoff
```

---

## Step 0 — WordPress Baseline (REQUIRED)

Before building any page, template, or import JSON:

1. Install the **Hello Elementor** theme if it is not already installed.
2. Activate **Hello Elementor** before editing pages or importing templates.
3. Keep the site on **Hello Elementor** while using Elementor Theme Builder for the header and footer.
4. For normal site pages, use the WordPress **Default** page template, not **Elementor Canvas**.
5. Install and activate **Fluent Snippets** if it is not already installed.
6. Create a Fluent Snippets CSS snippet named **Fuild Containers for Elementor with Clamp**, paste the Fluid Spacing System CSS from this skill into it, then **publish and activate** the snippet before previewing or importing templates.
7. If the site's Primary/Header menu location is empty, create a WordPress menu named **Main Menu** and assign it before building the header template.

Do **not** leave the site on a default block theme such as Twenty Twenty-Five when doing Elementor-driven page builds. Those themes inject their own header/footer and site chrome, which conflicts with Elementor Theme Builder output and makes previews/import verification misleading.

If Elementor Pro is part of the requested build, verify both **Elementor** and **Elementor Pro** are active before continuing.

Use **Elementor Canvas** only when the user explicitly wants a standalone chrome-free page with no theme header/footer.

---

## Step 1 — Site Intake (REQUIRED)

Ask all of the following in a **single message** before doing anything else. Do not assume. Wait for all answers.

1. **What is this website for?** (business type, purpose, target audience)
2. **What pages does the site need?** (e.g. Home, About, Services, Contact)
3. **Where is the content?** (file in repo, Google Doc, Notion, or provide inline)
   - If a file: ask for the filename so you can read it
4. **Brand assets?** (logo, colors, fonts — or "none yet")
   - If a logo file exists in the repo, read it and extract the dominant colors to inform the design palette
5. **Design reference?** (URL, screenshot, Figma, or "none — suggest styles")
6. **Must-have functionality?** (forms, blog, WooCommerce, booking, etc.)
7. **What language(s) will the site be in?** (e.g. English, Greek, Arabic, multilingual)
   - This determines Google Font selection — fonts must support all required character sets
   - Latin-only fonts (e.g. many display fonts) break on Greek, Cyrillic, Arabic etc.
   - For Greek: use fonts with `&subset=greek` or confirm Google Fonts Greek support (e.g. Inter, Roboto, Open Sans, Manrope, Noto Sans)
   - For Arabic/RTL: use RTL-compatible fonts (e.g. Noto Sans Arabic, Cairo, Tajawal) and set `dir="rtl"` on the body
   - For multilingual: use a universal font (e.g. Noto Sans family) or confirm each language's subset is available

After receiving answers, read the content file if one was given before moving to Step 2.

---

## Step 2 — Design Direction

Based on the industry and purpose from Step 1, **always propose exactly 3 distinct modern design styles**. Tailor them to the specific industry — never use generic descriptions.

For each style provide:
- **Name** (a short evocative label, e.g. "Editorial Dark", "Warm Minimal", "Bold Grid")
- **Mood** (2–3 adjectives)
- **Color palette** (3–4 hex values with roles: background, primary, accent, text)
- **Typography direction** (heading font style + body font style)
- **Layout character** (how sections feel — e.g. "full-bleed imagery with centered text overlays")
- **Best for** (why this suits their specific industry/audience)

After describing the 3 options in text, **always build and serve them locally** so the user can see them before choosing:

1. Write each design as a full-page HTML file to `d:/tmp/designs/option-1.html`, `option-2.html`, `option-3.html`
   - Each file is a realistic one-page mockup: hero section + one content section + a footer strip — enough to feel the style
   - Use real content from the intake (project name, tagline, a snippet of body copy)
   - Load Google Fonts via CDN with correct `&subset=` parameters for the project's languages
2. Start a local HTTP server on port 7700:
   ```bash
   python3 -m http.server 7700 --directory d:/tmp/designs
   ```
   Run it in the background.
3. Open Playwright, navigate to `http://localhost:7700/option-1.html`, take a full-page screenshot, repeat for all 3.
4. Tell the user:
   > "You can view the designs at:
   > - http://localhost:7700/option-1.html
   > - http://localhost:7700/option-2.html
   > - http://localhost:7700/option-3.html"
5. Show the screenshots inline so they can also see them in the chat.
6. Ask: *"Which direction do you want to go with, or should I adjust any of them?"*

Do not proceed to Step 3 until a direction is chosen.

Once a direction is chosen, immediately document the full Global Colors and Global Fonts config for that design (names + hex values + font names + weights) — this becomes the first thing set up in Elementor before any page is built.

### Industry Style Cues (reference, not exhaustive)

| Industry | Modern directions to consider |
|----------|-------------------------------|
| Education / EdTech | Clean academic, bold playful, dark premium |
| SaaS / Tech | Dark mode gradient, clean white utility, bold typographic |
| Health / Wellness | Soft organic, clinical minimal, earthy warm |
| Restaurant / Food | Moody editorial, bright fresh, rustic artisan |
| Architecture / Interior | Monochrome editorial, warm material, stark geometric |
| Fashion / Beauty | High-contrast editorial, pastel luxury, street bold |
| Legal / Finance | Corporate trust (navy/white), modern minimal, dark authority |
| Creative Agency | Experimental layout, bold expressive, portfolio dark |
| Real Estate | Luxury dark, airy minimal, warm lifestyle |
| NGO / Education nonprofit | Approachable warm, bold advocacy, clean informational |

---

## Step 3 — Page Planning

For each page agreed in Step 1, list the sections in order:

```
Home
  1. Hero
  2. Social proof / logos
  3. Services overview
  4. About teaser
  5. Testimonials
  6. CTA banner
  7. Footer (sitewide)
```

Present this as a plan and ask for approval or adjustments before building anything.

For navigation planning:

- If this is a **one-page** site, define the section IDs that will be used as `Main Menu` custom links (for example `#about`, `#services`, `#contact`).
- If this is a **multipage** site, define which real WordPress pages belong in `Main Menu`.
- For a **one-page** site, the `Main Menu` order must follow the page from top to bottom.
- For a **multipage** site, the `Main Menu` order must follow the agreed page priority and user journey.

---

## Step 4 — Asset Finding & Approval

Before building section previews, identify what visual assets each page or section actually needs.

If the user already approved a full-page mockup, local preview, or HTML file (for example `http://localhost:7700/full-site.html`), treat that approved mockup as the **source of truth** for:

- image style
- exact image choices or URLs already embedded in the mockup
- icon treatment (for example emoji chips, number cards, flags, or a formal icon pack)
- overall visual tone

Do **not** reinterpret the visual direction with a different asset style unless the user explicitly asks for a new direction.

### Required workflow

1. For each page/section in the approved plan, decide whether it needs:
   - a hero image
   - a supporting section image
   - a logo or brand mark
   - a consistent icon set or pack
2. Search for candidates from the approved sources:
   - first check whether the approved mockup already contains the chosen image URLs or a clear visual treatment to follow
   - **Freepik** for project-relevant real photos first
   - only use illustrations or vectors if the user explicitly asks for that style
   - **Flaticon** for icons or icon packs
   - if the approved mockup does **not** use a formal icon pack, do not force one into the build
3. Present the user with the best options before moving on:
   - include the direct asset URL
   - include the asset title
   - note whether it is **Free** or **Premium**
   - give a one-line reason it fits the approved design direction
   - explain why it is relevant to the actual project, audience, or outcomes
4. Get approval on the selected asset(s), then download them into the repo and note the chosen URL/filename alongside the page or section plan.
5. Upload the approved images to the WordPress Media Library and place them in the relevant Elementor widgets/templates before handoff. Do not leave placeholder images in place.
6. If a section does **not** need an image or icon, say that explicitly so the build stays intentional.

Do not move to section previews until the required assets for that page are selected or intentionally omitted.

---

## Step 5 — Section Preview & Approval Loop

Build and approve **one section at a time** across all pages before generating any JSON.

### For each section:

1. **Build an HTML mockup** of the section using inline CSS that reflects the chosen design direction (colors, fonts, spacing, layout). Use the approved asset choices from Step 4 and placeholder text from the content file if needed.
   - If the project calls for real photography, do **not** swap in illustrations, mascot art, or generic abstract tech graphics.

2. **Serve and preview via Playwright:**
   - Write the section HTML to `d:/tmp/designs/[page-slug]-[section-name].html`
   - If the local server from Step 2 is not running, start it: `python3 -m http.server 7700 --directory d:/tmp/designs` (background)
   - Navigate Playwright to `http://localhost:7700/[filename].html`
   - Take a full-page screenshot and show it in chat
   - Also tell the user the URL so they can open it in their own browser

3. **Ask for approval:**
   > "Here's the **[Section Name]** for **[Page]** — view it at http://localhost:7700/[filename].html. Approve or should I try a different approach?"

4. If approved → mark section as ✅ and move to next section.
   If rejected → ask what to change specifically, redesign, re-render, repeat.

5. After all sections for a page are approved → move to JSON generation for that page.

### Mockup HTML template pattern

```html
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link href="https://fonts.googleapis.com/css2?family=[CHOSEN_FONT]&display=swap" rel="stylesheet">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  :root {
    --bg: [background hex];
    --primary: [primary hex];
    --accent: [accent hex];
    --text: [text hex];
    --font-head: '[heading font]', sans-serif;
    --font-body: '[body font]', sans-serif;
  }
  body { background: var(--bg); color: var(--text); font-family: var(--font-body); }
  /* section styles here */
</style>
</head>
<body>
  <!-- section HTML here -->
</body>
</html>
```

---

## Step 8 — Final Verification (REQUIRED)

Before handing off the site, verify that the **live WordPress result** still matches what was approved in:

- **Step 2** → the selected design direction
- **Step 3** → the approved page/section plan
- **Step 4** → the approved images/icons
- **Step 5** → the approved section previews

Use **Playwright plus DOM/source checks**. Do not rely on Elementor editor previews alone.

### Required verification workflow

1. If an approved full-page mockup or local HTML exists, open the **approved mockup** and the **public live frontend** in Playwright at the same desktop and mobile widths.
2. Capture screenshots of both the approved mockup and the live page(s).
3. Create a **side-by-side visual comparison** image or note so the approved design and the live result can be checked directly.
4. Treat the approved mockup as the structural source of truth for hero height, header composition, section count/order, whitespace rhythm, and footer density.
5. Check that the **section order** on the live page matches the approved plan.
6. Check that the **header, footer, and menu** are rendering on the live frontend, not just inside Elementor.
7. Check that the **menu items and menu order** match the agreed navigation structure.
8. For **one-page** sites:
   - verify every `Main Menu` custom link points to a real section ID on the page
   - verify the anchor order matches the top-to-bottom section flow
9. For **multipage** sites:
   - verify every `Main Menu` page link resolves correctly
   - verify the menu order matches the approved page order
10. Check that the live page still reflects the **selected visual direction**:
   - same overall layout character
   - same core color palette
   - same typography direction
   - same density/spacing rhythm
11. Confirm the **approved images and icons** are the ones actually live:
   - selected images are present on the public frontend, not Elementor placeholders
   - the images are directly relevant to the project and its content, not generic stock filler
   - if the user asked for real images, no illustration-style assets remain
   - if an approved mockup exists, the live image choices and icon treatment match that approved mockup
   - selected logos/icons are present in header/footer and key sections
   - the icons match the actual concepts they represent
   - no generic fallback icons were left in place where a specific icon set was chosen
   - all visible images have appropriate ALT text
12. Use DOM/source checks as needed to confirm:
   - expected headings exist
   - expected section IDs exist
   - Fluent Snippets CSS is present
   - Hello Elementor header/footer output is present
   - any live JSON push helper scripts produced the expected frontend result
13. If the live result does **not** match the approved plan/direction, fix it on the **live site** before handoff.
14. After fixing, rerun the screenshots and visual comparison until the live site matches the approved result closely enough to hand off.
15. Do not accept "roughly similar" when an approved mockup exists; keep iterating until the live page matches the approved structure, spacing, and density closely enough that the comparison reads as the same design.

Do not call the build complete until this verification pass is done.

Important: if a mismatch is found, do **not** stop after updating local JSON, local HTML, or the skill text. Apply the correction in WordPress / Elementor / Theme Builder / menus / snippets as needed so the **actual live site** reflects the approved build.

---

## Step 6 — Elementor JSON Generation

Once all sections for a page are approved, generate the Elementor importable JSON.
Save to `elementor-templates/[slug].json` in the repo. Generate via a Python script.

### Top-level structure

```json
{
  "version": "0.4",
  "title": "AI4TEACHERS – Home",
  "type": "page",
  "page_settings": { "hide_title": "yes" },
  "content": [ /* array of container objects */ ]
}
```

**`type` values:** `"page"`, `"header"`, `"footer"`, `"section"`, `"popup"`

For normal site pages, leave the page on the WordPress **Default** template so the Hello Elementor theme and Elementor Theme Builder header/footer can render correctly. Do **not** switch pages to **Elementor Canvas** unless the user explicitly asks for a headerless/footerless standalone page.

If the local JSON is correct and the live Elementor page/template needs to be updated directly, use the skill helper:

```bash
python skills/elementor-wordpress/scripts/push_elementor_json.py elementor-templates/[slug].json "https://example.com/wp-admin/post.php?post=123&action=elementor"
```

Prefer this over brittle manual editor clicking when:

- the target Elementor document is already known
- the JSON has already been reviewed
- the live site needs to match the local JSON exactly

If the same page needs repeated structured corrections before each push, create or update a page-specific helper script in `skills/elementor-wordpress/scripts/` first.

---

### Container element — VERIFIED SETTING KEYS

Every element has `"id"` (unique 8-char hex), `"elType"`, `"isInner"`, `"isLocked"`, `"settings"`, `"elements"`.

**Flex container (default):**
```json
{
  "id": "a1b2c3d4", "elType": "container", "isInner": false, "isLocked": false,
  "settings": {
    "content_width": "full",
    "css_classes": "section-xl",
    "flex_direction": "row",
    "flex_justify_content": "space-between",
    "flex_align_items": "center",
    "flex_gap": { "column": "32", "row": "0", "isLinked": false, "unit": "px" },
    "flex_wrap": "wrap",
    "background_background": "classic",
    "background_color": "#1A5276",
    "padding": { "unit": "px", "top": "80", "right": "80", "bottom": "80", "left": "80", "isLinked": true }
  },
  "elements": []
}
```

**Grid container (2-column layout):**
```json
{
  "id": "a1b2c3d4", "elType": "container", "isInner": false, "isLocked": false,
  "settings": {
    "content_width": "full",
    "container_type": "grid",
    "css_classes": "section-xl",
    "grid_columns_grid": { "unit": "fr", "size": 2, "sizes": [] },
    "grid_gaps": { "column": "64", "row": "32", "isLinked": false, "unit": "px" },
    "grid_auto_flow": "row",
    "background_background": "classic",
    "background_color": "#FFFFFF"
  },
  "elements": []
}
```

**Widget in a grid container** — use `grid_column` and `grid_row` (no underscore prefix):
```json
{
  "id": "e5f6g7h8", "elType": "widget", "isInner": false, "isLocked": false,
  "widgetType": "heading",
  "settings": {
    "title": "Hello World",
    "header_size": "h2",
    "grid_column": "1",
    "grid_row": "1 / span 2"
  },
  "elements": []
}
```

**Inner (nested) container** — set `"isInner": true`. Use sparingly; only needed when multiple widgets must be grouped inside a grid cell (e.g. footer columns):
```json
{ "id": "...", "elType": "container", "isInner": true, "isLocked": false, "settings": { "flex_direction": "column", "flex_gap": { "column": "0", "row": "16", "isLinked": false, "unit": "px" } }, "elements": [] }
```

---

### Critical settings rules (sourced from PHP source + live Elementor editor inspection)

**⚠️ Default flex direction is COLUMN, not row!**
The `.e-con.e-flex` CSS sets `--flex-direction: column` as the default. You MUST explicitly set `"flex_direction": "row"` on any horizontally-arranged container. Omitting it causes items to stack vertically.

**⚠️ `_flex_grow`/`_flex_shrink` require `_flex_size: "custom"` to have any effect.**
Elementor skips CSS generation for controls that don't meet their `condition`. The `_flex_grow` and `_flex_shrink` controls have `condition: { size: "custom" }`. Use `_flex_size: "grow"` as a simpler alternative — it sets `--flex-grow: 1; --flex-shrink: 0` directly without conditions.

**Flex child sizing — use `_flex_size` on child elements:**
| Intent | Setting |
|--------|---------|
| Child grows to fill space | `"_flex_size": "grow"` |
| Child doesn't grow or shrink | `"_flex_size": "none"` |
| Custom grow/shrink values | `"_flex_size": "custom", "_flex_grow": 1, "_flex_shrink": 1` |
| Default (browser decides) | Omit `_flex_size` |

| Wrong (will be ignored) | Correct |
|------------------------|---------|
| `"custom_css_classes"` | `"css_classes"` |
| `"grid_template_columns_custom": "1fr 1fr"` | `"grid_columns_grid": { "unit": "fr", "size": 2, "sizes": [] }` |
| `"grid_columns_responsive"` | Remove — not a valid key |
| `"column_gap": {...}` | `"flex_gap"` (flex) or `"grid_gaps"` (grid) |
| `"align_items"` (bare) | `"flex_align_items"` |
| `"justify_content"` (bare) | `"flex_justify_content"` |
| `"gap"` (bare) | `"flex_gap"` or `"grid_gaps"` |
| `"_grid_column"`, `"_grid_row"` | `"grid_column"`, `"grid_row"` |
| `"background_color": "#hex"` alone | Always add `"background_background": "classic"` too |
| Omitting `"flex_direction"` on row container | `"flex_direction": "row"` — default is column! |
| `"_flex_grow": 1` without `_flex_size` | `"_flex_size": "grow"` or `"_flex_size": "custom", "_flex_grow": 1` |

---

### Widget settings reference

**Heading:**
```json
{ "title": "Text", "header_size": "h2", "title_color": "#1A5276",
  "typography_typography": "custom", "typography_font_family": "Manrope",
  "typography_font_weight": "800", "typography_font_size": { "unit": "px", "size": 40, "sizes": [] } }
```

**Text Editor:** `{ "editor": "<p>Body copy</p>" }`

**Button:**
```json
{ "text": "Label", "link": { "url": "#", "is_external": false },
  "background_color": "#F4A623", "button_text_color": "#fff",
  "border_radius": { "unit": "px", "top": 8, "right": 8, "bottom": 8, "left": 8, "isLinked": true },
  "text_padding": { "unit": "px", "top": 10, "right": 24, "bottom": 10, "left": 24, "isLinked": false } }
```

**Image:** `{ "image": { "url": "REPLACE", "id": "" }, "image_size": "full", "_flex_size": "grow" }` — add `_flex_size` to control how the image fills its flex parent

**Nav Menu (Pro):** `{ "layout": "horizontal", "text_color": "#5A6070", "text_color_hover": "#1A5276" }`

**Icon List (Pro):**
```json
{ "icon_list": [ { "_id": "uid8hex", "text": "Label", "link": { "url": "#" } } ],
  "space_between": { "unit": "px", "size": 10 }, "text_color": "#5A6070" }
```

---

## Step 7 — Sitewide Header & Footer (ALWAYS LAST)

Build the Header and Footer as **Theme Builder templates**, not as part of any page.

This step assumes the active WordPress theme is **Hello Elementor**. If it is not active, stop and switch to it before importing or assigning Theme Builder templates.

### Header template

- Template type: `header` in Elementor Theme Builder
- Contains: Logo (Image widget) + Nav Menu widget (Pro)
- Container class: `section-header`
- Nav Menu layout: `horizontal` on desktop, `dropdown` on mobile breakpoint
- Set display condition: **Entire Site**
- Make it sticky if the design calls for it (Elementor Pro → Motion Effects → Sticky: Top)
- JSON save path: `elementor-templates/theme-header.json`

### Footer template

- Template type: `footer` in Elementor Theme Builder
- Typical content: logo, nav links (separate menu), social icons, copyright text
- Container class: `section-s` or `section-xs`
- Set display condition: **Entire Site**
- JSON save path: `elementor-templates/theme-footer.json`

### Theme Builder JSON structure

```json
{
  "version": "0.4",
  "title": "Site Header",
  "type": "header",
  "page_settings": {},
  "content": [
    {
      "id": "a1b2c3d4", "elType": "container", "isInner": false, "isLocked": false,
      "settings": {
        "content_width": "full",
        "css_classes": "section-header",
        "flex_justify_content": "space-between",
        "flex_align_items": "center",
        "background_background": "classic",
        "background_color": "#FFFFFF"
      },
      "elements": [
        { "id": "e1f2g3h4", "elType": "widget", "isInner": false, "isLocked": false,
          "widgetType": "image", "settings": { "image": { "url": "", "id": "" } }, "elements": [] },
        { "id": "i5j6k7l8", "elType": "widget", "isInner": false, "isLocked": false,
          "widgetType": "nav-menu", "settings": { "layout": "horizontal" }, "elements": [] }
      ]
    }
  ]
}
```

**Import path:** Elementor → Templates → Theme Builder → Header (or Footer) → Add New → Import → set display condition to "Entire Site"

---

## Hover Effects & Animations

Apply these thoughtfully — every interactive element should feel alive, but never distracting.

### Elementor Native (use these first, no custom CSS needed)

**Entrance Animations** (widget → Advanced → Motion Effects → Entrance Animation):
- Headings: `Fade In Up` — delay stagger each heading by 100–200ms
- Cards/grid items: `Fade In Up` with 100ms delay increments per card
- Images: `Fade In` or `Zoom In` (subtle, 0.8s duration)
- Stat numbers: `Count Up` via the Counter widget's built-in animation
- Sections: avoid animating the whole container — animate the children instead

**Scroll Effects** (Elementor Pro → Motion Effects → Scrolling Effects):
- Hero background image: subtle `Vertical Scroll` at 0.3 speed for parallax
- Decorative elements: `Rotate` or `Scale` at low intensity (0.1–0.3)
- Never apply scroll effects to text — it hurts readability

**Sticky Header** (Elementor Pro → Motion Effects → Sticky: Top):
- Always enable on the Header template
- Add a CSS transition so background appears smoothly on scroll:
  ```css
  .elementor-sticky--active { background: rgba(255,255,255,0.97) !important; backdrop-filter: blur(8px); transition: background 0.3s ease; }
  ```

### Hover Effects per Widget Type

**Buttons:**
```css
/* Add to button Advanced → Custom CSS or globally */
.elementor-button { transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease; }
.elementor-button:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.15); }
```

**Cards (Image Box, Icon Box, result cards):**
```css
.elementor-widget-image-box, .elementor-widget-icon-box {
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}
.elementor-widget-image-box:hover, .elementor-widget-icon-box:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px rgba(0,0,0,0.1);
}
```
Or use Elementor's built-in: widget → Style → Border → Box Shadow → add a Normal + Hover state with the hover shadow set.

**Images:**
- Use Elementor's Image → Style → Hover Animation: `Grow` or `Shrink` (subtle)
- Or CSS: `transition: transform 0.4s ease;` + `hover { transform: scale(1.03); }` with `overflow: hidden` on the parent

**Nav links:**
- Use Elementor Nav Menu → Style → Pointer: `Underline` or `Background` with transition
- Custom: `border-bottom: 2px solid transparent; transition: border-color 0.2s;` + `hover { border-color: var(--accent); }`

**Icon Box / Feature cards — accent color shift on hover:**
```css
.elementor-icon-box-wrapper { transition: background 0.2s ease; border-radius: 12px; }
.elementor-widget-icon-box:hover .elementor-icon-box-wrapper { background: rgba(46,134,193,0.06); }
.elementor-widget-icon-box:hover .elementor-icon i { color: var(--highlight) !important; }
```

### HTML Mockup Animations

When building section mockups in Step 5, always include CSS animations so the user can feel the motion before approving:

```css
/* Entrance — apply to cards, headings */
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
}
.animate { animation: fadeInUp 0.6s ease forwards; }
.delay-1 { animation-delay: 0.1s; }
.delay-2 { animation-delay: 0.2s; }
.delay-3 { animation-delay: 0.3s; }

/* Hover lift — apply to cards */
.card { transition: transform 0.25s ease, box-shadow 0.25s ease; }
.card:hover { transform: translateY(-5px); box-shadow: 0 16px 40px rgba(0,0,0,0.12); }

/* Button pulse */
.btn-primary { transition: transform 0.2s ease, box-shadow 0.2s ease; }
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(244,166,35,0.4); }
```

### Rules

- Every clickable element must have a visible hover state (color, shadow, or lift)
- Entrance animations: use `opacity + translateY`, never `scale` on entrance (causes layout shift)
- Duration: hovers 0.2–0.3s, entrances 0.5–0.8s, scroll effects very subtle
- Respect `prefers-reduced-motion`:
  ```css
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }
  ```
- Never animate more than 3 things simultaneously on screen

---

## Global Colors & Fonts (ALWAYS set before building any page)

**Never set colors or fonts per-widget.** Always define them globally in Elementor first so the client can change the entire site from one place.

### How to set Global Colors
Elementor → Site Settings → Global Colors → add each palette color with a name:
- `Color Primary` → e.g. `#1A5276`
- `Color Accent` → e.g. `#2E86C1`
- `Color Highlight` → e.g. `#F4A623`
- `Color Text` → e.g. `#1C1C2E`
- `Color Muted` → e.g. `#5A6070`
- `Color Background` → e.g. `#F8FAFF`
- `Color Surface` → e.g. `#FFFFFF`

Then on every widget, use the **Global Color picker** (the globe icon) instead of typing hex values. If the palette changes, one edit updates the entire site.

### How to set Global Fonts
Elementor → Site Settings → Global Fonts → configure:
- `Primary` → Heading font (e.g. Manrope Bold/ExtraBold)
- `Secondary` → Body font (e.g. Inter Regular/Medium)
- `Text` → small labels/captions
- `Accent` → CTA buttons or callouts

Set the font, weight, size, line-height, and letter-spacing here. Then assign `Primary`, `Secondary` etc. on each widget's typography field instead of custom values.

### In the Elementor JSON
When generating JSON, reference globals by their slug rather than hardcoding values:
```json
"color": { "id": "color-primary" }
"typography": { "id": "primary" }
```
If the global IDs aren't known yet, add a comment in the JSON file noting which widget colors/fonts need to be linked to globals after import.

---

## Assets — Images & Icons

This reference supports **Step 4**.

**Images:** Source from [freepik.com](https://www.freepik.com)
- If an approved mockup already contains specific image URLs or clearly chosen real photos, reuse those exact images or source the closest acceptable equivalent. Do not swap in a different visual style.
- Default to **real photos** that are directly relevant to the project, audience, activities, or outcomes
- Do **not** use illustration styles such as Storyset / Rafiki / Amico / Bro / Cuate / Pana unless the user explicitly asks for illustrations
- Avoid generic abstract AI backgrounds, random business stock, or decorative tech imagery when a real project-relevant image is available
- Prefer license-free (Free plan) or note if Premium is required
- Download at highest resolution available, save to `assets/images/` in the repo
- In HTML mockups use the downloaded file path or the approved asset URL
- Upload the approved images to the WordPress Media Library and place them in the actual Elementor widgets/templates
- Do not leave `"image": { "url": "", "id": "" }` placeholders on the actual site; replace them with the uploaded WordPress media asset before handoff

**Icons:** Source from [flaticon.com](https://www.flaticon.com)
- If the approved mockup uses emoji chips, flags, numbers, or simple accent markers instead of a formal icon pack, preserve that treatment. Do not force Flaticon icons into the design.
- Use SVG format where possible for crisp rendering at all sizes
- Stick to one icon style/pack per site for visual consistency
- Choose icons that clearly match the real project concepts on the page (for example learning, teachers, MOOC, handbook, partners, contact)
- Avoid decorative or gimmicky AI icons that do not help the content
- Save to `assets/icons/` in the repo
- In HTML mockups embed as inline `<img>` or inline SVG
- In Elementor use the Icon widget or Icon Box widget with the uploaded SVG or selected icon, and make sure the live site reflects the approved choice

**Workflow for each section:**
1. Identify what image/icon the section needs
2. Search Freepik / Flaticon and shortlist 2-3 appropriate options
3. If an approved mockup already exists, compare every option against that approved visual direction before showing it to the user
4. Favor real project-relevant photos over illustrations unless the user explicitly asked for illustrated assets
5. Record the URL, title, free/premium status, and why the asset is relevant to the project
6. Get user approval on the chosen option
7. Download the approved asset to the repo
8. Upload it to WordPress and place it in the relevant Elementor widget/template
9. Use the approved live asset in the HTML mockup and the final build

---

## Core Architecture Reference

Elementor Pro 3.x uses **Containers** (flexbox or grid) as the only layout primitive. Sections and Columns are legacy — always use Containers.

```
Page
└── Container  (outermost, full-width, CSS class for spacing)
    ├── Widget
    ├── Widget
    └── Widget   ← widgets live directly in the container, never in a nested container
```

**DO NOT nest containers inside containers.**
- Nesting doubles wrapper depth and breaks fluid spacing
- Every layout need can be solved with flex/grid settings on the parent + gap controls
- Only exception: Loop Builder item templates have their own inner container

## Container Settings Quick Reference

| Need | JSON settings |
|------|--------------|
| Flex row, space-between | `flex_justify_content: "space-between"`, `flex_align_items: "center"` |
| Flex column, stacked | `flex_direction: "column"`, `flex_gap: {column:"0",row:"16",...}` |
| 2-col grid | `container_type:"grid"`, `grid_columns_grid:{unit:"fr",size:2,sizes:[]}` |
| 3-col grid | `container_type:"grid"`, `grid_columns_grid:{unit:"fr",size:3,sizes:[]}` |
| Grid gap | `grid_gaps: {column:"32",row:"32",isLinked:false,unit:"px"}` |
| Flex gap | `flex_gap: {column:"32",row:"0",isLinked:false,unit:"px"}` |
| CSS spacing classes | `css_classes: "section-xl"` (NOT `custom_css_classes`) |
| Solid background | `background_background:"classic"`, `background_color:"#hex"` |
| Widget in grid cell | `grid_column:"1"`, `grid_row:"1"` on the widget settings |
| Widget spanning cells | `grid_column:"1 / span 2"`, `grid_row:"1 / span 3"` |
| Inner grouping | `isInner: true` container — only when multiple widgets must be grouped in one grid cell |

---

## Fluid Spacing System

Apply spacing with CSS classes on each container's **Advanced → CSS Classes** field. Never set padding directly.

| Class | Top/Bottom padding | Use for |
|-------|--------------------|---------|
| `section-xxl` | ~150–160px fluid | Hero sections |
| `section-xl` | ~110–120px fluid | Major sections |
| `section-l` | ~90–100px fluid | Standard sections |
| `section-m` | 80px | Medium sections |
| `section-s` | 60px | Small sections |
| `section-xs` | 40px | Tight sections |
| `section-xxs` | 24px | Micro gaps |
| `section-header` | 20px | Header container |
| `section-hero` | min-height: 100vh | Hero containers |
| `section-narrow` | — | Max-width 1000px inner |
| `section-narrow-xs` | — | Max-width 720px inner |
| `section-full` | — | No side padding, 100% wide |
| `section-offset` | adds header offset | First section under sticky header |

**Create this in Fluent Snippets as a CSS snippet named `Fuild Containers for Elementor with Clamp`, then publish and activate it:**

```css
:root {
    --fluid-side-padding-min: 1.25rem;
    --fluid-side-padding-max: 5rem;
    --section-xxl-padding-min: 9.375rem;
    --section-xxl-padding-max: 10rem;
    --section-xl-padding-min: 6.875rem;
    --section-xl-padding-max: 7.5rem;
    --section-l-padding-min: 5.625rem;
    --section-l-padding-max: 6.25rem;
    --section-m-padding-min: 5rem;
    --section-m-padding-max: 5rem;
    --section-s-padding-min: 3.75rem;
    --section-s-padding-max: 3.75rem;
    --section-xs-padding-min: 2.5rem;
    --section-xs-padding-max: 2.5rem;
    --section-xxs-padding-min: 1.5rem;
    --section-xxs-padding-max: 1.5rem;
    --section-header-padding-min: 1.25rem;
    --section-header-padding-max: 1.25rem;
    --section-hero-height: 100vh;
    --section-offset-header: 80px;
    --section-narrow: 62.5rem;
    --section-narrow-xs: 45rem;
}
.section-xxl {
    padding-top: clamp(var(--section-xxl-padding-min), 1.087vw + 9.13rem, var(--section-xxl-padding-max));
    padding-bottom: clamp(var(--section-xxl-padding-min), 1.087vw + 9.13rem, var(--section-xxl-padding-max));
    padding-left: clamp(var(--fluid-side-padding-min), 6.522vw + -0.217rem, var(--fluid-side-padding-max))!important;
    padding-right: clamp(var(--fluid-side-padding-min), 6.522vw + -0.217rem, var(--fluid-side-padding-max))!important;
}
.section-xl {
    padding-top: clamp(var(--section-xl-padding-min), 1.087vw + 6.63rem, var(--section-xl-padding-max));
    padding-bottom: clamp(var(--section-xl-padding-min), 1.087vw + 6.63rem, var(--section-xl-padding-max));
    padding-left: clamp(var(--fluid-side-padding-min), 6.522vw + -0.217rem, var(--fluid-side-padding-max))!important;
    padding-right: clamp(var(--fluid-side-padding-min), 6.522vw + -0.217rem, var(--fluid-side-padding-max))!important;
}
.section-l {
    padding-top: clamp(var(--section-l-padding-min), 1.087vw + 5.38rem, var(--section-l-padding-max));
    padding-bottom: clamp(var(--section-l-padding-min), 1.087vw + 5.38rem, var(--section-l-padding-max));
    padding-left: clamp(var(--fluid-side-padding-min), 6.522vw + -0.217rem, var(--fluid-side-padding-max))!important;
    padding-right: clamp(var(--fluid-side-padding-min), 6.522vw + -0.217rem, var(--fluid-side-padding-max))!important;
}
.section-m {
    padding-top: clamp(var(--section-m-padding-min), 0vw + 5rem, var(--section-m-padding-max));
    padding-bottom: clamp(var(--section-m-padding-min), 0vw + 5rem, var(--section-m-padding-max));
    padding-left: clamp(var(--fluid-side-padding-min), 6.522vw + -0.217rem, var(--fluid-side-padding-max))!important;
    padding-right: clamp(var(--fluid-side-padding-min), 6.522vw + -0.217rem, var(--fluid-side-padding-max))!important;
}
.section-s {
    padding-top: clamp(var(--section-s-padding-min), 0vw + 3.75rem, var(--section-s-padding-max));
    padding-bottom: clamp(var(--section-s-padding-min), 0vw + 3.75rem, var(--section-s-padding-max));
    padding-left: clamp(var(--fluid-side-padding-min), 6.522vw + -0.217rem, var(--fluid-side-padding-max))!important;
    padding-right: clamp(var(--fluid-side-padding-min), 6.522vw + -0.217rem, var(--fluid-side-padding-max))!important;
}
.section-xs {
    padding-top: clamp(var(--section-xs-padding-min), 0vw + 2.5rem, var(--section-xs-padding-max));
    padding-bottom: clamp(var(--section-xs-padding-min), 0vw + 2.5rem, var(--section-xs-padding-max));
    padding-left: clamp(var(--fluid-side-padding-min), 6.522vw + -0.217rem, var(--fluid-side-padding-max))!important;
    padding-right: clamp(var(--fluid-side-padding-min), 6.522vw + -0.217rem, var(--fluid-side-padding-max))!important;
}
.section-xxs {
    padding-top: clamp(var(--section-xxs-padding-min), 0vw + 1.5rem, var(--section-xxs-padding-max));
    padding-bottom: clamp(var(--section-xxs-padding-min), 0vw + 1.5rem, var(--section-xxs-padding-max));
    padding-left: clamp(var(--fluid-side-padding-min), 6.522vw + -0.217rem, var(--fluid-side-padding-max))!important;
    padding-right: clamp(var(--fluid-side-padding-min), 6.522vw + -0.217rem, var(--fluid-side-padding-max))!important;
}
.section-header {
    padding-top: clamp(var(--section-header-padding-min), 0vw + 1.25rem, var(--section-header-padding-max));
    padding-bottom: clamp(var(--section-header-padding-min), 0vw + 1.25rem, var(--section-header-padding-max));
    padding-left: clamp(var(--fluid-side-padding-min), 6.522vw + -0.217rem, var(--fluid-side-padding-max))!important;
    padding-right: clamp(var(--fluid-side-padding-min), 6.522vw + -0.217rem, var(--fluid-side-padding-max))!important;
}
.section-hero { min-height: var(--section-hero-height)!important; }
.section-hero .e-con-inner { justify-content: center!important; }
.section-full div { max-width: 100%!important; }
.section-narrow .e-con-inner { max-width: var(--section-narrow)!important; }
.section-narrow-xs .e-con-inner { max-width: var(--section-narrow-xs)!important; }
.section-offset { padding-top: calc(var(--section-offset-header) + var(--section-xxl-padding-min)); }
```

---

## Navigation

**Always use the Nav Menu widget (Elementor Pro → Theme Elements).**

- Widget: "WordPress Menu" (`nav-menu`)
- Lives inside the Theme Builder → Header template only
- Layout: `horizontal` desktop, `dropdown` mobile
- Connects to a WordPress menu under Appearance → Menus
- If no Primary/Header menu is set yet, create a menu named **Main Menu** and assign it first
- Always point the Nav Menu widget at **Main Menu**
- For a **one-page** site, populate **Main Menu** with Custom Links to section IDs
- For a **multipage** site, populate **Main Menu** with the actual WordPress pages
- Keep `Main Menu` in the same order the sections appear on the page, or the same order the pages were approved in planning
- Never build navigation with links or buttons manually

---

## Responsive Rules

- Breakpoints: Mobile 767px, Tablet 1024px (set in Elementor → Site Settings → Breakpoints)
- Never use fixed px widths on containers — use % or auto
- Mobile: switch container Direction to Column at tablet/mobile breakpoint
- `section-hero` on mobile: override `--section-hero-height` to `auto` if content overflows
- Test at all three breakpoints before finalizing

---

## Available Widgets

### Free (Elementor Core)
| Widget | Use for |
|--------|---------|
| Heading | H1–H6 titles |
| Text Editor | Body copy, rich text |
| Image | Single images |
| Button | CTAs |
| Icon Box | Feature lists with icons |
| Image Box | Card: image + text |
| Image Carousel | Simple sliders |
| Video | YouTube/Vimeo/self-hosted |
| Spacer | Explicit vertical gaps |
| Divider | Horizontal rules |
| Icon List | Bulleted lists with icons |
| Social Icons | Social link row |
| Counter | Animated stats |
| Tabs | Tabbed content |
| Accordion | FAQ collapsibles |
| Shortcode | Any WP shortcode |

### Pro (Elementor Pro)
| Widget | Use for |
|--------|---------|
| Nav Menu | **Navigation — always use this** |
| Posts | Blog/archive grids |
| Slides | Full-screen hero sliders |
| Media Carousel | Mixed carousels |
| Testimonial Carousel | Review carousels |
| Form | Contact/lead-gen forms |
| Countdown | Timer/urgency |
| Flip Box | Hover-flip cards |
| Call to Action | CTA cards |
| Hotspot | Image with pins |
| Lottie | JSON animations |
| Animated Headline | Typed/rotating text |
| Off Canvas | Mobile drawer |
| Popup | Modal popups |
| Loop Item | Loop Builder template |
| Search | Site search bar |
| Breadcrumbs | Breadcrumb trail |
| Share Buttons | Social share |

---

## DOM Optimization Checklist

Before finalizing any page or template:
- [ ] No containers nested inside containers (check Navigator panel)
- [ ] Optimized DOM Output experiment enabled (Elementor → Settings → Experiments)
- [ ] Improved CSS Loading experiment enabled
- [ ] Fluent Snippets plugin installed and active
- [ ] `Fuild Containers for Elementor with Clamp` is published and active
- [ ] All containers use `section-*` class, no inline padding
- [ ] `Main Menu` exists and is assigned to the Primary/Header menu location
- [ ] One-page sites use `Main Menu` custom links to section IDs
- [ ] Multipage sites use real WordPress pages in `Main Menu`
- [ ] `Main Menu` order matches the actual section order for one-page sites or the approved page order for multipage sites
- [ ] Required Freepik / Flaticon assets were shortlisted and approved before section mockups
- [ ] Approved images are real and directly relevant to the project unless the user explicitly approved illustrations
- [ ] Approved images were uploaded to WordPress and placed in the actual Elementor widgets/templates
- [ ] Approved mockup and live site were compared visually at matching viewport sizes
- [ ] A side-by-side comparison artifact or equivalent visual check was created before handoff
- [ ] Live frontend matches the approved page plan and selected design direction
- [ ] Approved images and icons are the ones showing on the public frontend
- [ ] No Elementor placeholder images or generic fallback icons remain
- [ ] Any mismatches found during verification were fixed on the live site, not only in local files
- [ ] Desktop and mobile Playwright checks completed on the public frontend
- [ ] Expected headings, anchors, and menu targets were confirmed with DOM/source checks
- [ ] No empty containers or leftover widgets
- [ ] All images have ALT text
- [ ] Hero images: loading = `eager`; below-fold: loading = `lazy`

---

## Common Mistakes

| Mistake | Fix |
|---------|-----|
| Nesting container for centering | Use align-items/justify-content on parent |
| Inline padding on containers | Use `section-*` CSS class |
| Nav built with Link widgets | Use Nav Menu widget + WP menu |
| Fixed px container widths | Use % or auto |
| Legacy Section + Column | Rebuild with Containers |
| Building on a block theme like Twenty Twenty-Five | Install and activate Hello Elementor first |
| Using Elementor Canvas for a normal site page | Keep the page on the WordPress Default template |
| Forgetting mobile Direction → Column | Set at tablet/mobile breakpoint |
| Spacer widgets between sections | Use `section-*` padding on the container |
| Header/footer built on the page | Use Theme Builder templates with Entire Site condition |
| Leaving the Fluent Snippets CSS snippet in draft | Publish and activate `Fuild Containers for Elementor with Clamp` |
| Header Nav Menu has no WordPress menu behind it | Create `Main Menu`, assign the Primary/Header location, and select it in the Nav Menu widget |
| Using page URLs for a one-page site's menu | Use `Main Menu` custom links to section IDs instead |
| Menu items are out of order | Reorder `Main Menu` to match the actual section flow or approved page order |
