# CLAUDE.md: OpenShelters prototype

## What this repository is

A clickable prototype of **OpenShelters**, an open-source (AGPL v3) PWA for animal shelter staff and volunteers. It has no real backend, but it looks and behaves like the real app: navigation works, sheets open, and data changes during a session. It is shown in shelters to collect feedback. It is also the **base of the future production frontend**.

This file says how to work in this repository and lists the project decisions that matter for the code. The full project plan is kept outside this repository; if something here is unclear or missing, ask the owner.

Read before any work:

1. `docs/ui_rules.md`: all UI rules (layouts, phone ergonomics, colours, i18n, RTL, fonts, checking a screen).
2. `docs/prototype_methodology.md`: how the prototype is used with users; `docs/prototype_methodology_adaptation.md`: the rules of this project that add to it.
3. The current milestone file in `docs/` (for example `docs/milestone-0.md`).

Do not copy rules between these files; link to the one place instead.

## Working with the owner

- The owner is a senior backend developer (PHP / Symfony), **not a frontend expert**. Explain frontend terms simply the first time you use them. Act as a senior colleague: if there is a better way, say so.
- **Ask before you do anything that was not requested.** Do the requested task; propose extra work, do not do it.
- **Commit and push only when the owner asks.** Use Conventional Commits. Work in a branch; never commit directly to `main` unless the owner asks.
- A commit that changes a screen because of user feedback names the feedback IDs (for example `F-014`).
- The owner often dictates messages by voice, so they can contain recognition errors (for example "Xleaf" = XLIFF). Read them by their likely meaning; ask when the meaning is unclear.
- Keep replies short: what was done, what to check, what is still open.
- Everything in the repository is in English: code, comments, documents, commit messages, branch names and pull requests, whatever language the owner writes in. The only exception is the translation files.
- Write documents in plain English that translates well: no idioms, short sentences, one term for one idea.

## Stack and versions

Vite, React, TypeScript (strict), Chakra UI v3, React Router v8 (data mode, no server rendering), TanStack Query v5, React Hook Form + Zod, i18next + react-i18next + ICU, vite-plugin-pwa, Vitest + Testing Library, Playwright, ESLint (flat config) + Prettier. npm.

**Always use the latest supported versions.** Check the current version and its documentation before you use a library API; do not trust your memory of library APIs.

- Before you use a library, look for its documentation in its own package first (for example `node_modules/react-router/docs`): it matches the installed version.

## Project decisions for the code

- **Data:** screens get data only through TanStack Query hooks on top of a fake API. The fake API has the same interface as the future Symfony API. The data comes from fixtures and stays in memory during the session; "Reset demo" restores the fixtures. At the freeze, only this layer is replaced by real API calls.
- **Fictional shelter:** Example Animal Shelter: 2 branches, about 40 animals and 8 people, emails on `example.org`. The same animals appear on every screen (for example Max, who is allergic to chicken). Photos only from Unsplash or Pexels.
- **Data model:** designed for the screens. The old Directus prototype is only a loose reference: task results are done / not needed / cannot be done, with a comment; tasks link to animals and FAQs; prescriptions have a dosage and an "in food" flag.
- **Roles:** access is based on permissions. A role is a set of permissions: Volunteer, Staff, Manager, Administrator, Veterinarian. Foster is shown as an inactive role, "coming later".
- **Always present in the app:** one demo panel with feedback on the current screen, "Suggest a feature", the role, language, theme and accent colour, and reset of the demo data. Where the entry point to the panel is will be decided while building.
- **No offline writes:** the PWA only caches pages and the last loaded data. Without a network, sending fails with a clear message, and the form keeps the typed text (`docs/ui_rules.md`).

## How to write code

- **Simple and standard.** Follow the official documentation of React and of each library. No custom mini-frameworks, no clever abstractions that need their own documentation. Prefer the documented pattern of a library to a self-made one.
- **Two quality levels:**
  - **Foundation:** the theme, the i18n pipeline, the app shell (sidebar or navigation rail, bottom bar, header, sheets, action bar, toasts), shared components, formatting functions, the fake API and the demo panel. Production quality. Until the first freeze it must keep its contracts: the i18n pipeline, the lint rules, the fake API interface and the behaviour of the shell. Unit tests exist from the start only for the i18n pipeline and the formatting functions; other foundation tests wait for the first freeze.
  - **Screens:** draft quality, built from foundation components, without tests. They change often. Forms only look real; full Zod validation comes at the freeze.
- **Tests test what the user sees** (Testing Library). When you fix a bug in the i18n pipeline or the formatting functions, first write a test that fails. For all other code, do this only after its freeze. Coverage is only a signal.
- **At the freeze of each flow** (later, not now): screen tests, mutation testing (Stryker), Lighthouse CI limits, axe checks, and reviews.

## Rules for agent work

- **Know the task.** Work out the goal, "done when ..." and what not to touch from the request and the milestone file. State them in 1–3 lines and start. Ask only if a wrong guess would be costly to undo.
- **Choose the simplest solution.** Before you add a mechanism, a dependency or a layer, write one line: which problem it solves, and what happens without it. If the same mechanism needs a third fix, stop. Propose to remove or simplify it. The owner decides.
- **Do not weaken a check to make it pass.** Do not skip or delete a test. Do not loosen a lint rule or a CI check. Change a test only when the task changes the behaviour, and say so in your reply. If a test seems wrong for another reason, stop and report it.
- **Review your own diff before "done".** Read it as a strict reviewer. Call a problem a bug only if you can name all three: the input or state, what breaks, and how a real user reaches it. Also fix a broken rule from `docs/` and a missed "done when" point. For problems from RTL or the pseudo-locale, follow `docs/ui_rules.md` → Checking a screen. List anything else as a note in your reply and do not fix it. Review only the lines changed in this task. Report an old problem only if it risks data loss or security, and report it separately.
- **Keep to the planned size.** Before you start, name the files you expect to change. Stop and ask if the work needs clearly more than that. Generated files and the lock file do not count.
- **Limit the fix loop.** A round is one review of the finished diff plus its fixes. Running lint or tests while you write is not a round. Screens before their freeze get 1 round, all other code gets 2. In round 2, check only that the earlier fixes work and broke nothing. Stop and ask the owner if one more round seems needed. If the same check still fails after 3 attempts, stop and report it. Never call the task done while a check fails. Start a separate review (a subagent or a skill) only when the owner asks; at the freeze of a flow, propose it.
- **Keep each fix small.** You may reject a finding or postpone it, with one line of reason. Do not refactor around a fix.
- **One agent writes code at a time.** A subagent may read or search; it may review only when the owner asks. The built-in Explore and Plan agents do not read this file, so repeat the key rules in their task text. Ask each subagent for a short summary.
- **Put checkable rules in tools.** A rule that lint, a test or a hook can check belongs there, not in this file. Propose it to the owner; do not add it yourself. Keep this file short.

## Chakra tools

- **chakra-ui-builder** skill: to choose components, the theme and charts.
- **chakra-ui-refactor** skill: a code review at the freeze of a flow (accessibility, responsiveness, API use, tokens, structure, maintainability); fix Critical problems. Run it only when the owner asks; at the freeze, propose it.
- **Chakra UI MCP server** (`list_components`, `get_component_props`, `get_component_example`, `get_theme`): check props and examples instead of guessing, especially for compound components (`Drawer`, `Dialog`, `NativeSelect`, `Timeline`, `DataList`).
- If their suggestions do not agree with `docs/ui_rules.md`, the UI rules win; report the conflict (`docs/ui_rules.md` → Suggestions from Chakra tools).

## Checks before you say "done"

- `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` and the Playwright smoke test must pass.
- For UI changes, check the screens as described in `docs/ui_rules.md` → "Checking a screen", and report problems; do not hide them.
