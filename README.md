<div align="center">

# 🖥️ RIG RUSH: Daily Build

**A 3D PC-building game that lives inside a Reddit post.**
Every day, one customer walks into your neon PC shop. Everyone on Reddit builds for the *same* customer.
Pick real parts, tighten every screw, plug every cable, install the OS and climb the leaderboard.

![Devvit Web](https://img.shields.io/badge/Reddit-Devvit%20Web-ff4500?logo=reddit&logoColor=white)
![three.js](https://img.shields.io/badge/three.js-r170-000000?logo=threedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/server-TypeScript%20%2B%20Hono-3178c6?logo=typescript&logoColor=white)
![Redis](https://img.shields.io/badge/leaderboard-Redis-dc382d?logo=redis&logoColor=white)
![Mobile](https://img.shields.io/badge/plays%20on-phone%20%26%20desktop-5ef0b5)

Built for **Reddit's Game of the Day Hackathon 2026**.

<img src="docs/02-bench.jpg" alt="Building a PC on the bench" width="100%">

</div>

---

## 🎮 The daily loop

| | |
|---|---|
| **⭐ Daily Contract** | A new customer every day at 00:00 UTC, the same for every player. **One ranked try.** |
| **⚡ Daily Twist** | Each day bends the rules for everyone: 🔥 Heatwave, ✂️ Budget cut, 📈 Benchmark fever, 🌈 RGB Friday, 🐧 Linux Day, ⚡ Overclock Day, 💾 Data hoarder, ⏱️ Rush order. |
| **🏆 Leaderboard** | Today's top builders, plus your rank. Stored in Redis on Devvit. |
| **🔥 Streaks** | Play on consecutive days to build your streak. |
| **💬 Share to comments** | One tap posts your spoiler-free result card under the daily post, from your account. |
| **🏷️ Flair** | Finishing the Daily sets your subreddit flair, e.g. `🖥️ Rig Rush 87 · 🔥3`. |
| **📅 Auto daily post** | A scheduler posts "Rig Rush Daily #N" every midnight UTC with that day's twist. |

A daily run takes **2–4 minutes**: hit **★ Start the Daily now** and you go straight to the bench.

## 🛠️ How to play

1. **Read the ticket.** Budget, minimum RigMark score, RAM, storage, operating system, and sometimes extras (AM5 only, 2+ RGB parts, strong CPU).
2. **Pick real parts** from 8 tabs. There are 100+ parts: Ryzen, Core, RTX, Radeon, Arc, DDR4/DDR5 kits, NVMe drives, PSUs, coolers and fans.
   - The CPU socket must match the board (AM5 / AM4 / LGA1700).
   - The RAM generation must match the board (DDR4 vs DDR5).
   - The PSU must cover the power draw, and the cooler must handle the CPU's heat.
3. **Thermal paste** goes on *before* the cooler (pea-sized dot!).
4. **Tighten every glowing orange screw** and **plug every glowing blue socket.**
5. **⏻ POWER ON.** Forget something and you get a real-style POST failure with a Q-code and a hint. Then pick the OS and watch **RigMark** run.
6. **Box it up and deliver.** Follow the gold GPS beam to the customer, get your stars, review and score.

### Scoring (0–100)
`45` for meeting every requirement within budget · up to `25` from stars · up to `15` for speed · up to `10` for RigMark headroom · up to `5` for money left over · `−6` per failed POST.

<div align="center">
<img src="docs/01-start.jpg" alt="Start screen with the daily contract and twist" width="49%">
<img src="docs/03-city-phone.jpg" alt="Neon street with the in-game phone" width="49%">
</div>

## 🌆 Beyond the daily: career mode

Between Dailies, the rainy neon street is full of unranked customers with an orange **!**:
- **📱 In-game phone:** Contracts (accept jobs remotely + GPS), Store, Base upgrades, Wardrobe, Bank, Daily.
- **🚚 PartsMart + delivery truck:** buy parts wholesale (15% off). A truck drives them to your shop, and customers pay full retail when you use your stock.
- **🏦 Bank loans** with automatic repayment from payouts.
- **🏠 Base upgrades:** RGB ceiling, neon floor, arcade cabinets, battlestation, server rack, hologram…
- **👕 Wardrobe** with a 360° live preview, cars, people, rain, lightning, and a synth soundtrack.

## 🧱 Tech

| Layer | What |
|---|---|
| Client | **three.js r170** (bundled locally), UnrealBloom post-processing, PMREM reflections, soft shadows, procedural geometry, procedural Web Audio music + SFX, SVG product shots generated from part specs |
| Feed card | React 19 + Tailwind 4 splash (`src/client/splash.tsx`) with today's twist, opening the game in expanded mode |
| Server | Devvit Web: Hono routes in `src/server/routes/rr.ts` (`/api/init`, `/api/submit`, `/api/comment`), Redis sorted-set leaderboard, streaks, `reddit.submitComment` (as user), `reddit.setUserFlair` |
| Scheduler | `devvit.json` cron `0 0 * * *` → `/internal/scheduler/daily-post` |
| Performance | Adaptive quality: drops pixel ratio, then shadows, rain and bloom if a device can't hold ~25 FPS. Mobile joystick + touch controls. |

```
src/
├── client/
│   ├── game.html / game.js   # the 3D game (expanded view)
│   ├── partart.js            # SVG product shots for every part
│   ├── vendor/               # three.js + add-ons, bundled (no outside requests)
│   └── splash.tsx            # feed card (inline view)
└── server/
    ├── routes/rr.ts          # leaderboard, streaks, comments, flair
    ├── routes/scheduler.ts   # daily post
    └── core/post.ts          # post title with the day's twist
```

## 🚀 Run it yourself

```bash
npm install
npm run login      # log in to Reddit Developers
npm run dev        # playtest in your own test subreddit
npm run deploy     # upload a new version
```
> On Windows PowerShell use `npm.cmd` instead of `npm` if scripts are blocked.

---

<sub>Part names are real products used for flavour. Prices and performance scores are approximate game values, not benchmarks. Starter template © Reddit Inc. (BSD-3-Clause, see LICENSE).</sub>
