# Suburble

Three different Perth suburbs every Monday to Friday, using Perth time. Each player chooses once from the same ten options per round. Tap a name to edit its pick before moving on. Missing players can skip a round. After the third round the group sees the answers, daily totals and calendar-year leaderboard. Friday's next game is Monday.

Each exact answer scores 100. A near miss within roughly 3 km of the suburb centre scores 10. Unsubmitted picks live in the current browser. Each submitted round is saved to D1 and counts even if the group stops early. A completed game from the previous version counts as the first round on the changeover day. Existing scores are preserved.

## Test mode

Use the header button or append #test to the website address for unlimited three-round games, including weekends. Practice uses different suburbs, runs in memory and never calls the leaderboard API. Google Maps usage still applies.

## Deployment

Use Cloudflare Workers Builds on main, repository root, no build command, deploy with npx wrangler deploy. Keep the existing worker name and D1 binding in wrangler.jsonc. The game needs the Worker for /api/game, plus static assets in public. The D1 table is created automatically. No office code is required. Enter the restricted Google browser key in Street View settings on the office computer if needed. Keep keys out of GitHub.

Anyone with site access can see the player names, download score history and submit a round. Players are not authenticated. This is a trust-based office game. The settings download includes legacy scores from the current browser when available.

Run node test.cjs with Node 24 from the project root for simulated Google panoramas and in-memory SQLite tests.
