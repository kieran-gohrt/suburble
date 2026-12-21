# Suburble | Perth office edition

Keep the existing suburble Worker and its workers.dev address. The game needs the Worker and D1. Opening the HTML directly or uploading this folder as static assets will not run the database.

## One-time setup

1. The Worker entry point and D1 binding are already configured in wrangler.jsonc. Check that the suburble Worker and database are in the same Cloudflare account.
2. Keep both keys out of GitHub. Keep a copy of the previous working game before deploying.
3. In Workers & Pages → suburble → Settings → Builds → Connect, select that GitHub repository. Choose the production branch, leave the build command empty, use the repository root and deploy with npx wrangler deploy. Trigger a deployment if needed.
4. In the Worker's Settings → Variables and Secrets → Add, choose Secret. Name it OFFICE_KEY. Use a unique random value such as 32 random letters and numbers, then deploy. This is separate from your Google key. The game stays locked until this is configured.
5. Open https://suburble.kierangohrt.workers.dev/ in the usual office browser. Enter the office code once. If the Google key was embedded in the old HTML, enter it here too. Keep Google website and API restrictions in place. This browser stores both values. Anyone with access to the browser can retrieve them. Clearing browser data means entering the keys again. Scores stay in D1.
6. Confirm a guess survives a refresh. The Worker creates office_days on first use. Test on a practice day before the competition, as each guess counts.

## Play

One round per Perth calendar day. Each player uses the same spelling of their name. A correct guess scores 100, 75 or 50 depending on how many different streets were opened. Three choices drops it to 25. A typed near miss within about 3 km using the game's suburb centre estimates earns 10. Additional views depend on Google coverage. Pass the PC to the next person and reveal once everyone has played. Prior days count even if you forgot to reveal.

The board starts fresh each January and retains past results in D1. Old browser-only games are kept separate to avoid awarding practice points. Settings → Download scores saves a JSON backup including old local history if still present in this browser. Store backups privately. There is no restore button.

This is a trust-based game. Anyone who knows the office code can use another browser. Players are not individually authenticated, and the answer can be discovered by inspecting the browser. The Google Maps JavaScript and Geocoding APIs have separate usage limits and potential costs. Monitor usage.

## Checks

Run node test.cjs from this folder using Node 24. It simulates Street View and D1 with in-memory SQLite. No credentials are needed.
