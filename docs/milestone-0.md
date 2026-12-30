# Milestone 0: skeleton and delivery pipeline

**Goal:** an almost empty app in which every part of the pipeline already works from start to end, so that later milestones only add screens. **No real screens and no app shell yet**; the shell is milestone 1.

First read `CLAUDE.md` and `docs/ui_rules.md`. This file lists only the tasks; for rules it links to `docs/ui_rules.md` instead of repeating them. Ask the owner before you do anything that is not listed here. Explain new frontend terms simply.

## Tasks

1. **Create the project:** a Vite + React + TypeScript (strict) app in the root of the repository, with npm. Keep the existing `LICENSE` (AGPL v3), `CLAUDE.md` and `docs/`.
2. **Dependencies** (latest supported versions; check the current documentation of each package):
   - Chakra UI v3 and what its Vite setup guide requires; fonts from `@fontsource-variable/inter` and `@fontsource/noto-sans-arabic` (see `docs/ui_rules.md` → Fonts);
   - React Router v8 (data mode, no server rendering); import from `react-router` and `react-router/dom`, not `react-router-dom`; check its minimum Node and React versions; TanStack Query v5, React Hook Form, Zod, `@hookform/resolvers`;
   - i18next, react-i18next, ICU support for i18next;
   - `vite-plugin-pwa`; an icon set with icons that have no direction (for example `lucide-react`);
   - `wrangler` (the Cloudflare command-line tool) as a dev dependency, so that its version is fixed; see Deployment below.
3. **Quality tools:**
   - ESLint (flat config) with TypeScript, React hooks and `jsx-a11y` rules, and a rule that **bans physical direction properties** in style props and CSS (`left`, `right`, `ml`, `mr`, `pl`, `pr`, `marginLeft`, `paddingRight`, `textAlign="left"` and similar) and raw colour values in components;
   - Prettier;
   - Vitest + Testing Library (jsdom);
   - Playwright with one **smoke test**: open every route in `en`, `ar` and the pseudo-locale at 390×844 and 1280×800; fail when the console shows errors; save the screenshots as artifacts;
   - npm scripts: `dev`, `build`, `preview`, `typecheck`, `lint`, `format`, `test`, `e2e`.
4. **Theme:** a Chakra system with the font stack; accent colours and colour modes as in `docs/ui_rules.md` → Colours (set up the colour mode as the Chakra documentation describes). A custom condition for `pointer: coarse` (touch sizes), ready for later use.
5. **i18n pipeline** (foundation, with tests):
   - English source strings in XLIFF (`src/locales/en/common.xlf`); `uk` and `ar` XLIFF files machine-translated and marked `state="needs-review-translation"`;
   - a build step (and a watch step in development) that converts XLIFF to JSON for i18next; before you write a converter, check if a maintained library already does it;
   - the pseudo-locale, generated from English during the build, as `docs/ui_rules.md` → i18n describes;
   - ICU MessageFormat turned on; one example string with plurals that proves that the Arabic plural forms (6 forms) work;
   - direction isolation of values in strings, in one central place (`docs/ui_rules.md` → i18n);
   - `<html lang dir>` set from the active language; the language saved on the device; the language selector shows all four languages;
   - a check script: every key exists in every language, and the placeholders are the same.
6. **Routing:** React Router v8 in data mode (`createBrowserRouter` + `RouterProvider`) with two placeholder routes (for example `/` and `/settings`) and a "not found" route, to prove that direct links work after deployment.
7. **Placeholder page:** a small page with translated strings: a greeting, the language selector, switches for the colour mode and the accent colour, one number, date and time formatted with `Intl` in the active locale, and one `Alert` for each status colour next to a button in the accent colour. It proves that the theme, i18n, RTL and colours work together.
8. **PWA:** a manifest (name, short name, icons from a placeholder SVG, standalone display) and precaching of the built app, so that it opens without a network; the viewport meta tag with `viewport-fit=cover`.
9. **CI (GitHub Actions):** on push and on pull request: install, typecheck, lint, translation check, unit tests, build, Playwright smoke test (upload the screenshots). Cache npm.
10. **Documents:** `README.md` (what it is, how to run it, how to deploy it), an empty `CHANGELOG.md`; no tags yet.

## Deployment (the owner connects Cloudflare Workers in its dashboard)

The app is hosted on Cloudflare Workers as static assets, without a Worker script. Add `wrangler.jsonc` in the root with `name`, `compatibility_date`, `assets.directory` set to `./dist/` and `assets.not_found_handling` set to `single-page-application`, so that direct links open the app. The name of the Worker in the dashboard must be the same as `name` in this file, or the build fails.

In the dashboard: build command `npm run build`, deploy command `npx wrangler deploy`, production branch `main`, and preview builds turned on for other branches. Preview URLs are public by default.

Make sure that the build works in a clean environment, without globally installed tools. After the first deployment, check that a direct link such as `/settings` opens, that a push to a branch gets its own preview URL, and that the app can be installed on a phone.

## Definition of done

- CI passes on a pull request.
- The preview URL opens on a phone; the app can be installed and opens without a network after the first visit.
- Arabic changes the layout to RTL; the pseudo-locale shows `[…]` strings without cut text on the placeholder page; numbers use Latin digits; time is 12-hour in `en-US`.
- A short report to the owner: what was set up, what to check, open questions.
