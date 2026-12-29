# RPsy

Study game for the Philippine psychologist (RPsy) board exam: 779 questions, 31 lessons, flashcards, a story journey and live battles for 2 to 4 players. Plain JavaScript with an optional Cloudflare backend for accounts, sync, the leaderboard and battles. Without the backend it still works as a guest on one device.

| File | What it holds |
| --- | --- |
| `data/data.js`, `data/book-data.js` | Questions and flashcards. Progress is saved by position, so only add new ones at the end |
| `data/learn-a.js`, `data/learn-b.js` | Lessons and their questions |
| `data/fix-options.js` | Answer choices of similar length and difficulty. Do not edit: change `content/fixes-*.txt`, then run `node tools/fix-options.js` |
| `js/core.js` | Saved progress, XP, sound, dialogs and moving between screens |
| `js/cast.js` | Icons, psychologists, monsters and the picture stage |
| `js/sfx.js` | Every sound, built from filtered noise, struck resonances and a shared room echo |
| `js/fx.js` | Attack effects (WebGL) and `TECH`, the signature move and element of each psychologist |
| `js/arena.js` | Battle atmosphere: weather, camera, timed strikes, energy gauge, hits and what monsters say |
| `js/home.js`, `js/learn.js`, `js/play.js`, `js/profile.js` | One file for each group of screens |
| `js/story.js`, `js/journey.js` | The words of the story, and the road: parts, bosses, returning questions, who joins when |
| `js/online.js`, `js/friends.js` | Accounts and battles; friends, groups and invitations |
| `js/friends-demo.js` | Sample friends for the preview page only; not deployed |
| `js/room-core.js` | Battle rules, shared by the server and practice matches |
| `css/app.css` | All styles |
| `art/` | Pictures, rebuilt with `tools/art/build.sh` |
| `preview.html` | Same app for a private preview page, with accounts off (not deployed) |

Test the battle rules with `node tests/room.test.js` and the answer choices with `node tests/bank.test.js`.

## Deploy the online features (Cloudflare)

The D1 database `rpsy` is created automatically in your Cloudflare account on the first deploy (wrangler 4 provisions it from the binding in `wrangler.toml`), and its tables are created on the first request.

1. Create an API token at Cloudflare dashboard > My Profile > API Tokens using the "Edit Cloudflare Workers" template (add D1 edit permission).
2. In the GitHub repo, add secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
3. Push to `main` (or run the "Deploy to Cloudflare" workflow). The Worker serves the whole app and the `/api` routes from one origin, e.g. `https://rpsy.<your-subdomain>.workers.dev`.

Or deploy by hand: `npx wrangler deploy`.

The deployed Worker is at https://rpsy.mareeyaclemente.workers.dev. `index.html` already points the GitHub Pages copy at it. If you host the static files elsewhere, add this before the scripts in `index.html` so the app talks to the Worker: `<script>window.RPSY_API='https://rpsy.<your-subdomain>.workers.dev'</script>`.

## Local development

`npx wrangler dev` runs the app and API together on http://localhost:8787 with a local database.
