---
name: crm-design-system
description: Use when designing, building or reviewing any screen, component or Figma asset for the AI-native CRM (Hermes, Accounts, Daily Brief and so on), in light or dark mode, so it matches the product's design system.
---

# AI-native CRM design system

This skill is the single source of truth for how the AI-native CRM looks and is built. It was derived from the two reference screens ("light" and "dark" Accounts list) in the Figma file *Design-skill*, page **dashboard test**, section **AI-native CRM** (node `3636:11142`). When this file and those screens disagree, the screens win; update this file.

Use it to:

1. Build or extend the design system page in Figma (section 9 gives the exact procedure).
2. Design new screens (Daily Brief, Hermes chat, account detail, Engagements) that feel like the same product.
3. Implement the UI in code (CSS variable names are given for every token).
4. Review a design or build for drift.

---

## 1. Design principles

The reference screens follow these rules. Keep them.

1. **Quiet chrome, loud data.** The interface is almost entirely neutral grey. Color appears only where it carries meaning: one blue accent for "where am I" and links, soft colored tags for categories, green for money raised, red for "New".
2. **Dense but calm.** 14px text, 30px controls, 40px table rows, 1px hairline borders. No shadows on surfaces; separation comes from 1–2 step changes in grey and hairlines.
3. **One primary action per view.** Only one filled (inverse) button per toolbar ("New Account"). Everything else is a bordered secondary button.
4. **AI is a first-class citizen, not a sticker.** Hermes has its own glyph and always sits in two places: the top of the side nav and the "Ask Hermes" button at the top right of every page. It uses the subtle (filled grey) button, never a gradient or a purple "AI" badge.
5. **Dark mode is a remap, not an inversion.** Each role has its own dark value chosen for contrast (e.g. primary button goes black → white, category tags lose their pastel background and keep only a tinted label). Always design both modes; always build with semantic tokens so both modes come for free.
6. **Everything on a 2px grid, mostly 4/8/10.** Paddings are 4, 8, 10, 16 or 20. Gaps are 4, 8, 10, 12 or 24.

---

## 2. Brand and type

- **Typeface:** [Onest](https://fonts.google.com/specimen/Onest) (Google Fonts, free). Weights used: Light 300 (placeholder), Regular 400, Medium 500, SemiBold 600. Do not introduce other families.
- **Base size:** 14px. The only other size is 12px. There are no large headings in the app chrome; page identity comes from the blue breadcrumb.
- **Numbers:** right-align numeric table columns. Use compact money ($391.0B, $723M), en dash for ranges (1,000–5,000), thousands separators.

### Text styles

Create these as Figma text styles (folder `CRM/`) and as CSS classes. Letter spacing is in % of font size.

| Style name | Weight | Size / line height | Tracking | Used for |
| --- | --- | --- | --- | --- |
| `CRM/Label/Medium` | Medium 500 | 14 / 150% | -1% (-0.14px) | Button labels, workspace name, dropdown labels |
| `CRM/Body/Regular` | Regular 400 | 14 / 150% | 0 | Nav items, body copy |
| `CRM/Body/Medium` | Medium 500 | 14 / 150% | 0 | Nav counts, emphasised body |
| `CRM/Body/SemiBold` | SemiBold 600 | 14 / 150% | 0 | Breadcrumb current page |
| `CRM/Table/Header` | Medium 500 | 14 / 110% | 0 | Column headers, footer totals |
| `CRM/Table/Cell` | Regular 400 | 14 / 110% | 0 | Table cell text, links in cells |
| `CRM/Caption/Regular` | Regular 400 | 12 / 110% | 0 | Tags/chips, person pills |
| `CRM/Caption/Medium` | Medium 500 | 12 / 110% | 0 | Person pill (dark mode uses Medium) |
| `CRM/Overline` | Regular 400 | 12 / 150% | +2% (0.24px) | Nav section labels ("Records", "Build") |
| `CRM/Badge` | SemiBold 600 | 12 / 125% | 0 | "New" pill |
| `CRM/Placeholder` | Light 300 | 14 / 150% | 0 | Input placeholder text |

Table and caption styles use **leading-trim** (`text-box-trim: trim-both; text-box-edge: cap alphabetic`) in code so 110% line height centres optically inside 20px chips and 40px rows. In Figma, set "Vertical trim: Cap height to baseline" on those styles where available.

---

## 3. Color

Two layers. **Primitives** hold raw values and are never applied directly. **Semantic tokens** (Light and Dark modes) are what every layer uses.

### 3.1 Primitives (collection `CRM Primitives`, one mode, hidden from pickers)

Near-duplicate greys in the source (differences of 1–3 levels, e.g. #7B7B7B vs #7A7A7A, #212121 vs #222222, #F0F0F0 vs #F1F1F1, #686868 vs #6B6B6B) are merged into one step.

**Neutral**

| Token | Hex | | Token | Hex |
| --- | --- | --- | --- | --- |
| `neutral/0` | #FFFFFF | | `neutral/800` | #2E2E2E |
| `neutral/25` | #FCFCFC | | `neutral/825` | #292929 |
| `neutral/50` | #FBFBFB | | `neutral/840` | #262626 |
| `neutral/75` | #F5F5F5 | | `neutral/850` | #242424 |
| `neutral/100` | #F1F1F1 | | `neutral/875` | #222222 |
| `neutral/150` | #EBEBEB | | `neutral/900` | #1F1F1F |
| `neutral/200` | #E5E5E5 | | `neutral/925` | #1A1A1A |
| `neutral/250` | #D9D9D9 | | `neutral/950` | #171717 |
| `neutral/300` | #D2D2D2 | | `neutral/975` | #101010 |
| `neutral/350` | #BFBFBF | | `neutral/1000` | #0A0A0A |
| `neutral/400` | #A6A6A6 | | | |
| `neutral/450` | #979797 | | | |
| `neutral/500` | #7A7A7A | | | |
| `neutral/600` | #6B6B6B | | | |

**Accent and status**

| Token | Hex | Source use |
| --- | --- | --- |
| `blue/400` | #39A3FF | Unread dot on Settings |
| `blue/500` | #0C8EF9 | Breadcrumb (both modes) |
| `blue/link-light` | #1F8AFF | Links, light mode |
| `blue/link-dark` | #5494FC | Links, dark mode |
| `red/50` | #FFE2E3 | "New" pill bg, light |
| `red/500` | #FB2C37 | "New" pill text, light |
| `red/400-dark` | #F82C61 | "New" pill text, dark |
| `red/950` | #4F0216 | "New" pill bg, dark |
| `green/50` | #DEFFE2 | Money chip bg, light |
| `green/800` | #1B6E23 | Money chip text, light |
| `green/500` | #3FA549 | Money chip text, dark |
| `green/950` | #142217 | Money chip bg, dark |

**Tag hues** (category chips). Light uses a pastel background and a dark label; dark uses the shared `neutral/875` background and a mid-tone label.

| Hue | Light bg | Light text | Dark text | Example category |
| --- | --- | --- | --- | --- |
| amber | #FFF2DF | #593D1F | #BD966C | Product |
| teal | #DFFDFA | #1F5953 | #1FA597 | Design Tool |
| purple | #EBE0FF | #331F59 | #8A69C8 | Task Management |
| rose | #FFE0E8 | #591F2D | #BC415F | Payment |
| blue | #E0ECFF | #1F3659 | #5988D0 | Artificial Intelligence |
| magenta | #FBE0FF | #521F59 | #B447C4 | Communication |
| green | #DEFFE2 | #1B6E23 | #3FA549 | Money / success (dark bg #142217) |

Primitive names: `tag/<hue>/bg-light`, `tag/<hue>/fg-light`, `tag/<hue>/fg-dark`.

### 3.2 Semantic tokens (collection `CRM Color`, modes Light and Dark)

Every semantic token is an **alias** to a primitive. CSS name = `--crm-` + path with `/` replaced by `-`.

| Token | Light | Dark | Where it's used |
| --- | --- | --- | --- |
| `bg/app` | neutral/75 #F5F5F5 | neutral/1000 #0A0A0A | Window and side nav background |
| `bg/surface` | neutral/50 #FBFBFB | neutral/950 #171717 | Main content panel, table rows |
| `bg/surface-header` | neutral/25 #FCFCFC | neutral/950 #171717 | Table header row |
| `bg/surface-raised` | neutral/0 #FFFFFF | neutral/900 #1F1F1F | Table footer (totals) |
| `bg/control` | neutral/0 #FFFFFF | neutral/925 #1A1A1A | Secondary button, dropdown |
| `bg/control-subtle` | neutral/100 #F1F1F1 | neutral/825 #292929 | "Ask Hermes" subtle button, person pill |
| `bg/nav-selected` | neutral/150 #EBEBEB | neutral/825 #292929 | Selected nav item |
| `bg/inverse` | neutral/850 #242424 | neutral/0 #FFFFFF | Primary button |
| `bg/checkbox` | neutral/200 #E5E5E5 | neutral/840 #262626 | Unchecked checkbox fill |
| `border/default` | neutral/200 #E5E5E5 | neutral/850 #242424 | Page header dividers, control borders, panel outline |
| `border/table` | neutral/200 #E5E5E5 | neutral/800 #2E2E2E | Table cell grid |
| `text/primary` | neutral/850 #242424 | neutral/350 #BFBFBF | Table cells and headers |
| `text/control` | neutral/850 #242424 | neutral/300 #D2D2D2 | Button and dropdown labels |
| `text/strong` | neutral/975 #101010 | neutral/300 #D2D2D2 | Selected nav item label |
| `text/heading` | neutral/850 #242424 | neutral/0 #FFFFFF | Workspace name |
| `text/nav` | neutral/850 #242424 | neutral/450 #979797 | Unselected nav items |
| `text/secondary` | neutral/500 #7A7A7A | neutral/450 #979797 | Section labels ("Records") |
| `text/tertiary` | neutral/500 #7A7A7A | neutral/600 #6B6B6B | Counts (Notifications "3") |
| `text/placeholder` | neutral/400 #A6A6A6 | neutral/400 #A6A6A6 | Input placeholders |
| `text/on-inverse` | neutral/0 #FFFFFF | neutral/875 #222222 | Primary button label |
| `text/accent` | blue/500 #0C8EF9 | blue/500 #0C8EF9 | Breadcrumb current page |
| `text/link` | blue/link-light #1F8AFF | blue/link-dark #5494FC | Domain links (underlined) |
| `icon/default` | neutral/850 #242424 | neutral/300 #D2D2D2 | Toolbar and nav icons |
| `icon/muted` | neutral/450 #979797 | neutral/450 #979797 | Secondary icons ("+" in header) |
| `icon/on-inverse` | neutral/0 #FFFFFF | neutral/875 #222222 | Icon in primary button |
| `status/indicator` | blue/400 #39A3FF | blue/400 #39A3FF | Unread dot |
| `badge/new/bg` | red/50 #FFE2E3 | red/950 #4F0216 | "New" pill |
| `badge/new/fg` | red/500 #FB2C37 | red/400-dark #F82C61 | "New" pill |
| `tag/<hue>/bg` | tag/<hue>/bg-light | neutral/875 #222222 (green: green/950) | Category chips |
| `tag/<hue>/fg` | tag/<hue>/fg-light | tag/<hue>/fg-dark | Category chips |

Scopes: `bg/*` and `tag/*/bg` → Frame fill, Shape fill. `text/*` and `tag/*/fg` → Text fill. `border/*` → Stroke. `icon/*` → Shape fill, Stroke (icons are stroked vectors). Primitives → no scopes (hidden).

### 3.3 Proposed interaction states (not in the source screens)

The source shows only resting states. Until the designer defines them, use these, built from existing tokens, and label them "Proposed" in Figma:

| Token | Light | Dark |
| --- | --- | --- |
| `bg/control-hover` | neutral/100 #F1F1F1 | neutral/825 #292929 |
| `bg/nav-hover` | neutral/100 #F1F1F1 | neutral/900 #1F1F1F |
| `bg/inverse-hover` | neutral/975 #101010 | neutral/150 #EBEBEB |
| `bg/row-hover` | neutral/75 #F5F5F5 | neutral/900 #1F1F1F |
| `border/focus` | blue/500 #0C8EF9 | blue/500 #0C8EF9 |
| Disabled | 40% layer opacity on the resting component | same |

---

## 4. Spacing, radius, size, elevation

Collection `CRM Dimension`, one mode. CSS `--crm-space-*`, `--crm-radius-*`.

| Spacing token | Value | Used for |
| --- | --- | --- |
| `space/2` | 2 | Pill vertical padding |
| `space/4` | 4 | Nav item vertical padding, chip padding, nav list gap |
| `space/6` | 6 | Chip right padding, pill horizontal padding |
| `space/8` | 8 | Nav item horizontal padding, icon-to-label in Hermes button and pills |
| `space/10` | 10 | Button padding and icon gap, cell padding, header row vertical padding |
| `space/12` | 12 | Gap between toolbar button groups |
| `space/16` | 16 | Side nav horizontal padding, table header vertical padding |
| `space/20` | 20 | Page header horizontal padding, first column left padding, side nav top padding |
| `space/24` | 24 | Gap between nav groups |

| Radius token | Value | Used for |
| --- | --- | --- |
| `radius/xs` | 2 | Checkbox |
| `radius/sm` | 4 | Chips/tags, company logo tiles |
| `radius/md` | 8 | Buttons, nav items, workspace switcher |
| `radius/lg` | 10 | Main content panel |
| `radius/full` | 999 | Pills, avatars, badges |

**Fixed sizes:** control height 30; header bar height 51 (10 + 30 + 10 + 1px border); table row 40; table header 40; chip height 20; icon 14 (16 for Hermes glyph and the sidebar toggle, 20 for workspace logo); avatar 16; company logo 14; checkbox 14; side nav width 270; app frame 1512×982 (MacBook Pro 14").

**Elevation:** none on surfaces. The main panel is separated from the nav by its background plus (light only) a 1px `border/default` outline. Reserve shadows for floating layers (menus, popovers, toasts) when they're designed: suggested `0 4 16 rgba(0,0,0,0.08)` light, `0 4 16 rgba(0,0,0,0.4)` dark.

---

## 5. Iconography

- **Single source:** the **HugeIcons** section on the CRM Design System page (Stroke Rounded, about 3,300 icons, 24px masters). Every icon in every component and screen is an instance of a pack icon. There is no separate foundation icon set any more (removed 11 Dec 2026).
- **Placing an icon:** put a pack instance in the component and **rescale** it (K, or `rescale()`) to 14px, so the 1.5px stroke becomes 0.875px. Never plain-resize: the stroke stays 1.5px and looks bold. Instance swaps keep the 14px size and the thin stroke.
- **Size:** 14×14 in controls, nav, tables and chips; 20–24px only for empty states and dropzones.
- **Color:** bind the icon's strokes to `icon/default`; `icon/muted` for passive affordances; `icon/on-inverse` on Primary buttons; `icon/on-accent` on the accent send button. Pack masters use raw black, so always rebind after placing.
- **Gaps in the pack** (no direct icon): filter uses `menu-06`, sort uses `arrange-by-letters-a-z`, drag handle uses `more-vertical`, settings uses `setting-01`.
- **Not icons:** `Logo/Hermes` (brand mark, in Components / Hermes; never recolor), `Model icon`, `Loader` (from the steps example), workspace and company logos.
- Icons go into components through an **instance swap** property, never as variants.

---

## 6. Components

Each component lists anatomy, tokens and Figma properties. Build them as Figma components with auto layout and variables bound to every fill, stroke, padding, gap and radius.

### 6.1 Button
- **Anatomy:** [leading icon 14] [label] [trailing chevron 14]. Height 30, padding 10, gap 10, radius `radius/md`.
- **Variants:** `Type` = Secondary | Primary | Subtle. `State` = Default | Hover (proposed) | Disabled (proposed).
  - Secondary: fill `bg/control`, 1px stroke `border/default`, label `text/control`, icon `icon/default`. (All Accounts, Column settings, Import, Sort, Filters.)
  - Primary: fill `bg/inverse`, no stroke, label `text/on-inverse`, icon `icon/on-inverse`. (New Account.) One per view.
  - Subtle: fill `bg/control-subtle`, no stroke, gap 8, 16px Hermes glyph. (Ask Hermes.)
- **Properties:** `Label` (text), `Leading icon` (boolean + instance swap), `Trailing chevron` (boolean; on = it's a dropdown).
- **Type:** `CRM/Label/Medium`.

### 6.2 Nav item
- **Anatomy:** [icon 14] [label] … [trailing: count | badge]. Padding 4/8, gap 10, radius `radius/md`, fills its 230px column.
- **Variants:** `State` = Default | Selected | Hover (proposed). `Trailing` = None | Count | Badge.
  - Default: no fill, label `text/nav`, `CRM/Body/Regular`.
  - Selected: fill `bg/nav-selected`, label `text/strong`.
  - Count: `CRM/Body/Medium`, `text/tertiary`.
  - Badge: the "New" pill (6.5).
- **Properties:** `Label`, `Icon` (instance swap), `Count` (text), `Show indicator` (boolean: 8px `status/indicator` dot at the icon's top right, as on Settings).

### 6.3 Nav section
- Label (`CRM/Overline`, `text/secondary`) above a 4px-gap stack of nav items; 10px between label and stack; groups are 24px apart.
- Sidebar groups in order: (no label) Hermes, Daily Brief, Notifications, Meetings → **Records**: Accounts, Contacts, Deals → **Build**: Agents, Knowledge, Skills, Workflows. Bottom group pinned: Settings, What's new, Help.
- Optional **Chats** group under Hermes listing recent conversations (exists hidden in the source).

### 6.4 Workspace switcher
- 20px logo tile + name (`CRM/Label/Medium`, `text/heading`) + 14px chevron, gap 10, padding 4, radius 8. Paired with a 16px `sidebar-left` toggle at the right of the 230px row.

### 6.5 Badge (pill)
- Padding 2/6, radius full, `CRM/Badge`. `Tone` = New (`badge/new/bg` / `badge/new/fg`). Add tones only with matching light and dark tokens.

### 6.6 Tag (chip)
- Height 20, padding 4 left / 6 right, radius `radius/sm`, `CRM/Caption/Regular`.
- `Hue` = Amber | Teal | Purple | Rose | Blue | Magenta | Green. Fill `tag/<hue>/bg`, label `tag/<hue>/fg`.
- Map a category to a hue once and keep it stable everywhere (Product = amber, Design Tool = teal, Task Management = purple, Payment = rose, AI = blue, Communication = magenta). Green is reserved for money/positive values.

### 6.7 Avatar and person pill
- Avatar: 16px circle (`radius/full`), image or colored background with initials.
- Person pill: avatar + name, padding 4 left / 6 right, gap 8, radius full, fill `bg/control-subtle`, `CRM/Caption/Regular` (`CRM/Caption/Medium` in dark), text truncates with ellipsis.

### 6.8 Checkbox
- 14×14, radius `radius/xs`, fill `bg/checkbox`. `State` = Unchecked | Checked (proposed: fill `bg/inverse`, white check) | Indeterminate (proposed).

### 6.9 Company logo
- 14×14 tile, radius `radius/sm`, white backing, logo image `object-fit: contain`.

### 6.10 Breadcrumb
- `CRM/Body/SemiBold` in `text/accent` for the current page. Ancestors: `CRM/Body/Regular` in `text/secondary`, separated by "/" (hidden in source: "Accounts / Krenshaw Technologies").

### 6.11 Page header bar
- Full width, padding 10/20, 1px bottom border `border/default`, content row space-between. Three stacked bars on list pages:
  1. Breadcrumb … Ask Hermes.
  2. View dropdown + Column settings (gap 12) … Import + primary action (gap 10).
  3. Sort + Filters (gap 12).

### 6.12 Data table
Columns are vertical stacks of 40px cells; each cell has a 1px bottom border and (except the first column) a 1px left border, all `border/table`.

| Cell type | Content | Padding | Align |
| --- | --- | --- | --- |
| Header | `CRM/Table/Header`, `text/primary`; optional trailing 14px "+" (`icon/muted`) on the first column | 16 vertical, 20 left / 10 right (first col), 10 others | left (right for numeric) |
| Account (first column) | checkbox + logo + name, gap 10/8 | 10, left 20 | left |
| Text | `CRM/Table/Cell`, single line, ellipsis | 10 | left |
| Link | `CRM/Table/Cell`, `text/link`, underlined | 10 | left |
| Number | `CRM/Table/Cell` | 10 | right |
| Tag | Tag (6.6) | 10 | left |
| Money + year | green Tag + year text, gap 10 | 10 | right |
| Person | Person pill (6.7) | 10 | left |
| Footer | `CRM/Table/Header`; count in first column, totals in numeric columns | 10 | right |

- Header row fill `bg/surface-header`; body rows on `bg/surface`; footer pinned to the bottom of the panel on `bg/surface-raised` with a top border.
- Source column widths: Account 180, Category 180, Description 250, Domain 150, Headcount 120, Annual Revenue 130, Last Funding 160, Primary Contact 200. Table scrolls horizontally when wider than the panel.

---

## 7. Patterns and layout

### App shell
```
┌──────────── 1512 ────────────────────────────────────────────┐
│ Side nav 270 (bg/app) │ 10px gutter → Main panel (bg/surface, │
│  workspace switcher   │ radius 10, light: 1px border/default) │
│  nav groups           │  page header bars                      │
│  …                    │  content (table, brief, chat…)         │
│  pinned bottom group  │  footer                                │
└───────────────────────┴────────────────────────────────────────┘
```
- Side nav: padding 20 top block, 16 horizontal for the list; list is space-between so the bottom group is pinned with 16px vertical padding.
- Main panel: inset 10px from top, right and bottom; 1232×962 at 1512×982. Content clips to the radius.

### List page (Accounts, Contacts, Deals, Engagements)
Header bars (6.11) → data table (6.12) → footer totals. Saved views live in the first dropdown ("All Accounts"); columns are managed in "Column settings".

### New screens
- **Daily Brief (home):** same shell; header bar with breadcrumb "Daily Brief" and Ask Hermes; content as stacked sections (Needs your approval, Tasks, Updates, Work Hermes did overnight) built from the same row, tag and button components. No new colors.
- **Hermes chat:** same shell; recent chats listed in the nav's Chats group; message list on `bg/surface`, composer as a bordered 8-radius field using `bg/control` and `border/default`.
- **Account detail:** breadcrumb "Accounts / <Name>"; reuse header bars, tags, person pills and tables.

---

## 8. Content and data conventions
- Sentence case for everything except proper nouns ("New Account" is the one title-case button in the source; keep object names capitalised: Account, Contact, Deal).
- Money: `$` + compact number + unit (K, M, B), one decimal for B.
- Ranges with an en dash: `1,000–5,000`, `100,000+`.
- Truncate long text with an ellipsis; never wrap table cells.
- Placeholder/demo data should look like the target customer (agencies), not big-tech logos.

---

## 9. Building the design system in Figma (procedure)

Follow in order. Load the Figma `figma-use` and `figma-generate-library` skills first.

1. **Do not touch** the existing pages or the reference frames. The file is shared with other projects and already has collections named `primitives`, `Tokens` and `Color`: never edit or reuse those. Prefix everything with `CRM`.
2. **Page:** create a page named `CRM Design System` at the end of the page list.
3. **Variables:**
   - `CRM Primitives` (1 mode `Value`): all of 3.1, scopes `[]`.
   - `CRM Color` (modes `Light`, `Dark`): all of 3.2 and 3.3 as aliases, with the scopes in 3.2, and WEB code syntax `var(--crm-<path>)`.
   - `CRM Dimension` (1 mode): spacing and radius from section 4, scopes `GAP`/`WIDTH_HEIGHT` for spacing (padding uses GAP scope in Figma) and `CORNER_RADIUS` for radius.
4. **Text styles:** every style in section 2, folder `CRM/`, font Onest (verify exact style names with `listAvailableFontsAsync`: "SemiBold" vs "Semi Bold").
5. **Page layout** (top to bottom, 120px between sections, each a Figma Section):
   1. **Cover:** product name, version, date, one-line description, light/dark thumbnails.
   2. **Foundations / Color:** semantic swatches shown twice side by side, in a frame set to Light mode and a frame set to Dark mode (use `setExplicitVariableModeForCollection`), each swatch labelled with token name and hex. Primitives below.
   3. **Foundations / Typography:** each text style rendered with its specs.
   4. **Foundations / Spacing & radius:** bars and tiles for each token.
   5. **Foundations / Icons:** the icon set at 14px.
   6. **Components:** one row per component set from section 6, variants laid out in a grid with labels.
   7. **Patterns:** the Accounts screen rebuilt only from components, shown in Light and Dark by switching the frame's variable mode.
6. **Components:** build in dependency order: Icon → Checkbox, Company logo, Avatar → Badge, Tag, Person pill → Button → Nav item → Workspace switcher → Table cells → Page header bar → Side nav → patterns. Bind every fill/stroke/radius/padding/gap to variables. Add a description to every component set.
7. **Validate:** compare the rebuilt Accounts pattern with the reference frames side by side in both modes; fix any token that looks off.

---

## 10. Review checklist
- [ ] Only colors from the `CRM Color` collection are used; nothing hardcoded.
- [ ] Works in both Light and Dark mode by switching mode only.
- [ ] Only Onest, only the text styles above.
- [ ] Controls are 30px high, rows 40px, icons 14px.
- [ ] At most one Primary button per view.
- [ ] Ask Hermes is present at the top right.
- [ ] Category tag hues match the mapping in 6.6.
- [ ] Numbers right-aligned, compact money format.
- [ ] New interaction states are marked "Proposed" until the designer approves them.

## 11. Open decisions
1. Hover, focus, pressed and disabled states (section 3.3 values are proposals).
2. Checked checkbox and selected table row styles.
3. Menus, popovers, inputs, toasts and modals are not in the source yet.
4. Whether the light panel outline should also appear in dark mode (currently none).

---

## 12. What exists in Figma today (v0.2, 10 Dec 2026)

Page **CRM Design System** (`node-id=3641-2196`) in the *Design-skill* file. Sections, top to bottom:

| Section | Contents |
| --- | --- |
| Cover | Name, version, how the system is organised |
| Foundations / Color | Every semantic token shown in a Light-mode frame and a Dark-mode frame, plus all primitives |
| Foundations / Typography | The 11 `CRM/*` text styles with specs |
| Foundations / Spacing & radius | `space/*` and `radius/*` tokens |
| HugeIcons | The only icon source (see section 5). The old Foundations / Icons section was removed. |
| Components / Atoms | Checkbox, Badge, Tag (7 hues), Avatar, Person pill, Company logo |
| Components / Controls | Button (Type × State), Nav item (State + count/badge/indicator toggles), Workspace switcher, Breadcrumb, Side nav |
| Components / Table & header | Table header cell (First/Default/Numeric), Table cell (8 types), Page header bar (Title/Actions/Filters) |
| Components / Overlays & forms | Menu item (Default, Hover, Selected, Checkbox off/on, Destructive), Input (Default, Focus, Filled, Error), Tab, Property row (Text, Tag, Person, Link), Filter chip, Icon button, Toast, Bulk action bar, Hermes insight card |
| Components / Hermes | Hermes composer (Empty, Typing, Working; Text), Chat bubble (Text), Hermes step (Done, Running; Label, Meta), Source chip (Index, Label, Icon), Chat history item (Default, Hover, Selected; Title), Suggestion card (Icon, Title, Body) |
| Components / Record v2 | Property chip (Icon, Label), Segment (Selected, Default; Label) for segmented tabs, Task row (Open, Done; Label, Due), Section header (Title, Count, Meta, action toggles) |
| Patterns / Accounts list | The Accounts screen rebuilt only from components, shown twice: frame mode Light and frame mode Dark |

Added semantic tokens: `bg/overlay` (scrim, black 30% / 60%), `bg/row-selected`, `bg/menu-hover`, `bg/danger`, `text/danger`. Effect styles `CRM/Shadow/Popover` (menus, modals) and `CRM/Shadow/Panel` (side panels).

Variable collections: `CRM Primitives` (54), `CRM Color` (47, Light/Dark), `CRM Dimension` (14). The file's older `primitives`, `Tokens` and `Color` collections belong to other projects and were not touched.

Known limits in v0.1:
- Button and Nav item share one icon swap property, so a fresh instance shows the briefcase icon: swap it (Hermes glyph for Ask Hermes, `add-01` for New Account).
- After swapping the icon inside a Primary button, set the icon color to `icon/on-inverse` again.
- Dark mode gets a 1px panel outline (`border/default` = #242424) that the source dark screen doesn't have; add a `border/panel` token if it should be removed.
- Hover, focus, checked and disabled states are proposals (section 3.3).

### 12.1 Accounts flow (page **CRM Interface 🎨**, `node-id=3654-14233`)

22 screens, all built from the components above on a clone of the Accounts pattern (`_Base / Accounts`, kept off to the left for new screens). Each has a numbered caption that explains the behaviour.

| # | Screen | What it shows |
| --- | --- | --- |
| 01 | Row hover | Hover row, checkbox and row actions appear |
| 02 | Row menu | “…” menu: Open, Open in full page, Email, Copy link, Ask Hermes, Delete |
| 03 | Multi-select | Selected rows, bulk action bar |
| 04 | Side panel: Overview | Click a row → right panel with Hermes summary, details, contacts; ↑/↓ moves between accounts |
| 05 | Side panel: Activity | Timeline of emails, meetings, notes and Hermes actions |
| 06 | Full account page | Metrics, Hermes summary, next steps, deals, recent activity, details rail |
| 07 | New account: start | Modal; domain first, manual fields below |
| 08 | New account: Hermes auto-fill | Enriched fields, Undo, add people found in inbox |
| 09 | Account created | New row highlighted, toast with Open |
| 10 | Saved views | View switcher incl. Hermes “Churn risk” view |
| 11 | Filters: pick a field | Searchable field list, plain-language filter via Hermes |
| 12 | Filters: choose values | Chip + operator + checkbox values, live table |
| 13 | Filters applied | Chips, Add filter, Clear, Save as view, “3 of 12” |
| 14 | Sort | Multi-level sort with drag handles |
| 15 | Column settings | Show/hide/reorder, pinned Account, Hermes columns |
| 16 | Import: upload | Dropzone, other tools, Hermes inbox scan |
| 17 | Import: map columns | Auto-matching, flagged column, duplicates merged |
| 18 | Empty: no accounts | First-run state with Connect Gmail |
| 19 | No results | Filters kept visible, Clear filters, Hermes search |
| 20 | Delete confirmation | Names the impact; Undo toast afterwards |
| 21 | Ask Hermes | Context-aware chat panel; answers link to rows and end in actions |
| 22 | Dark mode sample | Screen 04 with frame mode Dark |

Flow rules worth keeping for other record types (Contacts, Deals):
- A row click opens the side panel; the full page is one click further (expand icon or “Open in full page”).
- Overlays: menus 4px padding, radius 8, `CRM/Shadow/Popover`; modals radius 12 over `bg/overlay`, header / body / footer split by `border/default`, primary action right-most.
- Destructive actions confirm with a dialog that names the record and the impact, then offer Undo.
- Hermes appears in a blue banner (`tag/blue/bg` + `tag/blue/fg`) whenever it filled or suggested something, always with an Undo or Review action.
- Filtered lists always say how many of the total are showing.

Known limits in the flow:
- HubSpot and Pipedrive buttons in Import use a placeholder grid icon (no brand marks in the pack).
- Footer totals are not recalculated on filtered screens.
- The delete button colours a Primary button with `text/danger`; a `Type=Destructive` button variant would be cleaner.

The page was renamed **CRM Interface 🎨** and every screen now sits in a Figma section named `<Area> · <flow>`. Templates for new screens sit off-canvas to the left: `_Base / Accounts` and `_Base / Hermes`.

### 12.2 Hermes flow (same page, four `Hermes · …` sections)

`_Base / Hermes`: side nav with Hermes selected; main panel split into a 248px **Chat history** column (Chats header, New chat, date groups) and a **Chat column** (51px header with title, Share, more; Chat body centred at 720px; composer at the bottom with the "Hermes can make mistakes" note).

| # | Screen | What it shows |
| --- | --- | --- |
| H01 | New chat | Greeting with what changed, centred composer, 4 agency suggestions, visible sources |
| H02 | Mention a record | `@` menu grouped Accounts / Contacts / Deals |
| H03 | Slash commands | `/` menu: built-in actions, then workspace Skills |
| H04 | Hermes working | Live steps (searched, read, checking…), Stop button |
| H05 | Answer with sources | Conclusion first, record rows with status tags, numbered sources, actions, copy/retry |
| H06 | Answer in a canvas | Long output opens in a 620px canvas beside a 520px chat; history hidden |
| H07 | Approve actions | One approval card: each action ticked, reviewable; Reject / Approve N |
| H08 | Review a draft | Email draft in canvas, editable fields, why-note, step through batch |
| H09 | Actions done | Card becomes a receipt; Undo toast; logged on accounts |
| H10 | Search chats | ⌘K palette over chats and canvases, hand-off to Hermes search |
| H11 | Missing source | Says why, answers with what it can see, one Connect step |
| H12 | Dark mode sample | H05 in Dark |

H04, H05, H07, H08, H09, H12, D01 and D02 have a **v2** (30 Dec 2026), plus new screens H13 and H14. Build from v2: see 14.11.

Hermes rules:
- What Hermes may do on its own, and when it asks, is set by the four levels in 14.11 (this replaces the old "never without an approval card" rule). Approval cards also feed the Daily Brief.
- Every claim links to a numbered source; the step list says what was read.
- Answers lead with the conclusion, then records, then actions.
- Outputs longer than a screen open in the canvas.
- When a source is missing, say so and offer one fix. Never imply it was read.

### 12.3 Record style v2 (section `Accounts · Open an account (v2)`, next to the original)

Screens 04 v2, 05 v2 and 06 v2 restyle the account panel and page. Use this style for every record (Contacts, Deals) going forward:
- **No cards inside records.** Sections are a Section header + content, separated by one 1px `border/default` divider.
- **Key facts as Property chips** under the record name (status, money, next date, owner). Don't repeat them in Details.
- **Source icons** beside the name show which connected tools feed the record.
- **Client plan replaces the Hermes summary box:** Goal, Status, Done when (label in Medium `text/primary`, text in `text/secondary`), then Task rows. The header meta says when and where Hermes last updated it ("Updated 2d ago via Slack").
- **Segmented tabs** (Segment in a `bg/control-subtle` track, radius 8, 2px padding) instead of underlined tabs.
- **Quiet values:** secondary info in `text/secondary` / `text/placeholder` on the same line, not in a second box. Use "See all N" instead of long lists.
- Record actions (email, note, Ask Hermes) live as icon buttons in the panel top bar.
- Keep text contrast at the existing token levels. Keep the Activity tab.

### 12.4 Chat updates (11 Dec 2026)

- **Composer** (`Hermes composer`): a tray (`bg/composer-tray`, radius 20) around the input card (`bg/control`, radius 19). Properties: `Text`, `Show permission`, `Permission`, `Model`. The permission bar shows Logo/Hermes, the request ("Hermes needs access to your Slack") and **Grant access**. Use it whenever Hermes needs a source it can't reach (H11, H12). The toolbar shows the **model picker** (Model icon + name + chevron) next to the **accent send button** (`bg/accent`, `icon/on-accent`).
- **Steps** (`Hermes step`): Done uses the green check. Running and Pending use the `Loader`; Pending text is `text/secondary`. Show the whole plan up front (H04).
- **Chat history column:** no New chat button. The header has search and + (new chat). Hide the whole column when the user has no chats yet (H01).
- New tokens: `bg/composer-tray` (#f3f3f3 / #202020), `bg/accent` (#39a3ff), `icon/on-accent` (#ffffff).

### 12.5 Daily Brief flow (section "Daily Brief")
- D01 Daily Brief (morning): greeting, Hermes summary, stat chips, Needs your approval (Review / Approve), Clients to watch, What Hermes did overnight; right rail with Today, Tasks due and a compact composer (model picker hidden in the 340px rail).
- D02 Review an approval: 520px side panel over the Brief (arrows step through items; Reject, Edit with Hermes, Approve and send). Selected row uses bg/row-selected.
- D03 All caught up: approvals collapse into a tag/green receipt; toast with Undo.
- D04 Dark: same frame with CRM Color set to Dark.
- Rule: never leave raw (unbound) icon strokes; bind to icon/default or a tag fg token.

### 12.6 Onboarding flow (section "Onboarding · Sign up and connect sources")
- Full-page frames on bg/app, no sidebar. Top bar: Hermes logo left; "Step n of 5" plus 5-segment progress (bg/inverse done, border/default to do). 480px centred column, 26px SemiBold heading.
- O01 Sign up (Google, Microsoft, email) · O02 Create workspace (name, URL, size and work-type chips; selected chip = bg/row-selected + border/focus) · O03 Connect your tools (card rows with a 36px icon tile; "Connected" in tag/green/fg) · O04 What Hermes can do (radio cards; "Draft for approval" recommended) · O05 Hermes is learning (real-number steps with Loader, bg/accent progress bar) · O06 Invite your team (roles Owner/Admin/Member) → lands on D01.

### 12.7 Contacts and Deals (section "Contacts and Deals")
- C01 Contacts list: Accounts table pattern; columns Name (Person), Account (logo cell cloned from Accounts table), Title, Email, Relationship (Tag: Champion green, Decision maker/Exec sponsor purple, At risk amber, Cold rose, New blue), Last touch, Next step.
- C02 Contact record: 560px side panel (arrows, open full, more, close), 40px avatar header, quick actions, Hermes brief (tag/blue), properties, Recent activity (24px round icon tiles).
- C03 Deals pipeline: board of stage columns (bg/surface-header, radius 10) with count and value; deal cards (logo + account, title, value, owner avatar, Hermes next step with sparkles icon above a border/table divider).
- C04 Hermes stage suggestion: border/focus 1.5 on the card + inline tag/blue suggestion with one button, "Move to next stage →" (the text above it names the stage, here Negotiation). Updated 30 Dec 2026: Q1 retainer is now a Notion deal in Lead with the "This deal is at risk" banner. The banner marks any at-risk deal; the red next step and red day count only show after 30 days of silence.
- C05 Drag: dashed placeholder at source, border/focus column and a bg/accent drop line at the target, ghost card rotated -3° with panel shadow.
- C06 Deal record: panel with a 5-segment stage track, Hermes explanation + next actions, properties, tasks.

### 12.8 Meetings (section "Meetings")
- M01 list grouped by day: time block, 3px colour bar (tag fg by prep status), title + account, avatars, status tag, Join (next meeting) / Open prep.
- M02 Prep and M03 Notes share a doc layout: breadcrumb, 24px title, tabs Prep / Notes / Transcript, Hermes source line, sections; 340px right rail with Attendees and Related.
- M03 adds Decisions, Action items (task rows + "Create 3 tasks") and a follow-up email draft card. M04 is M03 in Dark.

### 12.9 Notifications and ⌘K (section "Notifications and ⌘K search")
- N01 inbox: 440px list (filters All / Approvals / Mentions / Hermes; groups Approvals, Updates; 28px tinted icon tiles; unread = 6px bg/accent dot; selected = bg/row-selected) + detail pane with the same actions as the Brief. N02 empty state.
- K01/K02 command menu: 640px panel, radius 12, panel shadow, over a bg/overlay scrim at 50%. Search row with esc key hint; groups with Caption/Medium tertiary labels; active row bg/menu-hover; shortcut chips on bg/control-subtle; footer hints on bg/surface-header. First result is always "Ask Hermes".

### 12.10 Build (section "Build · Agents, Knowledge, Skills, Workflows")
- B01 agent cards (366px, toggle, trigger chip, permission tag, run stats). B02 agent detail (instructions box, triggers, "Can use" chips, permission segment, Recent runs rail with approval rate).
- B03 Knowledge: agency profile card + sources table with sync tags. B04 Skills list + detail rail (When to use, numbered steps, Uses, Used by).
- B05 workflows as one-line sentences (trigger chip → step chips with arrow-right-02-round). B06 vertical builder (Trigger, Hermes, Condition, Approval, Action nodes, 380px) + inspector.
- Toggle: 28×16, radius 8, on = bg/accent knob right, off = border/default.

### 12.11 Settings (section "Settings")
- Second-level nav (232px): Account (Profile, Notifications, Appearance) and Workspace (General, Members, Connections, Hermes and permissions, Billing). Content column 720px.
- Settings rows live in bordered blocks (radius 10) with border/table dividers. S04 Hermes and permissions: default level segment, "Always ask" toggles, "Never" rules (tag/rose tiles), audit log banner. S06 is S04 in Dark.
- **Settings v2 (31 Dec 2026, section `4049:57562`):** S04 v2 `4049:57563` adds "Reset to defaults" beside the title, a line saying what the chosen level means, "Built in" (lock) on the three fixed rules, and "Add a rule" for your own. S04b `4049:57971` is the add rule dialog (480px): Hermes says the rule back before it is saved. S04c `4049:58386` is the reset dialog (440px): it lists what will change, and your own rules stay. S08 `4049:58859` is the activity log page: rows by day, app logo tile (30px), status tag (amber Waiting for you, teal On its own, green You approved, rose Blocked) and one link (Review, Undo or Open).
- **Built without a Figma screen:** "Remove rule" in the edit dialog, the details dialog behind "Open" on a sent or blocked entry, and the grey "Undone" tag.

### 12.12 Build gotchas (Figma plugin API)
- createAutoLayout + resize(w,10) leaves the primary axis FIXED: set primaryAxisSizingMode='AUTO' (vertical) or counterAxisSizingMode='AUTO' (horizontal) after, or the frame collapses to 10px.
- An empty createAutoLayout frame is 100px tall; never append one as a placeholder.
- On a fresh clone, the first findAll for nested instances can come back empty; call it twice.

## 13. Illustrations (axonometric)
Empty states use illustrations, not icons. Reference: Medusa-style axonometric line art.
- **Projection:** true isometric (30°). Screen X = (x − y)·cos30, Y = (x + y)·sin30 − z. Objects are rounded slabs: rounded-rect top face, convex-hull side, one vertical edge at the front corner.
- **Line:** 1px after scaling, round joins and caps, colour `icon/default`. There are no gradients and no shading beyond two face tones.
- **Faces:** top face `bg/surface`, sides `bg/surface-header`, insets and bars `bg/control-subtle`, ground shadow `bg/control-subtle` (offset rounded plate with no stroke).
- **Accent:** exactly one hero element per illustration in blue: fill `tag/blue/bg`, stroke `bg/accent`. Often it is "lifted" above its slot, which is drawn dashed.
- **Guides:** 2–3 dashed (4/4) isometric lines behind the object, in `bg/accent` at 45% opacity.
- **Details:** screw dots at corners, vents, status lights and text bars (rounded 4px bars) on the faces. Never use real text.
- **Frame:** 320×240, object centred with about 16% padding. Every colour is bound to a token, so the same component works in Dark.
- **Components:** DS page → section "Illustrations / Empty states": Illustration/Agents, Accounts, Contacts, Deals, Meetings, Notifications, Knowledge, Workflows (with a dark preview).
- **Source:** `design/illustrations/iso.py` generates the SVGs (`python3 iso.py <outdir>`). Add a new illustration as a function there, so the style stays consistent.
- **Empty-state layout:** illustration, 8px gap, 18px SemiBold title, 6px gap, a description of at most 400px (centred, text/secondary), 20px gap, then buttons (Primary + Secondary). The block is centred in the content area. Section "Empty states" holds E01–E07; N02 uses Illustration/Notifications.

## 14. Review pass (16 Dec 2026)

Changes made after the designer's sweep through the file. These rules win over older sections where they differ.

### 14.1 Side panels (the "v2 card" feel)
- **Superseded 18 Dec (see 14.10):** panels are now 630 wide with a soft shadow. Original rule was: 460 wide, flush right, no shadow, no scrim.
- Order: Top bar (46px) → Header → Body (padding 0 20 20 20, gap 10).
- Body content sits in **Section blocks**: fill `bg/panel-section` (#F7F7F7 / #1C1C1C), radius 16, padding 12, gap 10. Blocks are split by 1px `border/default` dividers.
- Lists inside a block (tasks, people) sit on an inner white card: `bg/surface`, radius 12.
- The ··· in a panel top bar opens the record menu: Copy link, Open as full page, Follow, divider, Merge duplicate, Archive, divider, Delete (red, confirms). See "04 v2 More menu".

### 14.2 Tables
- Row checkboxes live in a fixed first column and are **hidden by default** (opacity 0). They show on row hover, on selected rows, while a filter or bulk action is active, and when a column is selected. Never put a checkbox in any other column.

### 14.3 Buttons (component set `Button`)
- Properties: Type (Primary, Secondary, Subtle, Danger) × Size (sm 30px, md 40px, lg 48px) × State (Default, Hover, Focus, Disabled, Loading). Booleans: Leading icon, Trailing icon, Leading image. Swaps: Icon, Trailing.
- Sizes: sm 30h, padding 10, icon 14, 13px text. md 40h, padding 14, icon 16, 14px text. lg 48h, padding 18, icon 18, 15px text.
- Focus: 3px ring #39A3FF at 45%. Disabled: 45% opacity. Loading: Loader replaces the leading icon, label at 70%.
- Danger uses `bg/danger-solid` / `bg/danger-solid-hover` with white text.
- Light and dark ("inverted") come from tokens, not extra variants: Primary uses `bg/inverse`, which flips in Dark mode. Set the frame's CRM Color mode to Dark to see it.
- Leading image uses the Avatar (for a person or a company logo) in place of the icon.
- Auth and full-width form CTAs use **md**.

### 14.4 Hermes stepper
- Use `Hermes stepper` (Done, Running, Pending, Last step) for any run of steps. Properties: Label, Meta, Subtext, Show subtext. The old `Hermes step` set is retired.
- `Task row` Done: strikethrough lives on the Done variant's Label layer only, so Open labels stay plain.

### 14.5 Deals board (C03–C07)
- Columns 212 wide, fill `bg/panel-section`, radius 12, padding 8/6/6/6, gap 6. A last dashed "Add stage" column (88 wide).
- Column header: stage glyph (dashed ring for Lead, then a ring filling 25/50/75%, check for Won), name, count chip, stage total, then + and ···.
- Card: `bg/surface`, `border/default`, radius 10, padding 10, gap 8. Title row (13 Medium + ···), then property rows (12px label in `text/tertiary`, value on the right): Account (logo + name), Deal value (green tag), Priority (High rose, Medium amber, Low teal), Close date (grey chip). Then the Hermes next step (sparkles, `bg/control-subtle`) and the owner row with days in stage.
- At risk: alert icon before the title, 3px `bg/danger-solid` left edge, next step in rose, days in red.
- Each column ends in a dashed "Add deal" slot.
- Filter bar: Search deals, Sort, Filters, and a Board / List toggle on the right.
- Filters menu has two groups: **Hermes signals** (Priority, Deal health, Last activity) and **Deal** (Account, Deal value, Close date, Assigned to). Deal health options: Healthy, At risk, Stalled.

### 14.6 Workflow editor (B06–B07)
- Two header rows: back button, breadcrumb with an editable name and a status tag, Share and Ask Hermes; then Editor / Runs tabs, "Saved" time, Test, Save, Publish.
- Canvas: `bg/app` with a dot grid. Zoom controls sit bottom left.
- Blocks are 320 wide. A coloured type tab sits on top: Trigger blue, Hermes step purple, Condition amber, Approval magenta, Action green. The card has an icon, a title and ···, a description, and a value field. Validation tags ("Missing field input", "Needs approval") sit at the bottom. Blocks are joined by connectors with dots at each end, and the flow ends in a dashed "Add block".
- The selected block gets a 1.5px `border/focus` outline.
- Inspector (380 wide, `border/default` on the left, no shadow): back button, 36px icon tile + title + subtitle, then fields with label, help text, control and a dashed "Insert reference" row. References show as blue chips (`tag/blue`). Errors show a red outline plus a red message under the field. Footer: Test step + Save.

### 14.7 New tokens
- `bg/panel-section`: #F7F7F7 / #1C1C1C.
- `bg/danger-solid`: #DC2626 / #EF4444.
- `bg/danger-solid-hover`: #B91C1C / #DC2626.

### 14.8 Plugin gotcha
- When binding a colour variable with `setBoundVariableForPaint`, give the base paint the variable's resolved Light value, not black. A black base sometimes renders black on frames that existed before.

### 14.9 Second review pass (16 Dec 2026, evening)
- **Task row:** the Open and Done labels no longer share a text style. A shared style carries text decoration, so striking one struck both. Open is plain, and Done is struck through locally.
- **Daily Brief header:** the date is in `text/accent` and the name in `text/tertiary` ("Good morning, Joseph"). The summary sits in a "Morning report" card: a `bg/nav-selected` header strip with an inner `bg/surface` body and inline entity icons. This applies to D01–D04. Only use CRM Color tokens. The old `Color` collection (for example Neutral/Foreground) renders wrong in light mode.
- **D05 Mark a task done:** a ticked task is struck through, moves to the bottom of the list for the rest of the day, lowers the counts, and shows a toast with Undo.
- **Onboarding layout (O01–O06):** the form is on the left, and a live product preview sits in a framed panel on the right. The preview fills in as the user types or connects things, with skeleton bars (`border/default`, radius 4) for anything not known yet:
  - O01 is a skeleton app.
  - O02 shows the workspace name, URL, size and work types.
  - O03 shows sources connecting, with the first accounts appearing.
  - O04 shows Hermes in the chosen mode (a draft waiting for approval).
  - O05 shows accounts filling in, with a "Reading email" loader.
  - O06 shows the full table with invited teammates' cursors.
- **Steps:** any list of steps uses `Hermes stepper` (the O05 card is converted).
- **Day one:** the last onboarding CTA is "Go to my workspace", not "Open my Daily Brief". It lands on **O07 First Daily Brief (day one)**, which has:
  - a "Getting started" card
  - "Finish setting up": review the accounts found, connect Slack, invite the team
  - an empty "Clients to watch" note
  - "What Hermes did so far"
  - today's meetings and an empty tasks note

  The full brief starts the next morning.
- **Chat start screens (H01–H03):** these follow the designer's H01:
  - the greeting is left-aligned in a 720 column, followed by the composer
  - under the composer: suggestion pills, then a blue sources banner with "Manage sources"
  - the chat history column is hidden when there are no chats
- **"All sources" chip:** opens the sources popover (H01b). It has a checkbox per source with a count, and "Manage connected sources" at the foot. The chip label shows how many sources are on.
- **Plugin gotcha (repeat):** cloning frames between light and dark screens can leave black base colours on bound paints. Rebind them with the Light value as the base.

### 14.10 Third review pass (18 Dec 2026)
- **Side panels:** 630 wide, x = frame width − 10 − 630 (872 on a 1512 frame), y = 10, height 962. Two drop shadows: 0/4 blur 16 black 8%, and 0/1 blur 3 black 4%. The shadow stops the panel blending into the page. Children inside panels fill the width. Applies to Accounts v1/v2 panels, the Hermes panel, D02, C02, C06 and the More menu screen.
- **At-risk deals:** no red edge. The card sits in a rose wrapper (`tag/rose/bg`, radius 10) with a header row: alert-02 icon + "This deal is at risk" in rose text, padding 5/8. The card's own next-step chip stays rose. Layer name `At-risk deal`.
- **Text button:** `Button` set has `Type=Text` (sm/md/lg × Default/Hover/Focus/Disabled/Loading). No padding, no fill, `text/accent` label and icon; Hover underlines; Focus adds a 2px `border/focus` ring, radius 4; Disabled uses `text/tertiary`. Icons are optional via Leading/Trailing icon. Used for links such as "Download PDF" and "Reset to default".
- **Toggle:** the only switch is the `Toggle` component set (Property 1 = on/off, 28×16) on the DS page. Every switch on the CRM page is an instance of it.
- **Chat start screens:** suggestions are cards, not pills: three cards in a row under the composer (icon 18, title 14 Medium, one-line description 13 tertiary, radius 12, `bg/surface`, 1px `border/default`). Used on H01, H01b, H02, H03. Follow-up chips inside a running conversation stay as pills.
- **Deals board (C08, C09):** "Card settings" (next to Filters) sets card size (Full / Compact) and a toggle per card field. A minimised card keeps its account (logo + name) above the title, so context is not lost. Stage options live in each stage's ··· menu (C09): add deal, collapse stage, sort cards, collapse when empty, show stage total, rename, stage settings, delete. A collapsed stage is a 44px strip with the name, count and total turned vertical.
- **C06:** the board behind the deal panel now uses the full deal cards; the open deal has a 1.5px `border/focus` outline.
- **Settings (S01–S06):** layout unchanged (sub-nav with Account and Workspace groups, card lists). Claude's Settings screenshots are a reference for missing settings, not for style. Added from them: a Security page (S07: two-step verification, sign-in account, signed-in devices with sign out), a "What Hermes calls you" row in Profile, and in Billing an "Extra Hermes actions" card (balance, auto top-up) and "Add a backup card".
- **Skills empty state (E08):** `Illustration/Skills` (a tray of skill blocks with one being slotted in), generated by `skills()` in `illustrations/iso.py`. Copy: "No skills yet", with buttons "Browse starter skills" and "New skill".
- **Text button gotcha:** variants cloned inside a component set lose their component-property links. Re-link `componentPropertyReferences` (Label, icons) after cloning, or instances show the default "Button".
- **Agents are out of v1:** B01, B02 and E05 moved to the "Later (out of v1) · Agents" section; the Agents item is hidden in the Side nav component (unhide to bring it back).

### 14.11 Hermes thinking and approvals v2 (30 Dec 2026, approved by the owner)
Section `Hermes · Thinking and approvals (v2, for review)` (`4007:47201`). The v1 frames stay in the file for reference.

| Screen | Node | What changed |
| --- | --- | --- |
| H04 v2 | `4007:47242` | "Thinking" line; each step appears as it starts |
| H05 v2 / H05b v2 | `4007:47548` / `4007:47868` | Steps fold into "Thought for 18s · read 50 items"; click to reopen |
| H07 v2 | `4008:48139` | Card says what will happen, who gets it, and whether it can be undone. "Review first" is the default |
| H08 v2 | `4008:48523` | The same facts above the footer; the button names the person |
| H09 v2 | `4008:48903` | Receipt with a 10 second countdown and "Undo send". No toast |
| H12 v2 | `4010:50591` | Dark sample of H07 v2 |
| H13 | `4009:48984` | Import with merges: asks first, no "now" button for the merges |
| H14 | `4009:49401` | Small change: done, with Undo |
| D01 v2 / D02 v2 | `4010:49521` / `4010:49917` | No Approve button in the list; each row says if it can be undone. The rows sit in one bordered card (radius 10, `border/default`), 12/16 padding, icon in a 30px tile (radius 5). Applies to D01, D02, D04 and D05 too |
| When Hermes asks | `4010:50680` | The five levels below |

**When Hermes asks**

Hermes never deletes, even with approval (owner, 31 Dec 2026).

| Level | Examples | What you see |
| --- | --- | --- |
| Just does it | Read, search, compare, draft | The thinking line |
| Does it, offers Undo | A task, a note, a deal stage | One-line receipt with Undo |
| Asks first | Emails, invoices, imports | Approval card, "Review first" is the default |
| Asks first, no quick approve | Merging | The same card without a "now" button |
| Never does it | Deleting records or emails | Hermes says it can’t and links to the record. Only a person can delete |

**Undo times:** a sent email can be taken back for 10 seconds; new leads from an import for 7 days; merges never; an invoice can be voided, not unsent.

**Hermes stepper** (`3787:69122`): states Done, Running (loader), Pending, Last step and **Source** (`4019:15396`, with a swappable logo). Use Source whenever a step reads a connected app. Rail 14px, line 1 x 12, row 31px, gap 2px.

**App logos:** wherever an app is named, use its real coloured logo (`Logo/Slack` `4018:50591`, `Logo/Gmail` `4019:15379`, `Logo/Google Calendar` `4019:15395`), never a line icon. In code: `<AppLogo app="slack" />`.

**Built without a Figma screen:** the panel behind "Review" on an import (new leads, merges, reps), and the import receipt. They follow H08 v2 and H09 v2.
