import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Must match game.js: Daily #1 = 1 Dec 2026 UTC, same twist order.
const EPOCH = Date.UTC(2026, 11, 1);
export const dayNumber = (now = Date.now()) => Math.floor((now - EPOCH) / 86400000) + 1;
const TWISTS = [
  ['🔥', 'Heatwave', 'Coolers lose 20% of their capacity'],
  ['✂️', 'Budget cut', 'The budget is 12% lower'],
  ['📈', 'Benchmark fever', 'RigMark target is 10% higher'],
  ['🌈', 'RGB Friday', 'At least 2 RGB parts'],
  ['🐧', 'Linux Day', 'Ubuntu only'],
  ['⚡', 'Overclock Day', '+6% RigMark, CPUs run hotter'],
  ['💾', 'Data hoarder', 'Double the storage'],
  ['⏱️', 'Rush order', 'Speed bonus counts double'],
] as const;
export const twistFor = (day: number) => TWISTS[(day * 3 + 1) % TWISTS.length]!;

export const Splash = () => {
  const day = dayNumber();
  const [icon, name, desc] = twistFor(day);
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center gap-3 overflow-hidden bg-[#0b0d18] px-5 text-center text-[#eceff6]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(255,63,180,.25),transparent_45%),radial-gradient(circle_at_90%_100%,rgba(95,216,255,.22),transparent_50%)]" />
      <div className="relative text-[13px] font-bold tracking-[.2em] text-[#ffb08a]">DAILY BUILD #{day}</div>
      <h1 className="relative text-5xl font-black tracking-tight text-[#ff6a2b] drop-shadow-[0_0_18px_rgba(255,106,43,.55)]">RIG RUSH</h1>
      <p className="relative max-w-[320px] text-[15px] text-[#cdd2e0]">
        One customer. One PC. Everyone on Reddit builds the same rig today. Screw by screw.
      </p>
      <div className="relative rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-[14px]">
        <b>
          {icon} Today’s twist: {name}
        </b>
        <div className="text-[#cdd2e0]">{desc}</div>
      </div>
      <button
        className="relative mt-2 h-12 cursor-pointer rounded-full bg-[#ff6a2b] px-8 text-lg font-extrabold text-[#1a0a03] shadow-[0_8px_30px_rgba(255,106,43,.45)] transition-transform hover:scale-105"
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
      >
        ▶ Play today’s build
      </button>
      <div className="relative text-[12px] text-[#98a0b3]">
        {context.username ? `Good luck, u/${context.username}` : 'Ranked daily · streaks · leaderboard'}
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
