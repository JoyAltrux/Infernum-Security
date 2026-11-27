# INFERNUM Security Bot

A high-performance Discord security bot that protects servers from nuking, spam and other threats — with fast response times and automatic recovery.

---

## Credits

- **Base Bot** — [satyansh_32](https://dsc.gg/ratiogg)
- **Updated & Modified by** — AshfallStrix
- **Support Server** — [discord.gg/infernumsecurity](https://discord.gg/infernumsecurity)

---

## Features

### Antinuke
Monitors audit logs in real time and instantly punishes any user performing a restricted action — even with Administrator permission — unless they are the Server Owner, an Extra Owner, or whitelisted.

**23 protection modules:**

| Group | Modules |
|---|---|
| Channels | Create, Delete, Update, Community Channel |
| Roles | Create, Delete, Update, Member Role Update, Linked Role |
| Webhooks | Create, Delete, Update |
| Integrations | Add, Update, Delete |
| Members | Ban, Kick, Unban, Member Prune, Bot Add |
| Server | Guild Update, @everyone Ping, @here Ping |

**Auto-recovery:** Deleted channels and roles are restored. Unauthorized guild changes are reverted. Re-bans are issued if a protected user is unbanned without permission.

**Self-protection:** The bot automatically creates and maintains the `Infernum Elite Security` and `Infernum Prime Security` roles, plus an `infernum-logs` channel for antinuke logs.

**Access control:** Whitelist, multi-whitelist and Extra Owner system.

---

### Automod
Message filtering with a strike-based escalation system.

| Module | Description |
|---|---|
| Anti Promotion | Blocks Discord invite links |
| Anti Links | Blocks all HTTP/HTTPS URLs |
| Anti Spam | Prevents message flooding |
| Anti Mass Mention | Limits bulk user/role mentions |
| Anti Mass Images | Blocks bulk attachment uploads |
| Anti Mass Forward | Blocks forwarded-message spam |
| Anti Abuse | Filters slurs and hate speech |
| Anti NSFW / NSFW Images | Blocks explicit keywords and images |
| Anti Caps | Limits excessive capitalization |
| Anti Emoji Spam | Prevents emoji flooding |

**Strike system:** Violations are tracked per user. Punishments escalate automatically — Delete → Timeout → Kick → Ban — based on a configurable threshold.

**Whitelists:** Per-user, per-role and per-channel, plus custom word filters and violation history.

---

### Logging
Separate log channels for each event group: Voice Channels, Messages, Roles, Channels and Members.

---

### Info & Utility
Help menu, latency and uptime, bot stats, user/server info, avatar and banner fetch, custom prefix, bot invite, and a report/feedback command.

---

## Commands Reference

| Category | Commands |
|---|---|
| Antinuke | `antinuke`, `whitelist` (`wl`), `multiwhitelist`, `extraowner` |
| Automod | `automod`, `amsetup`, `amwhitelist`, `amchannelwl`, `amrolewl`, `ammultiwhitelist`, `amfilter`, `amhistory` |
| Logging | `logging` |
| Info | `help` (`h`), `ping`, `uptime` (`upt`), `invite` (`inv`) |
| Utility | `stats`, `userinfo`, `serverinfo`, `avatar`, `banner`, `prefix`, `report` (`bug`, `feedback`) |
| Owner only | `blacklist`, `leaveserver`, `sendmsg`, `reload`, `npadd`, `npremove`, `nplist`, `npreset` |

---

## Tech Stack

| Component | Technology |
|---|---|
| Language | JavaScript (Node.js) |
| Discord Library | discord.js v14 (Components V2 UI) |
| Sharding | discord-hybrid-sharding |
| Primary Database | MongoDB (via quickmongo) |
| High-Speed Cache | LMDB |
| Networking | undici |

---

## Architecture Notes

- **Task queue:** A batching task queue lets the bot issue mass bans quickly during a nuke attempt without hitting rate limits.
- **Local cache:** Antinuke status and whitelists are stored in LMDB for near-instant reads during critical events.

---

## Setup

1. Clone the repository.
2. Install dependencies:
   ```
   npm install
   ```
3. Fill in `src/config.json` (`token`, `MONGO`, `owner`, `reportChannel`, `prefix`, links), or set the `DISCORD_TOKEN` and `MONGODB_URL` environment variables.
4. Start the bot:
   ```
   npm start
   ```
   To run without sharding:
   ```
   npm run start:no-shard
   ```

---

## Support

Join the support server for help, updates and announcements:
**[discord.gg/infernumsecurity](https://discord.gg/infernumsecurity)**
