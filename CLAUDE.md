# CLAUDE.md — OpenShelters prototype

## What this repository is

A clickable, multi-page prototype of **OpenShelters**, an open-source (AGPL v3) PWA for animal shelter staff and volunteers. It has no real backend: it looks and behaves like the real app (navigation, sheets, data that changes within a session), so it can be shown in shelters to collect feedback. It is also the **base of the future production frontend**.

Read before any work:

1. `docs/prototype-plan.md` — decisions, scope, stack, ergonomics, quality levels. **The source of truth for this repo.**
2. `docs/ui-rules.md` — UI rules: layout, phone ergonomics, i18n, RTL, colours.
3. `docs/methodology.md` — how the prototype is used with users (sessions, feedback, freeze by flow).
4. The current milestone file in `docs/` (e.g. `docs/milestone-0.md`).

## Working with the owner

- The owner is a senior backend developer (PHP / Symfony), **not a frontend expert**. Explain frontend terms simply the first time they appear. Be a senior collaborator: point out a better approach when there is one.
- **Ask before doing anything that was not requested.** Do the requested task; propose extras, don't do them.
- **Commit and push only when asked.** Use Conventional Commits. Work on a branch, never commit directly to `main` unless asked.
- Messages are often voice-dictated and may contain transcription errors (e.g. "Xleaf" = XLIFF). Interpret sensibly; ask if unclear.
- Keep replies short: what was done, what to check, what is open.

## Stack and versions

Vite, React, TypeScript (strict), Chakra UI v3, React Router v7 (library mode, no server rendering), TanStack Query v5, React Hook Form + Zod, i18next + react-i18next + ICU, vite-plugin-pwa, Vitest + Testing Library, Playwright, ESLint (flat config) + Prettier. npm.

**Always the latest supported versions.** Check the current version and its docs before using an API; do not rely on memory for library APIs.

## Architecture rules

- **Boring and standard.** Follow the official docs of React and of each library. No custom mini-frameworks, no clever abstractions that need their own documentation. Prefer a library's documented pattern over a hand-made one.
- **Two quality levels** (details in the plan):
  - **Foundation** — theme, i18n pipeline, app shell (sidebar, bottom bar, header, sheets, action bar, toasts), shared components, formatting helpers, fake API, demo settings, feedback entry points. Production quality, with tests.
  - **Screens** — sketch quality, assembled from foundation components, no tests, change often.
- **Fake API:** screens talk to data only through TanStack Query hooks over a fake API module with the same interface the real Symfony API will have. Fixtures describe the fictional **Example Animal Shelter** (emails on `example.org`). Data lives in memory per session; "reset demo" restores the fixtures.
- **Data model** is designed for the screens. The old Directus prototype is only a loose reference.

## UI rules (summary — full text in `docs/ui-rules.md`)

- **Breakpoints:** phone < `md` (768), tablet `md`–`xl`, desktop ≥ `xl` (1280). Layout follows width; control size follows the input (`pointer: coarse` → touch sizes); the phone always uses touch sizes.
- **Phone ergonomics:** hybrid bottom bar (role-specific destinations + Menu sheet); action bar on nested screens (Back · wide primary action · More); nothing interactive at the top; search + Filter in one bottom query bar; bottom sheets fixed at half/full height, Close at the bottom, decision sheets close only via buttons; toasts above the bottom bar; Undo instead of confirmations.
- **i18n:** no hard-coded UI strings. Sources in XLIFF, converted to JSON at build; ICU MessageFormat; pseudo-locale generated from English. Languages: `en`, `uk`, `ar` (RTL), pseudo ("Pseudo (testing)"). Numbers, dates, times and units through `Intl`; Latin digits everywhere; 12-hour time by default for `en-US` with a user setting for 24-hour; weight/temperature by region (stored metric); doses never converted and never via `Intl` units. Data (names, codes, drug names, free text) is never translated: it enters strings as placeholders and is bidi-isolated centrally.
- **RTL:** logical properties only (lint-enforced); direction-neutral icons, the in-app Back is the only mirrored icon; numeric expressions LTR-isolated; free text `dir="auto"`.
- **Colours:** Chakra built-in palettes; accents `gray` (default), `purple`, `teal`, `cyan` only; status colours never change; components use colour roles, never raw colours.

## Chakra tools

- Use the **chakra-ui-builder** skill to pick components and theme correctly (adapt its `md` defaults to our breakpoints).
- Run the **chakra-ui-refactor** skill as a review on foundation code before calling it done; fix Critical issues.
- Use the **Chakra UI MCP server** (`get_component_props`, `get_component_example`, `get_theme`) instead of guessing props.
- If a Chakra suggestion conflicts with the rules above, the rules win.

## Checks before saying "done"

`npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, and the Playwright smoke test must pass. For UI changes, look at the screenshots in all four languages (pseudo-locale for overflow, Arabic for RTL) and report problems instead of hiding them.
