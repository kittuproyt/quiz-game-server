# Nova Quiz — Online Multiplayer Backend

A real-time backend (Express + Socket.IO) that powers online multiplayer
for Nova Quiz. The **server** is authoritative: it picks each room's
questions, guarantees no repeats during a match, runs the synchronized
countdown, and calculates scores.

## How the "no link for players" setup works

1. **You** deploy this backend once (steps below) and get a URL like
   `https://nova-quiz-xxxx.onrender.com`.
2. **You** open `quiz-game.html`, find this line near the top of the
   `<script>` section:
   ```js
   const SERVER_URL = "PASTE_YOUR_DEPLOYED_SERVER_URL_HERE";
   ```
   and paste your URL in there **once**. Save the file.
3. From then on, **players never see or type a URL**. They just tap
   **Online → Create Room** (get a 5-letter code to share) or
   **Join Code → type the code a friend gave them**. That's it.

## Run it locally (for testing before you deploy)

```bash
cd server
npm install
npm start
```

Server starts on `http://localhost:3001`. For local testing you can
temporarily set `SERVER_URL = "http://localhost:3001"` in the client.

## Deploy it for free (so friends anywhere can join)

**Render.com** (easiest):
1. Push the `server/` folder to a GitHub repo.
2. On Render: New → Web Service → connect the repo.
3. Build command: `npm install` — Start command: `npm start`.
4. Deploy. You'll get a URL like `https://nova-quiz-xxxx.onrender.com`.
5. Paste that URL into `SERVER_URL` in `quiz-game.html` (one time, as above).

**Railway.app** / **Fly.io** work the same way — point them at this
folder, they auto-detect Node and run `npm start`.

> Free tiers on some hosts "sleep" after inactivity — the first room
> creation after a quiet period may take a few extra seconds while the
> server wakes up. That's normal.

## How the no-repeat system works

- Each room builds a shuffled `questionOrder` array fresh every time the
  host clicks Start, pulled from the full 50-question bank for that
  difficulty — so the set and order are different every game.
- The server tracks `currentQuestionIndex` per room, so every player
  sees the exact same question at the exact same time, and no index is
  reused within that match — even with 8 people in one room.

## Question bank

`server.js` contains the same 200-question bank (50 per difficulty:
Easy / Medium / Hard / Impossible) as the client, covering Science,
Social Studies, General Knowledge, Computer Science, and Maths — kept
in sync so online and offline play feel identical.

## Notes

- Room state lives in memory — fine for casual play. For heavier scale
  you'd swap the `rooms` Map for Redis, but that's overkill here.
- CORS is wide open (`origin: "*"`) so the static HTML client can
  connect from anywhere. Lock this down if you deploy publicly long-term.
