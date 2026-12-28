# RPsy

Study game for the Philippine psychologist (RPsy) board exam: 779 questions, 31 lessons, flashcards, a story journey and live battles for 2 to 4 players. Plain JavaScript with an optional Cloudflare backend for accounts, sync, the leaderboard and battles. Without the backend it still works as a guest on one device.

| File | What it holds |
| --- | --- |
| `data.js`, `book-data.js` | Questions and flashcards. Progress is saved by position, so only add new ones at the end |
| `fix-options.js` | Evened-out answer choices, made from `content/` |
| `learn-a.js`, `learn-b.js` | Lessons and their questions |
| `cast.js` | Icons, psychologists, monsters and the stage |
| `app.js`, `journey.js`, `online.js` | Study modes, story, accounts and battles |
| `room-core.js` | Battle rules, shared by the server and practice matches |
| `art/` | Pictures, rebuilt with `tools/art/build.sh` |
| `preview.html` | Same app for a private preview page, with accounts off (not deployed) |

Test the battle rules with `node tests/room.test.js`.

## Deploy the online features (Cloudflare)

The D1 database `rpsy` is created automatically in your Cloudflare account on the first deploy (wrangler 4 provisions it from the binding in `wrangler.toml`), and its tables are created on the first request.

1. Create an API token at Cloudflare dashboard > My Profile > API Tokens using the "Edit Cloudflare Workers" template (add D1 edit permission).
2. In the GitHub repo, add secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
3. Push to `main` (or run the "Deploy to Cloudflare" workflow). The Worker serves the whole app and the `/api` routes from one origin, e.g. `https://rpsy.<your-subdomain>.workers.dev`.

Or deploy by hand: `npx wrangler deploy`.

The deployed Worker is at https://rpsy.mareeyaclemente.workers.dev. `index.html` already points the GitHub Pages copy at it. If you host the static files elsewhere, add this before the scripts in `index.html` so the app talks to the Worker: `<script>window.RPSY_API='https://rpsy.<your-subdomain>.workers.dev'</script>`.

## Local development

`npx wrangler dev` runs the app and API together on http://localhost:8787 with a local database.
