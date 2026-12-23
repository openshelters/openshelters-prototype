# UI rules — OpenShelters prototype

The rules every screen and component in this repository follows. Decisions behind them are in `docs/prototype-plan.md`. Last updated 2026-12-23.

## Breakpoints and sizes

- **Breakpoints (Chakra's standard tokens):** phone below `md` (<768 px); tablet `md`–`xl` (768–1279 px, includes landscape iPads at ~1180–1194 px); desktop `xl` and up (≥1280 px).
- **One responsive app.** One component serves every size, using Chakra responsive values (`{ base: …, md: …, xl: … }`) and `hideFrom` / `hideBelow`. Never fake the layout with a "mobile" prop.
- **Layout follows width; control size follows the input.**
  - The phone layout always uses touch sizes (≥44×44 px).
  - Tablet and desktop layouts size controls by the primary pointer: compact standard sizes for a mouse or touchpad (`pointer: fine`), 44–48 px for a finger (`pointer: coarse`, a custom condition in the theme).
  - Sizes do not switch on every tap (controls would jump under the finger). A "touch-friendly sizes: auto / on / off" setting may come later.
- **Tablet and desktop work with a finger too:** nothing only on hover, nothing only on right-click.
- **Wide screens (e.g. 21:9):** text and forms never stretch across the whole width; reading columns and forms get a max width, extra space goes to the list and the detail panel.
- The viewport meta tag includes `viewport-fit=cover`; bottom bars use `env(safe-area-inset-bottom)` for the home indicator.

## Layouts

- **Phone (`base`):** page content plus the bottom bar described in "Phone ergonomics".
- **Tablet (`md`–`xl`):** usually held with two hands (thumbs reach the side edges at mid-height) or set on a table or wall, so the phone's "everything at the bottom" rule does not apply.
  - Navigation rail with icons and labels on the start side, items centred vertically; Menu at the end of the rail opens a panel with all sections.
  - Tabs, search and filters at the top, as on the desktop.
  - Modals are centred dialogs of limited width, with the same closing rules as phone sheets.
  - List full width; details open as their own page (two panes are too tight below 1280 px).
  - Toasts at the bottom centre, limited width; targets ~48 px (wet hands, gloves).
- **Desktop (`xl`):**
  - sidebar (logo, navigation, user) on the start side;
  - list in the middle;
  - detail panel on the end side for the selected item, holding the actions the phone shows in its bottom bar;
  - modals are centred dialogs, with the same closing rules as phone sheets.
- Panels that can hold a lot of content have their own scrolling.

## Phone ergonomics (one-handed use)

People hold the phone in one hand and tap with the thumb, which comfortably reaches the **lower two thirds** of the screen. The easiest spot is the **bottom centre**; the bottom corners are harder, the top corners are out of reach.

- **Navigation is a hybrid bottom bar:** 3–4 destinations chosen for the user's role plus **Menu**. Menu opens a bottom sheet with a grid of all sections (icon + label). No hamburger button, no drawer from the top or side.
  - Volunteer: Shift, Animals, Help, Menu. Staff: Home, Animals, Tasks, Meds, Menu. Vet: Meds, Medical, Animals, Menu.
- **On nested screens the bottom bar becomes an action bar:** Back on the start side, the screen's primary action as a wide button in the centre, More on the end side. More opens a bottom sheet with secondary actions (edit, change status, print…).
- **The top of the screen shows, it doesn't act:** title and key facts only, no buttons. The header collapses to one line with the title on scroll.
- **Search and filters sit at the bottom, in one query bar:** on list screens a single row just above the bottom bar holds the search field and a **Filter** button. No row of tabs or filter chips at the top of a list.
  - The search field contains only the search text, never filter chips.
  - The Filter button shows the number of applied filters ("Filter · 2") and switches to a filled accent style while any filter is active.
  - Filter opens a **light** bottom sheet (~60% height) with all filter groups as chips, counts on the chips ("Overdue · 2"), and **Reset** and **Show N** buttons at the bottom. Tapping outside closes it and keeps the selection.
  - Above the list, a one-line summary shows what is filtered: "Showing 2 of 9 · Overdue, Main shelter". Information only, not a control.
  - Important counts (e.g. "2 doses overdue") stay visible as a banner at the top of the content.
- **Sections inside one record** (e.g. medical record: Overview, Medications, Vaccines, Visits): a row of section chips directly above the action bar, so the bottom has two rows here. If the sections don't fit, a "…" chip opens a sheet with all of them. Swiping left/right on the content switches sections as a shortcut.
- **Modals are bottom sheets, fixed in place:**
  - they slide up and stay at a fixed height, half or full screen; they cannot be dragged or resized;
  - no sheet on top of a sheet: a second level replaces the content inside the same sheet;
  - there is always a Close / Cancel button at the bottom. Light sheets (menus, pickers, information, filters) also close by tapping outside. **Decision and form sheets close only through their buttons** (no tap outside, no Escape). Swipe-down to close is experimental and off by default.
- **Toasts appear at the bottom, above the bottom bar and above a sheet's buttons,** and never cover a control. Keep them short.
- **Undo instead of "Are you sure?":** a reversible action happens at once and shows "Dose recorded · Undo" for a few seconds. Confirmation dialogs are only for irreversible actions.
- **Important states are banners inside the page,** not toasts that disappear (for example an overdue dose).
- **Swipe on list rows** (e.g. mark a task done) only as a shortcut: the same action always has a visible button. Swipe direction mirrors in RTL.
- **Touch targets at least 44×44 px,** with enough space between them. When the keyboard is open, the form's action buttons stay visible above it.

## Colours

- Chakra built-in palettes only. Supported accents: **`gray` (default)**, `purple`, `teal`, `cyan`.
- Never use red, orange, yellow, green (status colours), pink (too close to red) or blue (merges with info messages) as the accent: **an accent must never match a status colour.**
- Status colours never change: red = danger / overdue, orange = warning / can't be done, yellow = low stock, green = done, blue = info.
- Components use colour roles (`colorPalette.*`, `bg`, `fg`, `border`), never raw colour values.
- Light, dark and system colour modes.

## i18n

- **No hard-coded UI text.** Every string comes from the translation files: XLIFF sources, converted to JSON for i18next at build. English is the source language.
- **ICU MessageFormat** for plurals (Ukrainian has 3 forms, Arabic 6), select and inline number/date formatting.
- **Languages:** `en` (`en-US`), `uk` (`uk-UA`), `ar` (Arabic, RTL, with Latin digits), and a pseudo-locale labelled "Pseudo (testing)". `uk` and `ar` are machine-translated and marked as needing review.
- **The pseudo-locale is generated from English** at build, never written by hand: accented letters, `[ ]` brackets, length-based padding (≤5 chars ×3, ≤10 ×2.2, ≤20 ×1.8, ≤50 ×1.5, longer ×1.3), placeholders left untouched. A missing closing `]` on screen means the string was truncated.
- **Numbers, dates and times always go through `Intl`.**
  - Digits are always Latin 0–9, Arabic included.
  - Time follows the locale's default (12-hour for `en-US`, "2:30 PM"); a user setting switches to 24-hour.
  - Decimal separators follow the locale.
- **Units:** the region decides what is displayed; values are always stored in metric. Weight shows `lb` and temperature `°F` for `en-US`, `kg` and `°C` elsewhere.
- **Doses are never converted and never formatted with `Intl` units.** `Intl` has no `milligram`, `microgram`, `IU` or `mg/kg` (it throws "Invalid unit argument"). Dose units are translation strings with the number as a placeholder, e.g. `{n} mg`; only the number goes through `Intl`.
- **Data is never translated:** animal names, cage codes, people's names, drug names and free text entered by users stay exactly as entered in every language.
- **Data inside a sentence is a placeholder**, never part of the translated text: `Good morning, {name}`, not `Good morning, Vlad`.
- **Every interpolated value is bidi-isolated** (FSI…PDI, like `<bdi>`), centrally in the i18n layer, not in each component. Otherwise a Latin name inside an Arabic sentence drags nearby numbers and punctuation into the wrong order.

## RTL

- **Logical properties only:** `ps`/`pe`, `ms`/`me`, `borderStartWidth`, `insetStart`, `textAlign="start"`. Never `left`/`right` for layout (enforced by lint).
- **Icons are direction-neutral. Nothing is mirrored for RTL.** No chevrons or arrows that imply a reading direction; rows and cards are clickable as a whole, without a trailing chevron.
  - **Only exception:** the in-app **Back** button is mirrored in RTL. New exceptions need the owner's approval; at most 1–3 in total.
- **Numeric expressions keep left-to-right order:** scores and fractions (`6 / 9`), ratios (`1:32`), numeric ranges (`3–5`) and numeric dates are LTR-isolated (LRI…PDI). In Arabic, `Intl` inserts an invisible RLM (U+200F) into numeric dates, which breaks the isolation (`11/2027` shows as `112027/`): strip RLM/LRM/ALM marks inside isolated numeric expressions.
- **Free text typed by users** (notes, comments, descriptions) is rendered with `dir="auto"`.
- **Charts** keep a left-to-right time axis (`dir="ltr"` on the chart).

## Fonts

- Stack: `'Inter Variable', 'Noto Sans Arabic', sans-serif`. Inter comes first so Latin, Cyrillic and digits stay consistent; Arabic letters fall through to Noto Sans Arabic.
- Fonts are bundled through `@fontsource` packages (no CDN), so the app works offline.

## Data

- Fictional **Example Animal Shelter**: 2 branches, ~40 animals, ~8 people, emails on `example.org`. The same animals appear everywhere (e.g. Max with the chicken allergy).
- The old Directus prototype is only a loose reference. Useful facts from it: task results are done / not needed / can't be done + comment; tasks link to animals and FAQs; prescriptions have dosage and an "in food" flag.

## Chakra tools

- **chakra-ui-builder:** for picking the right component, theming and charts. Its answers default to `base` / `md` responsive styles; adapt them to the breakpoints above.
- **chakra-ui-refactor:** review foundation code before calling it done (accessibility, responsiveness, API correctness, token usage, structure, maintainability); fix Critical issues.
- **Chakra MCP server** (`list_components`, `get_component_props`, `get_component_example`, `get_theme`): check props and examples instead of guessing, especially for compound components (`Drawer`, `Dialog`, `NativeSelect`, `Timeline`, `DataList`).
- **If a Chakra suggestion conflicts with these rules, these rules win.** Example: the builder may suggest a centred `Dialog` for a phone modal; here it is a bottom `Drawer` of fixed height.

## Reviewing a screen

- Check every changed screen on phone and desktop in English, the pseudo-locale and Arabic.
- **Report problems, don't silently fix them** when they come from the pseudo-locale or RTL (overflow, wrapping, truncation, clipped panels, actions pushed below the fold): list them and fix only what the owner asks for. Bugs in your own code are fixed.
- Checklist: no hard-coded strings; `Intl` for numbers, dates, times; data untranslated and isolated; numeric expressions LTR-isolated; logical properties only; no direction-implying icons except Back; phone ergonomics followed; accent is one of the four and no raw colours.
