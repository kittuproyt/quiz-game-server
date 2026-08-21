# Nova Quiz — Online Multiplayer Backend

A real-time backend (Express + Socket.IO) that powers true online multiplayer
for Nova Quiz. The **server** is authoritative: it picks each room's questions,
guarantees no repeats during a match, runs the synchronized countdown, and
calculates scores — clients never see answers until after they submit.

## Run it locally

```bash
cd server
npm install
npm start
```

Server starts on `http://localhost:3001`.

Open `quiz-game.html`, choose **Online Multiplayer**, and enter:
```
http://localhost:3001
```
(Works if you're testing on the same machine, or on your local network using
your computer's LAN IP instead of `localhost`, e.g. `http://192.168.1.20:3001`.)

## Deploy it for free (so friends anywhere can join)

**Render.com** (easiest):
1. Push the `server/` folder to a GitHub repo.
2. On Render: New → Web Service → connect the repo.
3. Build command: `npm install` — Start command: `npm start`.
4. Deploy. You'll get a URL like `https://nova-quiz-xxxx.onrender.com`.
5. Paste that URL into the client's "Online Multiplayer" server field.

**Railway.app** / **Fly.io** work the same way — point them at this folder,
they auto-detect Node and run `npm start`.

## How the no-repeat system works

- Each room builds a shuffled `questionOrder` array once, when the host clicks
  Start — pulled fresh from the full question bank for that difficulty.
- The server tracks `currentQuestionIndex` per room, so every player sees the
  exact same question at the exact same time, and no index is ever reused
  within that match.
- Because selection happens server-side (not per-browser), repeats across
  players are impossible even with 8 people in one room.

## Notes

- Room state lives in memory — fine for casual play. For production scale
  (many concurrent rooms across multiple server instances) you'd swap the
  `rooms` Map for Redis, but that's overkill for a quiz game like this.
- CORS is wide open (`origin: "*"`) so the static HTML client can connect
  from anywhere. Lock this down if you deploy publicly long-term.
