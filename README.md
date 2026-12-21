# Suburble

One screen, one daily Perth suburb. Tap a suburb for the highlighted player. Tapping a name lets you edit a pick. Multiple players can choose the same suburb. Skipped players sit out when the group confirms Reveal & score.

Ten choices stay the same for all three views. Everyone shares the current view and its point value (100, 75 or 50). Near misses within roughly 3 km using suburb centre estimates score 10. View availability depends on Google. Unfinished picks stay in the same browser. Confirming saves the whole group in one D1 write. The board starts fresh every January, with prior days retained in office_days.

## Test mode

Use the header button or open the game with #test at the end of the URL. Practice uses a different suburb, runs in memory and cannot call the leaderboard API. Exit test to return to the daily game. Google Maps usage still applies during tests.

## Deployment

Use Cloudflare Workers Builds on main, repository root, no build command, deploy with npx wrangler deploy. Keep the existing worker name and D1 binding in wrangler.jsonc. The game needs the Worker for /api/game, plus static assets in public. The D1 table is created automatically. No office code is required. Enter the restricted Google browser key in Street View settings on the office computer if needed. Keep keys out of GitHub.

Anyone with site access can see the player names, download score history and submit a round. Players are not authenticated. This is a trust-based office game. The settings download includes legacy scores from the current browser when available.

Run node test.cjs with Node 24 from the project root for simulated Google panoramas and in-memory SQLite tests.
