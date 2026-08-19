# SHOOTER FPS multiplayer server

## 1. Install
Open PowerShell in this folder and run:

```powershell
npm install
```

## 2. Start the server

```powershell
npm start
```

The game is served at `http://localhost:3000`.

## 3. Expose it with ngrok
Open a second PowerShell window:

```powershell
ngrok http 3000
```

Use the HTTPS forwarding URL shown by ngrok. The included game automatically uses `wss://` when loaded through HTTPS, so other players can connect to the same server.

## What this server does
- Serves the supplied `index.html`.
- WebSocket multiplayer on the same port.
- FFA and Team Deathmatch rooms.
- Map-specific rooms.
- Player position/rotation synchronization.
- Server-side player health, damage, kills, deaths and respawns.
- Basic server-side fire-rate and hit validation.
- 32-player server cap.
- `/health` and `/api/status` endpoints.

This is a starter multiplayer server: the original game still handles its local bots, rendering, movement/collision and effects. The server handles real players and PvP state.
