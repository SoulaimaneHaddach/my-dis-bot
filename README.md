# my-dis-bot
# Discord Bot — bot.js vs botmax.js

This project has two versions of the bot. Same login, same token, two different feature sets.

## Files

| File | What it is |
|---|---|
| `bot.js` | The basic version. Simple, lightweight, no music library. |
| `botmax.js` | The full version. Uses `discord-player` for real music playback (YouTube, Spotify, etc.), plus extra utility commands. |

Only run **one** of them at a time — both use the same `!` prefix and would clash if started together.

---

## bot.js (Basic)

**Dependencies:** `discord.js`, `@discordjs/voice`, `dotenv`

This version can join a voice channel and stay there, but it does **not** play any audio. `@discordjs/voice` only handles the voice *connection* — no music engine is attached, so there's no `!play`.

### Commands

| Command | What it does |
|---|---|
| `!ping` | Replies "Pong! 🏓" |
| `!say <text>` | Bot repeats what you typed |
| `!join` | Bot joins your voice channel (connection only, no audio) |
| `!leave` | Bot leaves the voice channel |
| `!mute` / `!unmute` | Bot mutes/unmutes itself |
| `!deafen` / `!undeafen` | Bot deafens/undeafens itself |
| `!dice` | Random number 1–6 |
| `!coinflip` | Heads or tails |
| `!avatar` | Sends your avatar |
| `!userinfo` | Shows your username, ID, bot status |
| `!serverinfo` | Shows server name, member count, ID |
| `!clear <n>` | Deletes the last `n` messages (needs Manage Messages permission) |

### When to use this one
Good for testing, learning the basics, or a lightweight utility bot that doesn't need music. Fewer dependencies, faster startup, less that can break.

---

## botmax.js (Full / Music)

**Dependencies:** `discord.js`, `discord-player`, `@discord-player/extractor`, `dotenv`

This version uses `discord-player`, a real music engine that handles searching, streaming, and queueing tracks — including Spotify links (it resolves them and streams from another source, since Spotify itself doesn't allow direct audio streaming).

### Everything bot.js has, plus:

| Command | What it does |
|---|---|
| `!play <song or link>` | Searches and queues a track (YouTube, Spotify link, etc.) |
| `!pause` / `!resume` | Pause/resume the current track |
| `!skip` | Skip to the next track |
| `!stop` | Stop playback and clear the queue |
| `!queue` | Shows current track + up to 10 upcoming tracks |
| `!nowplaying` | Shows current track with a progress bar |
| `!volume <0-100>` | Set or check playback volume |
| `!loop <off/track/queue/autoplay>` | Set repeat mode |
| `!help` | Lists all available commands |

### Behind the scenes
- On startup, it loads `DefaultExtractors` — these are what let `discord-player` pull audio from YouTube, Spotify, SoundCloud, etc.
- It listens for player events (`playerStart`, `emptyQueue`, `emptyChannel`, `playerError`) to announce what's playing, auto-leave when alone, and log errors without crashing.

### When to use this one
This is the one to run if you actually want a music bot. It needs more setup (make sure `discord-player` and its extractors install cleanly, and that `ffmpeg` is available on your system — `discord-player` needs it to transcode audio).

---

## Setup (both versions)

1. `npm install`
2. Create a `.env` file in the project root:
   ```
   TOKEN=your_discord_bot_token
   ```
3. Run whichever version you want:
   ```
   node bot.js
   # or
   node botmax.js
   ```

## Notes
- Both files use the `!` prefix — no slash commands yet.
- `!clear` requires the user to have the **Manage Messages** permission.
- If you rename or move either file, update your `package.json` "main" field or your start script accordingly.