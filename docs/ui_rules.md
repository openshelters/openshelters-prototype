# UI rules: OpenShelters prototype

The rules that every screen and component follows. This file is the only place for UI rules; other files link to it. This file has two identical copies: `ui/ui_rules.md` in the claude.ai project and `docs/ui_rules.md` in the prototype repository. After you change one copy, copy the whole file to the other place. Last updated on 2026-12-30.

## Breakpoints and sizes

- **Breakpoints (standard Chakra tokens):** phone below `md` (less than 768 px); tablet from `md` to `xl` (768–1279 px, including iPads in landscape, about 1180–1194 px); desktop from `xl` (1280 px and more).
- **One responsive app.** One component works for every size. Use Chakra responsive values (`{ base: …, md: …, xl: … }`) and `hideFrom` / `hideBelow`. Never imitate a layout with a "mobile" prop.
- **The width decides the layout; the input device decides the size of controls.**
  - The phone layout always uses touch sizes (at least 44×44 px).
  - On a tablet or desktop, the size depends on the main pointer: normal compact sizes for a mouse or touchpad (`pointer: fine`), 44–48 px for a finger (`pointer: coarse`, a custom condition in the theme).
  - Sizes do not change on every tap, because controls would move under the finger. A setting "touch-friendly sizes: auto / on / off" can come later.
  - Accepted side effect: a laptop with large scaling (for example 1366 px at 125%) gets the tablet layout, with normal-sized controls.
- **Tablets and desktops also work with a finger:** no action is available only on hover or only by right-click.
- **Wide screens (for example 21:9):** text and forms never use the full width. Text columns and forms have a maximum width; the extra space goes to the list and the detail panel.
- The viewport meta tag includes `viewport-fit=cover`. Bottom bars use `env(safe-area-inset-bottom)` for the home indicator.

## Layouts

- **Phone (`base`):** the page content and the bottom bar from "Phone ergonomics".
- **Tablet (`md`–`xl`):** people usually hold it with two hands (the thumbs reach the side edges at the middle) or put it on a table or a wall. So the phone rule "everything at the bottom" does not apply.
  - A navigation rail with icons and labels at the start side; the items are centred vertically. Menu at the end of the rail opens a panel with all sections.
  - Tabs, search and filters at the top, as on the desktop.
  - Dialogs are centred and have a limited width. They close by the same rules as phone sheets.
  - On nested screens, Back, the main action and More are in the header: Back at the start side, the actions at the end side.
  - The list uses the full width; details open as a separate page, because two panels do not fit below 1280 px.
  - Toasts at the bottom centre, with a limited width. Targets about 48 px (wet hands, gloves).
- **Desktop (`xl`):**
  - sidebar (logo, navigation, user) at the start side;
  - list in the middle;
  - detail panel at the end side for the selected item. It has the actions that the phone shows in its bottom bar;
  - dialogs are centred and close by the same rules as phone sheets.
- A panel that can have a lot of content scrolls on its own.

## Phone ergonomics (use with one hand)

People hold the phone in one hand and tap with the thumb. The thumb reaches the **lower two thirds** of the screen easily. The easiest place is the **bottom centre**. The bottom corners are harder, and the top corners are out of reach.

- **Navigation is a combined bottom bar** (chosen instead of "tabs only" or "menu sheet only"): 3–4 sections for the user's role and **Menu**. Menu opens a bottom sheet with a grid of all sections (icon and label). There is no "hamburger" button and no panel that slides from the top or side.
  - Volunteer: Tasks, Animals, Help, Menu. Staff: Home, Animals, Tasks, Meds, Menu. Veterinarian: Meds, Medical, Animals, Menu.
  - On Android, the bottom bar is hidden while the keyboard is open, so that the list has more space. The search stays directly above the keyboard.
- **On nested screens, the bottom bar becomes an action bar:** Back at the start side, the main action of the screen as a wide button in the centre, More at the end side. More opens a bottom sheet with other actions (edit, change status, print…).
- **The top of the screen shows information; it has no controls:** only the title and key facts, no buttons. When the user scrolls, the header becomes one line with the title.
- **Search and filters are at the bottom, in one query bar:** on list screens, one row above the bottom bar has the search field and a **Filter** button. There are no tabs or filter chips at the top of a list.
  - The search field contains only the search text, never filter chips.
  - The Filter button shows the number of active filters ("Filter · 2") and is filled with the accent colour while a filter is active.
  - Filter opens a **light** bottom sheet (about 60% of the height) with all filter groups as chips, with counts on the chips ("Overdue · 2"), **Reset** next to the title, and **Close** and **Show N** buttons at the bottom. A filter works at once, so every way to close the sheet keeps the selection.
  - Above the list, one line shows what is filtered: "Showing 2 of 9 · Overdue, Main shelter". It is information, not a control.
  - Important counts (for example "2 doses overdue") stay visible as a banner at the top of the content.
- **Sections of one record** (for example the medical record: Overview, Medications, Vaccines, Visits): a row of section chips directly above the action bar, so there are two rows at the bottom here. If the sections do not fit, a "…" chip opens a sheet with all sections.
- **Dialogs are bottom sheets with a fixed height:**
  - they slide up and stay at one of two heights, about 60% or full; the user cannot change their size;
  - a sheet never opens on top of another sheet: a second level replaces the content of the same sheet;
  - there is always a Close or Cancel button at the bottom. Light sheets (menus, pickers, information, filters) also close with a tap outside and, on a phone, with a swipe down. **Sheets with a decision or a form close only with their buttons** (not with a tap outside, not with a swipe, not with Escape). The Back button or gesture of Android also closes them, so that the user does not leave the page by accident; a form keeps the typed text;
  - when the content of a light sheet scrolls, the swipe is off, because the same movement scrolls the content. A small handle at the top of the sheet is visible only while the swipe works.
- **Toasts appear at the bottom, above the bottom bar and above the buttons of a sheet.** They never cover a control. Keep them short.
- **A button in a toast (for example Undo) is inactive for the first 500–700 ms,** so that a tap meant for the screen below does not press it. The change from inactive to active is visible and smooth, for example a circle that fills next to the action word or an animation of the button; the exact effect is chosen in tests. A touch that started before the toast appeared never presses the button. The time to press Undo starts after this delay.
- **Undo instead of "Are you sure?":** a reversible action happens at once and shows "Dose recorded · Undo" for a few seconds. Confirmation dialogs are only for actions that cannot be undone.
- **Important states are banners in the page,** not toasts that disappear (for example an overdue dose).
- **A swipe on a list row** (for example to mark a task as done) is only a shortcut: the same action always has a visible button. In RTL, the swipe direction is mirrored.
- **Touch targets are at least 44×44 px,** with enough space between them. When the keyboard is open, the form buttons stay visible above it.
- **Forms keep the typed text on the device until the server confirms that it is saved.** If sending fails (for example, without a network), the form says that the data was not sent, and the text is still there when the user opens the form again. Every form that keeps its text has a **Reset** button that empties it, away from the main button; it acts at once and offers Undo.

## Colours

- Only the built-in Chakra palettes. Allowed accent colours: **`gray` (default)**, `purple`, `teal`, `cyan`.
- Never use red, orange, yellow or green (status colours), pink (too close to red) or blue (too close to information messages) as the accent: **the accent colour must never be the same as a status colour.**
- Status colours show a level, not a feature: red = danger, someone can be harmed; orange = urgent, act now; yellow = attention, not urgent; green = done; blue = information. Each feature decides in its own file which level its states have.
- Labels for danger, urgent and attention are filled (variant "solid"). The theme sets their shades for the light and dark mode.
- Every status has its own icon, so that the colour is never the only difference.
- Components use colour roles (`colorPalette.*`, `bg`, `fg`, `border`), never raw colour values.
- **One page background on every screen:** light grey (`bg.subtle`) in the light mode, `bg` in the dark mode. Content stands on it in cards (`bg.panel`).
- **Colour mode:** three options: Auto (follows the device; the default), Light and Dark.

## i18n

- **No UI text in the code.** Every string comes from the translation files: XLIFF sources, converted to JSON for i18next during the build. English is the source language.
- **All English UI text is plain English, written for non-native speakers too:** avoid idioms, phrasal verbs and unexplained abbreviations. Keep exact medical terms and explain them where volunteers see them.
- **ICU MessageFormat** for plurals (Ukrainian has 3 forms, Arabic has 6), select, and numbers and dates inside strings.
- **Languages:** `en` (`en-US`), `uk` (`uk-UA`), `ar` (Arabic, RTL, with Latin digits), and a pseudo-locale with the label "Pseudo (testing)". `uk` and `ar` are machine-translated and marked as "needs review". `uk` is for the owner to read the app in Ukrainian; it is not used in tests.
- **While the app is being built, `uk` and `ar` may be incomplete or outdated:** a missing text is shown in English. Before the app is shown to people, all translations are updated and `npm run i18n:check -- --strict` must pass.
- **The pseudo-locale is generated from English** by a script during the build, not by AI and never by hand. The script changes only the text and keeps the ICU syntax and placeholders unchanged. It replaces letters with accented letters, adds `[ ]` brackets and makes each string longer, depending on its length: up to 5 characters ×3, up to 10 ×2.2, up to 20 ×1.8, up to 50 ×1.5, longer ×1.3. Short strings grow most, because short strings (buttons, labels) also grow most in real translations. If the closing `]` is missing on the screen, the string is cut.
- **Numbers, dates and times always go through `Intl`.**
  - Digits are always Latin 0–9, also in Arabic.
  - The time format follows the region (12-hour for the US, "2:30 PM"; 24-hour in most other regions).
  - Decimal separators follow the locale.
- **Region:** the shelter administrator chooses the region of the shelter. It sets the defaults for the time format, units, date order and first day of the week. Each user can change the time format and the units for themselves.
- **Units:** values are always stored in metric units; the region or the user setting decides what is shown. For the US, weight is in `lb` and temperature in `°F`; for other regions, `kg` and `°C`.
- **Doses are never converted and never formatted with `Intl` units.** `Intl` has no `milligram`, `microgram`, `IU` or `mg/kg` (it throws "Invalid unit argument"). Dose units are translation strings with the number as a placeholder, for example `{n} mg`; only the number goes through `Intl`.
- **Data is never translated:** animal names, cage codes, names of people, names of drugs and text that users type stay exactly as they were entered, in every language.
- **Data in a sentence is a placeholder,** never part of the translated text: `Good morning, {name}`, not `Good morning, Vlad`.
- **Every value in a translated string is isolated by direction** (FSI…PDI, the same as `<bdi>`). This happens in one central place in the i18n layer, not in each component. Without it, a Latin name in an Arabic sentence moves the numbers and punctuation near it into the wrong order.

## RTL

- **Only logical properties:** `ps`/`pe`, `ms`/`me`, `borderStartWidth`, `insetStart`, `textAlign="start"`. Never `left`/`right` for layout (the linter checks this).
- **Icons have no direction. Nothing is mirrored for RTL.** No chevrons or arrows that show a reading direction. Rows and cards are clickable as a whole, without a chevron at the end.
  - **The only exception:** the in-app **Back** button is mirrored in RTL. New exceptions need the owner's approval; at most 1–3 in total.
- **Numeric expressions keep the left-to-right order:** scores and fractions (`6 / 9`), ratios (`1:32`), numeric ranges (`3–5`) and numeric dates are isolated as LTR (LRI…PDI). In Arabic, `Intl` adds an invisible RLM mark (U+200F) to numeric dates. It breaks the isolation (`11/2027` is shown as `112027/`), so remove RLM, LRM and ALM marks inside isolated numeric expressions.
- **Text that users type** (notes, comments, descriptions) is shown with `dir="auto"`.
- **Charts** keep a left-to-right time axis (`dir="ltr"` on the chart).

## Fonts

- Font stack: `'Inter Variable', 'Noto Sans Arabic', sans-serif`. Inter is first, so that Latin and Cyrillic letters and digits look the same everywhere; Arabic letters use Noto Sans Arabic.
- The fonts come from `@fontsource` packages (no CDN), so the app works without a network.

## Suggestions from Chakra tools

- **If a suggestion from Chakra (skills, MCP server, examples in the documentation) does not agree with these rules, these rules win.** Example: the builder skill can suggest a centred `Dialog` for a phone dialog; here it is a bottom `Drawer` with a fixed height. Chakra examples use `base` / `md` responsive styles by default; change them to the breakpoints above. When a Chakra suggestion conflicts with these rules, follow the rules and tell the owner: in Claude Code, list the conflict in the summary of the task; in a chat, say it in the reply.

## Checking a screen

- Beauty is as important as function. Before you show a screen or a sketch, look at its phone, tablet and desktop versions and fix what looks careless in each: elements on one grid, equal spacing, clear groups, good proportions, no large empty areas.
- Sketch mode, until the owner approves the look: English only, light theme, no tests. It must still look polished on a phone, a tablet and a desktop.
- Full mode, after the approval and before the merge: check every changed screen in English, in the pseudo-locale and in Arabic, in light and dark theme, and run all the tests.
- **Problems from the pseudo-locale or RTL** (overflow, wrapping, cut text, cut panels, actions moved below the first screen): in the foundation, fix them at once if your task changes that component, because they repeat on every screen; otherwise list them first in your reply. On draft screens, list them and fix only what the owner asks for. Errors in your own code are always fixed.
- Checklist: no UI text in the code; `Intl` for numbers, dates and times; data not translated and isolated; numeric expressions isolated as LTR; only logical properties; no icons with a direction except Back; phone ergonomics followed; the accent is one of the four colours; no raw colour values.
