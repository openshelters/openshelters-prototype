# OpenShelters prototype

A clickable prototype of **OpenShelters**, a free, open-source app that helps animal shelter staff and volunteers run their daily work. It is a web app that can be installed on a phone (a PWA). It has no real backend: the data is fictional. We show it in shelters to collect feedback, and it will become the base of the real app.

**Status:** early development. These screens work: the home screen for staff, the tasks of volunteers and staff, the animal list, the animal profile, the board with notes and Help. The other sections and the medical record say "Coming soon".

## Run it

You need [Node.js](https://nodejs.org/) 26 or later.

```bash
npm install
npm run dev
```

Open the address that the command prints.

| Command              | What it does                                                |
| -------------------- | ----------------------------------------------------------- |
| `npm run dev`        | Starts the app for development                              |
| `npm run build`      | Builds the app into `dist/`                                 |
| `npm run preview`    | Serves the built app; use it to check the work offline      |
| `npm run typecheck`  | Checks the types                                            |
| `npm run lint`       | Checks the code and its format                              |
| `npm run format`     | Fixes the format                                            |
| `npm test`           | Runs the unit tests                                         |
| `npm run e2e`        | Opens every page in a browser and saves `screenshots/`      |
| `npm run i18n:check` | Checks the translations; with `-- --strict`, all must exist |

Before the first `npm run e2e`, install its browser: `npx playwright install chromium`.

The service worker (the script that makes the app work offline) exists only in the built app, not in `npm run dev`. After a deploy, an open app loads the new version and reloads by itself when the user opens it or comes back to it.

## Deploy it

The app is a set of static files on [Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/). The settings are in `wrangler.jsonc`.

Cloudflare builds and deploys the app after each push. This is set up once in the Cloudflare dashboard (Workers & Pages → Create application → GitHub):

| Setting           | Value                                                     |
| ----------------- | --------------------------------------------------------- |
| Name              | `openshelters-prototype`, the same as in `wrangler.jsonc` |
| Production branch | `main`                                                    |
| Build command     | `npm run build`                                           |
| Deploy command    | `npx wrangler deploy`                                     |
| Preview command   | `npx wrangler preview`                                    |
| Preview builds    | Enabled                                                   |

A push to `main` updates the app at <https://demo.openshelters.org>. A push to another branch gets its own preview address, which is public.

## Change the icon

All icons are made from `public/favicon.svg`. After you change it, run:

```bash
npx @vite-pwa/assets-generator@2 --preset minimal-2023 public/favicon.svg
```

## Documents

- [`docs/ui_rules.md`](docs/ui_rules.md): how screens look and behave
- [`docs/prototype_methodology.md`](docs/prototype_methodology.md): how the prototype is tested with users
- [`CLAUDE.md`](CLAUDE.md): the rules for work in this repository
- [`CHANGELOG.md`](CHANGELOG.md): what changed

## License

[AGPL v3](LICENSE)
