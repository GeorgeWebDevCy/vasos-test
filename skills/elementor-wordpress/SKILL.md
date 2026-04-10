---
name: elementor-wordpress
description: Use when building, planning, or implementing WordPress pages with Elementor and Elementor Pro. Covers site intake, industry-specific design direction, Playwright-driven approval flow, importable JSON generation, DOM structure, layout rules, responsive design, navigation, and the fluid spacing system.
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

## The Build Flow (follow in order, no skipping)

```
Step 1: Site Intake       → ask questions, read content file
Step 2: Design Direction  → propose 3 industry-specific styles, user picks one
Step 3: Page Planning     → agree on pages + section structure per page
Step 4: Section-by-section preview → render HTML mockup → Playwright → approve or redo
Step 5: JSON Generation   → build importable Elementor JSON for each approved page
Step 6: Header + Footer   → build sitewide Theme Builder templates last
```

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

---

## Step 4 — Section Preview & Approval Loop

Build and approve **one section at a time** across all pages before generating any JSON.

### For each section:

1. **Build an HTML mockup** of the section using inline CSS that reflects the chosen design direction (colors, fonts, spacing, layout). Use placeholder text from the content file if available.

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

## Step 5 — Elementor JSON Generation

Once all sections for a page are approved, generate the Elementor importable JSON.
Save to `elementor-templates/[slug].json` in the repo. Generate via a Python script.

### Top-level structure

```json
{
  "version": "0.4",
  "title": "AI4TEACHERS – Home",
  "type": "page",
  "page_settings": { "hide_title": "yes", "template": "elementor_canvas" },
  "content": [ /* array of container objects */ ]
}
```

**`type` values:** `"page"`, `"header"`, `"footer"`, `"section"`, `"popup"`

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

### Critical settings rules (sourced from live Elementor editor inspection)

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

**Image:** `{ "image": { "url": "REPLACE", "id": "" }, "image_size": "full" }`

**Nav Menu (Pro):** `{ "layout": "horizontal", "text_color": "#5A6070", "text_color_hover": "#1A5276" }`

**Icon List (Pro):**
```json
{ "icon_list": [ { "_id": "uid8hex", "text": "Label", "link": { "url": "#" } } ],
  "space_between": { "unit": "px", "size": 10 }, "text_color": "#5A6070" }
```

---

## Step 6 — Sitewide Header & Footer (ALWAYS LAST)

Build the Header and Footer as **Theme Builder templates**, not as part of any page.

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

When building section mockups in Step 4, always include CSS animations so the user can feel the motion before approving:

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

**Images:** Source from [freepik.com](https://www.freepik.com)
- Search for high-quality photos, illustrations, or vectors relevant to the section topic
- Prefer license-free (Free plan) or note if Premium is required
- Download at highest resolution available, save to `assets/images/` in the repo
- In HTML mockups use the direct Freepik CDN URL or a downloaded file path
- In Elementor JSON leave `"image": { "url": "", "id": "" }` with a comment referencing the chosen image filename

**Icons:** Source from [flaticon.com](https://www.flaticon.com)
- Use SVG format where possible for crisp rendering at all sizes
- Stick to one icon style/pack per site for visual consistency
- Save to `assets/icons/` in the repo
- In HTML mockups embed as inline `<img>` or inline SVG
- In Elementor use the Icon widget or Icon Box widget with the uploaded SVG

**Workflow for each section:**
1. Identify what image/icon the section needs
2. Search Freepik / Flaticon, pick the best match
3. Note the URL and filename alongside the section plan
4. Use it in the HTML mockup before generating JSON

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

**Inject this CSS into Appearance → Customize → Additional CSS:**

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
- [ ] All containers use `section-*` class, no inline padding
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
| Forgetting mobile Direction → Column | Set at tablet/mobile breakpoint |
| Spacer widgets between sections | Use `section-*` padding on the container |
| Header/footer built on the page | Use Theme Builder templates with Entire Site condition |
