# OpenShelters — clickable prototype plan

Status: decisions agreed 2026-12-22. Detailed plan (sitemap, routes, data model, milestones) to be written next.

## Idea

One coherent, multi-page, clickable prototype of the whole app ("high-fidelity mock"). No real logic or backend, but it looks and feels like a working app: menus navigate, modals open, data changes within the session.

- Purpose: show it in shelters, collect feedback from people who know the workflows (medical especially), change it often, live during meetings.
- The working method (sessions with tasks, feedback database, AI sorting, decision log, readiness scorecard, freeze by flow, two parallel tracks) is described in `docs/methodology.md`.
- **Whole app first, at low quality.** Unlike the methodology's default (one flow at a time), OpenShelters builds the shell and every v1 screen right away, even rough, so the whole app can be shown to new contacts. Then the quality of each screen is raised page by page.
- **Testing and freeze go flow by flow.** Sessions focus on one flow at a time; a flow that meets the readiness rules is frozen, hardened, gets its backend and a pilot, while the next flow is being tested. No single freeze date for the whole frontend.
- Version 1 target: about a year, kept compact.
- The prototype is the **base of the production frontend**, with two quality levels (see "Two quality levels"): the foundation is production quality from day one and carries over as is; screens are sketch quality, expected to change a lot (60–70% may be thrown away), and are hardened only at the freeze.

## Version 1 scope

- In: daily operations — shift, tasks, medication round, animals list and profile, medical record, board, FAQ, dashboard, intake.
- Adoption: only an "Adopted" status on the animal; the adoption process comes later.
- Foster program: a separate later version (needs its own role and coordination features).
- Offline mode: not in v1. The prototype is precached only so the demo opens without network.

## Decisions

- **Repository:** separate repo `openshelters-prototype`, AGPL v3, npm.
- **Stack:** Vite, React, TypeScript (strict), Chakra UI v3, React Router v7 (library mode), TanStack Query v5, React Hook Form + Zod, vite-plugin-pwa. Always the latest supported versions.
- **Data layer:** TanStack Query on top of a fake API with the same interface as the future real one; data comes from fixtures of a fictional shelter and lives in memory for the session, with a "reset demo" action. At freeze, only this layer is replaced by real calls to Symfony. Data model is designed fresh for the screens; the Directus prototype is only a loose reference.
- **Fictional shelter:** **Example Animal Shelter**, 2 branches, ~40 animals, ~8 people; emails on `example.org`. Same animals everywhere (e.g. Max with the chicken allergy).
- **Photos:** free-licensed photos from Unsplash (https://unsplash.com/license) and Pexels (https://www.pexels.com/license/).
- **Roles:** permission-based access; roles are permission presets: Volunteer, Staff, Manager, Administrator, Veterinarian. Foster shown as an inactive "coming later" role.
- **i18n:** the real pipeline from day one — i18next + ICU MessageFormat, XLIFF sources, XLIFF → JSON build step, pseudo-locale generated at build. Languages: English, Ukrainian, Arabic (RTL), pseudo-locale labelled "Pseudo (testing)". All four in the normal language selector. Ukrainian and Arabic machine-translated.
- **Time format:** 12-hour by default for en-US, user setting to switch to 24-hour. Locale/region-based defaults decided later.
- **Theme:** light / dark / system per user; accent palette chosen in settings (shelter admin sets it for everyone). Chakra built-in palettes. **Supported accents (decided 2026-12-22): gray (default — strict and functional), purple, teal, cyan.** Excluded: red, orange, yellow, green (they are status colours: danger, warning / can't be done, low stock, done), pink (too close to red), blue (merges with info messages). Rule: an accent never matches a status colour, so warnings stay clearly visible. Status colours are identical in every palette. Components use colour roles only, never raw colours.
- **Demo settings:** a regular, visible item in the app menu (not hidden), labelled as a concept feature: switch role, language, theme, palette, reset demo data. Plus a small "Concept" badge in the UI.
- **Feedback button:** on every screen, for people who open the link on their own. One form for all screens with a single text field and a screen-specific hint (hints live in the translation files: text changes only, no code). Name, role and organization are optional, asked once and remembered on the device. Auto-captured: screen, demo role, language, screen size, prototype version. Consent note, anonymous allowed. Submissions go to the private feedback database (see "Feedback storage").
- **Sessions:** about 45 minutes, task cards, as in the methodology. Task results are noted on a simple card (done alone / with help / not done, where they got stuck), or the screen and voice are recorded with the person's permission so nothing is missed while observing.
- **Layout:** phone and desktop worked on in parallel, one responsive app.
- **Hosting:** **Cloudflare Pages**, connected to the GitHub repository (code and CI stay on GitHub Actions). Every branch gets its own preview URL; deep links work without workarounds. Subdomain decided later.
- **Live edits at meetings:** laptop with Claude Code (remote); the edit goes to a branch, its Cloudflare Pages preview URL is ready in 1–2 minutes and shown on the phone. Merged only after the decision step.
- **Feedback storage:** one private **Cloudflare D1** database behind a small Cloudflare **Worker** holds all raw feedback: button submissions, session notes and task results. Tables: `people` (the only one with identities), `sessions`, `task_results`, `feedback` — fields as in the methodology's "Where feedback lives". Names, contacts and shelter names never go into the repository. The Worker only accepts new feedback (no public read endpoint); **Cloudflare Turnstile** keeps bots out; the form keeps the text in the browser until the Worker confirms it is saved. A weekly export goes to a second private place and is kept for 3 months. Chosen over Directus on the home server so feedback does not depend on that server being up.
- **Feedback hints:** the screen-specific hints of the feedback button live in the translation files (XLIFF), so adding a question is a text change only.
- **Feature request form:** separate from the screen feedback button, for things the app does not have yet (a new feature, a new section). A regular menu item ("Suggest a feature"), not tied to a screen. Fields: what is missing; what problem it would solve; how they handle it today (paper, another app, not at all); how often it comes up. Same optional name / role / organization as the feedback button, same consent note. Stored in the same D1 database (`feedback.source = request`), sorted by AI together with the rest and passed through the decision log and the v1 / later estimate.
- **Sessions:** in person or **remote** (video call, the person opens the prototype link on their own device and shares the screen).
- **Flow order:** follows who is available. Medical flows are tested once a vet or vet tech is found, manager flows once a manager is found, and so on.
- **Feedback in the repo:** only the AI synthesis and the decision log (accepted / rejected / later, with reason), both without identities: ID, role, shelter letter ("F-014, vet tech, shelter B"). A commit that changes a screen names the feedback IDs that caused it. AI groups feedback and estimates importance and target version; the owner reviews.
- **Versioning:** a version tag after each meeting (`v0.x`) plus `CHANGELOG.md`, to show "what changed since your feedback".
- **iPhone testing:** on borrowed iPhones (girlfriend, Walmart colleagues).

## App shell and mobile ergonomics

The parts present on (almost) every screen are designed carefully from the start, before the screens: they are part of the foundation and are hard to change later. **Sidebar, bottom navigation, header, bottom sheets / modals, action bar, toasts, the feedback and feature-request entry points, the demo settings entry.**

**One-handed use on the phone.** People usually hold the phone in one hand and tap with the thumb, which comfortably reaches the lower two thirds of the screen; the easiest spot is the bottom centre, the top corners are out of reach. Decided 2026-12-22 (full rules in `docs/ui-rules.md`, section "Phone ergonomics"):

- **Hybrid bottom bar** (chosen over "tabs only" and "menu sheet only"): 3–4 destinations for the user's role plus **Menu**, which opens a half-screen bottom sheet with a grid of all sections. No hamburger button, nothing to reach at the top.
- **On nested screens the bottom bar becomes an action bar:** Back (start), the screen's primary action as a wide button in the centre, More (end) with secondary actions in a bottom sheet.
- **The top of the screen shows, it doesn't act:** title and key facts; the header collapses to one line on scroll.
- **Search and filters in one bottom query bar** on list screens, above the bottom bar: search field + **Filter** button, no tabs or chips at the top. The search field holds only the search text. The Filter button shows the number of applied filters ("Filter · 2") and turns filled while active. It opens a **light** sheet (~60% height, tap outside keeps the selection) with all filters as chips with counts, plus Reset / Show N at the bottom. A one-line summary above the list says what is filtered ("Showing 2 of 9 · Overdue, Main shelter"); important counts stay as banners at the top.
- **Sections inside one record** (e.g. medical record): a row of section chips right above the action bar — two rows at the bottom here, accepted because switching sections is frequent. "…" opens all sections in a sheet; swiping left/right switches sections as a shortcut.
- These rules are for the **phone**; the tablet and desktop are below.
- **Modals are bottom sheets fixed at half or full height** — not draggable, never a sheet on top of a sheet. Always a Close / Cancel button at the bottom. Light sheets also close by tapping outside; decision and form sheets close only through their buttons. Swipe-down to close is experimental and off by default.
- **Toasts at the bottom, above the bottom bar and sheet buttons,** never covering a control. **Undo instead of "Are you sure?"** for reversible actions. Important states are **banners inside the page**, not toasts.
- **Swipe on list rows** only as a shortcut next to a visible button.
- **Touch targets at least 44×44 px;** form actions stay visible above the keyboard.

**Breakpoints and sizes (decided 2026-12-22).** Chakra's standard tokens: phone below `md` (<768 px), tablet `md`–`xl` (768–1279 px, includes landscape iPads), desktop from `xl` (≥1280 px). **Layout follows width; control size follows the input:** the phone always uses touch sizes; tablet and desktop use compact sizes with a mouse or touchpad (`pointer: fine`) and touch sizes (44–48 px) with a finger (`pointer: coarse`). Sizes don't switch on every tap; a "touch-friendly sizes: auto / on / off" setting can come later. Desktop and tablet work with a finger too (nothing hover-only or right-click-only). On wide screens (21:9) text and forms get a max width. Side effect accepted: a heavily scaled laptop (e.g. 1366 px at 125%) gets the tablet layout, with normal-sized buttons.

**Tablet** (held with two hands, or on a table / wall, so "everything at the bottom" does not apply): navigation rail with icons and labels on the start side, items centred vertically, Menu at its end; tabs, search and filters at the top as on the desktop; centred dialogs of limited width; list full width with details as their own page; toasts at the bottom centre; ~48 px targets. How shelters actually use tablets is unknown yet (the owner's shelters had none) — check during sessions.

On the desktop the usual layout stays: sidebar on the start side, list in the middle, detail panel on the end side; modals are centered dialogs with the same closing rules. The earlier mockups still put Back, Edit and More in a top bar on the phone; the prototype moves them down.

## Two quality levels

**Foundation — production quality, tested, carries over to the real frontend.** Changes rarely.
- Theme and palettes, the i18n pipeline (XLIFF, ICU, pseudo-locale)
- App shell: sidebar, bottom nav, header, routing, bottom sheets, action bar, toasts (see "App shell and mobile ergonomics")
- Shared components: cards, lists, status badges, bottom sheets / modals, date and unit formatting
- Fake API interface (the layer swapped for real calls at the freeze), demo panel
- Tests: unit and component tests (Testing Library) from the start

**Screens — sketch quality, change often.**
- Assembled from foundation components; no tests and no polishing
- Easy to change or throw away because the complexity lives in the foundation
- Forms are visual only; full Zod validation comes at the freeze

**Always on, for all code (cheap):**
- TypeScript strict; ESLint with React hooks and jsx-a11y rules, a ban on physical CSS properties (`left`/`right`) and raw colours
- Translation checks: all keys present, placeholders match across languages
- Playwright smoke test: every route opens without errors, plus screenshots in the four languages (pseudo-locale and RTL check)

**Deferred to each flow's freeze ("hardening" stage, flow by flow):**
- Screen tests, **mutation testing with Stryker**, **Lighthouse CI** thresholds, **axe** accessibility checks as a gate
- Regular independent review by a separate agent and a frontend friend; until then, an occasional `chakra-ui-refactor` pass over the foundation
- The flow's screens are cleaned up, tested and reviewed before they become the real frontend

## Quality safeguards (the owner is not a frontend expert)

- Boring, standard architecture that follows the docs of React and every library used; no custom one-off frameworks.
- Tests test what the user sees (Testing Library), red-first when fixing bugs, coverage as a signal only; mutation testing (Stryker) proves the tests catch breakage — applied to the foundation now and to screens at the freeze.
- Independent review: a separate agent that did not write the code, the Chakra `chakra-ui-refactor` skill, and a frontend friend — mostly at the freeze.

## Setup checklist (before the first commit)

- [ ] Create the `openshelters-prototype` repository on GitHub
- [ ] Install Chakra UI Claude Code skills: **chakra-ui-builder** and **chakra-ui-refactor** (`npx skills add https://github.com/chakra-ui/chakra-ui/tree/main/skills/<skill>`; docs: https://www.chakra-ui.com/docs/get-started/ai/skills)
- [ ] Check that the **Chakra UI MCP server** is installed and working on this machine (set up long ago, may be missing on the current system); install with `claude mcp add chakra-ui -- npx -y @chakra-ui/react-mcp` (docs: https://www.chakra-ui.com/docs/get-started/ai/mcp-server)
- [ ] Add `CLAUDE.md` and `docs/` (this plan, the methodology, `docs/ui-rules.md` with the UI rules)
- [ ] Create the Cloudflare Pages project connected to the GitHub repository (production branch + branch previews)
- [ ] Before the first shelter session: create the D1 database and the feedback Worker, set up the weekly export

## Open questions

- Where the weekly export of the feedback database is kept
- Scenario mode (guided tasks) — not needed for now; task cards do the job
- Subdomain for the demo
- How to split the methodology into a general file and an OpenShelters adaptation file
