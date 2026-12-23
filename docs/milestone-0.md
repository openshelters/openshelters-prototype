# Milestone 0 — skeleton and delivery pipeline

**Goal:** an almost empty app that already has every piece of the pipeline working end to end, so later milestones only add screens. **No real screens, no app shell yet** (the shell is milestone 1, after the detailed plan).

Read `CLAUDE.md` and `docs/prototype-plan.md` first. Ask the owner before anything not listed here. Explain new frontend terms simply.

## Tasks

1. **Scaffold** a Vite + React + TypeScript (strict) app in the repo root with npm. Keep the existing `LICENSE` (AGPL v3), `CLAUDE.md` and `docs/`.
2. **Dependencies (latest supported versions; check each package's current docs):**
   - Chakra UI v3 and what its Vite setup guide requires; fonts via `@fontsource-variable/inter` and `@fontsource/noto-sans-arabic` (stack `'Inter Variable', 'Noto Sans Arabic', sans-serif`, no CDN);
   - React Router v7 (library mode), TanStack Query v5, React Hook Form, Zod, `@hookform/resolvers`;
   - i18next, react-i18next, ICU support for i18next;
   - `vite-plugin-pwa`; an icon set with direction-neutral icons (e.g. `lucide-react`).
3. **Quality tooling:**
   - ESLint flat config with TypeScript, React hooks and `jsx-a11y` rules, plus a rule that **forbids physical direction props** in style props and CSS (`left`, `right`, `ml`, `mr`, `pl`, `pr`, `marginLeft`, `paddingRight`, `textAlign="left"`, etc.) and raw colour values in components;
   - Prettier;
   - Vitest + Testing Library (jsdom);
   - Playwright with one **smoke test**: open every route in `en`, `uk`, `ar`, pseudo at 390×844 and 1280×800, fail on console errors, save screenshots as artifacts;
   - npm scripts: `dev`, `build`, `preview`, `typecheck`, `lint`, `format`, `test`, `e2e`.
4. **Theme:** Chakra system with the font stack; accent palettes limited to `gray` (default), `purple`, `teal`, `cyan`; light / dark / system colour mode as the Chakra docs describe. A custom condition for `pointer: coarse` (touch sizes) ready for later use.
5. **i18n pipeline (foundation — with tests):**
   - English source strings in XLIFF (`src/locales/en/common.xlf`); `uk` and `ar` XLIFF files machine-translated, marked `state="needs-review-translation"`;
   - a build step (and dev watch) converting XLIFF → JSON for i18next; check that a maintained library exists for the conversion before writing one;
   - pseudo-locale generated from English at build: accented letters, `[ ]` brackets, length-based padding (≤5 chars ×3, ≤10 ×2.2, ≤20 ×1.8, ≤50 ×1.5, else ×1.3), placeholders left untouched;
   - ICU MessageFormat enabled; one plural example string to prove Ukrainian (3 forms) and Arabic (6 forms) work;
   - interpolated values bidi-isolated centrally (FSI…PDI), not in each component;
   - `<html lang dir>` set from the active language; language stored on the device; selector shows all four languages, pseudo labelled "Pseudo (testing)";
   - a check script: all keys present in every language, placeholders match.
6. **Routing:** React Router v7 with two placeholder routes (e.g. `/` and `/settings`) and a not-found route, to prove deep links work after deploy.
7. **Placeholder page:** a minimal page using translated strings: greeting, the language selector, colour mode and accent switchers, one number/date/time formatted through `Intl` in the active locale, and one `Alert` per status colour next to an accent button. This proves theme, i18n, RTL and colours together.
8. **PWA:** manifest (name, short name, icons from a placeholder SVG, standalone display), precaching of the built app so it opens without network; viewport meta with `viewport-fit=cover`.
9. **CI (GitHub Actions):** on push and pull request: install, typecheck, lint, translation check, unit tests, build, Playwright smoke test (upload screenshots). Cache npm.
10. **Docs:** `README.md` (what it is, how to run, how to deploy), empty `CHANGELOG.md`, tag nothing yet.

## Deployment (the owner connects Cloudflare Pages in the dashboard)

Build command `npm run build`, output directory `dist`, production branch `main`. Make sure the build works in a clean environment (no global tools). After the first deploy, check that a deep link such as `/settings` opens directly, that a branch push gets its own preview URL, and that the app installs on a phone.

## Definition of done

- CI is green on a pull request.
- The preview URL opens on a phone; the app can be installed and opens offline after the first visit.
- Switching to Arabic flips the layout to RTL; the pseudo-locale shows `[…]` strings with no truncation on the placeholder page; numbers use Latin digits; time is 12-hour in `en-US`.
- `chakra-ui-refactor` review of the theme and i18n code done; Critical issues fixed.
- A short report to the owner: what was set up, what to check, open questions.
