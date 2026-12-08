// Hand-drawn SVG "product shots" for every part, generated from its specs.
// No downloads, works offline, and each part looks different.

const brandOf = (name) => {
  if (/NVIDIA|RTX/i.test(name)) return { c: '#76b900', t: 'NVIDIA' };
  if (/AMD|Ryzen|RX /i.test(name)) return { c: '#ed1c24', t: 'AMD' };
  if (/Intel|Arc|Core/i.test(name)) return { c: '#0071c5', t: 'intel' };
  return { c: '#ff4500', t: '' };
};

const wrap = (inner, bg = '#1a2330') =>
  `<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg" class="art">
    <defs>
      <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9edf2"/><stop offset=".5" stop-color="#aab3bd"/><stop offset="1" stop-color="#d7dce2"/></linearGradient>
      <linearGradient id="dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4250"/><stop offset="1" stop-color="#1b2028"/></linearGradient>
      <radialGradient id="spot" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#2a3646"/><stop offset="1" stop-color="${bg}"/></radialGradient>
    </defs>
    <rect width="120" height="90" rx="10" fill="url(#spot)"/>
    <ellipse cx="60" cy="82" rx="42" ry="4" fill="#000" opacity=".35"/>
    ${inner}
  </svg>`;

const fan = (cx, cy, r, accent = '#555') => `
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="#0d1116" stroke="${accent}" stroke-width="1.2"/>
  ${[0, 72, 144, 216, 288].map((a) => `<path d="M${cx} ${cy} q ${r * 0.9} ${-r * 0.3} ${r * 0.75} ${r * 0.45}" fill="#2a3240" transform="rotate(${a} ${cx} ${cy})"/>`).join('')}
  <circle cx="${cx}" cy="${cy}" r="${r * 0.28}" fill="#222a35" stroke="#444" stroke-width=".6"/>`;

function cpu(p) {
  const b = brandOf(p.name);
  const model = p.name.replace(/^(AMD|Intel)\s+/, '').replace(/\s*\(.*\)/, '');
  return wrap(`
    <g transform="translate(60 44) rotate(-8)">
      <rect x="-30" y="-30" width="60" height="60" rx="3" fill="#2f6b3a"/>
      <rect x="-24" y="-24" width="48" height="48" rx="4" fill="url(#metal)" stroke="#8b949e" stroke-width=".8"/>
      <rect x="-24" y="-24" width="48" height="9" rx="2" fill="${b.c}" opacity=".9"/>
      <text x="0" y="-17.5" text-anchor="middle" font-size="6" font-weight="800" fill="#fff" font-family="system-ui">${b.t.toUpperCase()}</text>
      <text x="0" y="2" text-anchor="middle" font-size="6.2" font-weight="700" fill="#222" font-family="system-ui">${model.split(' ').slice(0, 2).join(' ')}</text>
      <text x="0" y="11" text-anchor="middle" font-size="5.5" fill="#333" font-family="system-ui">${model.split(' ').slice(2).join(' ')}</text>
      <polygon points="-29,29 -29,22 -22,29" fill="#d4a017"/>
    </g>`);
}

function mobo(p) {
  const pcb = p.price > 200 ? '#16181d' : p.price > 120 ? '#1f2a24' : '#1d4d2e';
  const w = p.form === 'ITX' ? 56 : p.form === 'mATX' ? 70 : 80;
  const h = p.form === 'ITX' ? 56 : p.form === 'mATX' ? 70 : 78;
  const x = 60 - w / 2, y = 44 - h / 2;
  const dimms = p.form === 'ITX' ? 2 : 4;
  return wrap(`
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${pcb}" stroke="#2e3a33"/>
    <rect x="${x + 8}" y="${y + 10}" width="20" height="20" fill="url(#metal)"/>
    ${Array.from({ length: dimms }, (_, i) => `<rect x="${x + 34 + i * 4.5}" y="${y + 6}" width="2.6" height="${Math.min(36, h - 14)}" fill="${p.ram === 'DDR5' ? '#555' : '#2b2b2b'}"/>`).join('')}
    <rect x="${x + 5}" y="${y + h * 0.6}" width="${w - 12}" height="4" fill="#0a0a0a"/>
    ${p.form !== 'ITX' ? `<rect x="${x + 5}" y="${y + h * 0.8}" width="${w - 20}" height="3" fill="#0a0a0a"/>` : ''}
    <rect x="${x + 2}" y="${y + 2}" width="6" height="18" fill="#3a4250"/>
    <rect x="${x + 8}" y="${y + h * 0.45}" width="22" height="5" rx="1" fill="#444" stroke="#666" stroke-width=".4"/>
    <text x="60" y="${y + h + 9 > 86 ? 86 : y + h + 9}" text-anchor="middle" font-size="7" font-weight="700" fill="#cfd8e3" font-family="system-ui">${p.socket} · ${p.form}</text>`);
}

function ram(p) {
  const ddr5 = p.type === 'DDR5';
  const rgb = ddr5 && p.gb >= 32;
  const stick = (dx) => `
    <g transform="translate(${dx} 0)">
      <rect x="0" y="16" width="16" height="60" rx="1.5" fill="${ddr5 ? '#1b1f26' : '#1f6b3a'}" stroke="#555" stroke-width=".5"/>
      ${ddr5 ? `<rect x="1" y="20" width="14" height="44" rx="1" fill="url(#dark)"/>` : Array.from({ length: 4 }, (_, i) => `<rect x="3" y="${22 + i * 12}" width="10" height="8" fill="#111"/>`).join('')}
      ${rgb ? `<rect x="0" y="12" width="16" height="5" rx="1.5" fill="url(#rgb)"/>` : ''}
      ${Array.from({ length: 7 }, (_, i) => `<rect x="${1.5 + i * 2}" y="72" width="1.2" height="4" fill="#d4a017"/>`).join('')}
    </g>`;
  const n = p.sticks;
  const start = 60 - (n * 16 + (n - 1) * 8) / 2;
  return wrap(`
    <defs><linearGradient id="rgb"><stop offset="0" stop-color="#ff0080"/><stop offset=".5" stop-color="#00e5ff"/><stop offset="1" stop-color="#7cff00"/></linearGradient></defs>
    ${Array.from({ length: n }, (_, i) => stick(start + i * 24)).join('')}
    <text x="${n === 1 ? 92 : 104}" y="44" text-anchor="middle" font-size="9" font-weight="800" fill="#fff" font-family="system-ui">${p.gb}GB</text>
    <text x="${n === 1 ? 92 : 104}" y="54" text-anchor="middle" font-size="6" fill="#9aa8b8" font-family="system-ui">${p.type}</text>`);
}

function gpu(p) {
  if (!p.perf) {
    return wrap(`
      <rect x="25" y="25" width="70" height="40" rx="5" fill="none" stroke="#556" stroke-dasharray="4 3" stroke-width="1.5"/>
      <text x="60" y="44" text-anchor="middle" font-size="9" font-weight="800" fill="#8b9bb0" font-family="system-ui">NO GPU</text>
      <text x="60" y="55" text-anchor="middle" font-size="6.5" fill="#8b9bb0" font-family="system-ui">uses CPU graphics</text>`);
  }
  const b = brandOf(p.name);
  const L = 50 + (p.len - 220) * 0.42; // 230mm..340mm -> ~54..100
  const x = 60 - L / 2;
  const fans = p.len >= 300 ? 3 : p.len >= 250 ? 2 : p.len > 0 ? 2 : 1;
  const thick = p.perf > 90 ? 30 : 24;
  const r = Math.min(11, (L - 8) / fans / 2 - 1);
  return wrap(`
    <rect x="${x}" y="${45 - thick / 2}" width="${L}" height="${thick}" rx="4" fill="url(#dark)" stroke="#59606b" stroke-width=".8"/>
    <rect x="${x}" y="${45 + thick / 2 - 3}" width="${L}" height="3" fill="${b.c}"/>
    ${Array.from({ length: fans }, (_, i) => fan(x + (L / fans) * (i + 0.5), 44, r, '#666')).join('')}
    <rect x="${x + 6}" y="${45 + thick / 2}" width="${Math.min(40, L * 0.5)}" height="4" fill="#d4a017"/>
    <rect x="${x - 3}" y="${45 - thick / 2 - 2}" width="3" height="${thick + 8}" fill="url(#metal)"/>
    <text x="60" y="${45 - thick / 2 - 5}" text-anchor="middle" font-size="7" font-weight="800" fill="${b.c}" font-family="system-ui">${b.t.toUpperCase()} · ${p.vram}GB</text>`);
}

function storage(p) {
  if (p.speed === 1) {
    return wrap(`
      <rect x="28" y="14" width="64" height="64" rx="4" fill="url(#metal)" stroke="#7d8790"/>
      <circle cx="58" cy="42" r="22" fill="#c9cfd6" stroke="#8b949e"/>
      <circle cx="58" cy="42" r="4" fill="#8b949e"/>
      <path d="M84 20 L64 44" stroke="#555" stroke-width="3" stroke-linecap="round"/>
      <text x="60" y="88" text-anchor="middle" font-size="7" font-weight="700" fill="#cfd8e3" font-family="system-ui">${p.tb}TB HDD</text>`);
  }
  const cap = p.tb >= 1 ? `${p.tb}TB` : `${p.tb * 1000}GB`;
  return wrap(`
    <g transform="translate(60 45) rotate(-12)">
      <rect x="-45" y="-11" width="90" height="22" rx="2" fill="#16181d" stroke="#555" stroke-width=".6"/>
      <rect x="-30" y="-8" width="22" height="16" fill="#2a2f38"/>
      <rect x="-4" y="-8" width="18" height="16" fill="#2a2f38"/>
      <rect x="18" y="-6" width="10" height="12" fill="#2a2f38"/>
      <rect x="-18" y="-6" width="34" height="9" fill="#ff4500" opacity=".85"/>
      <text x="-1" y="0.6" text-anchor="middle" font-size="5" font-weight="800" fill="#fff" font-family="system-ui">NVMe ${cap}</text>
      ${Array.from({ length: 8 }, (_, i) => `<rect x="-45" y="${-9 + i * 2.4}" width="3" height="1.4" fill="#d4a017"/>`).join('')}
      <circle cx="42" cy="0" r="2" fill="none" stroke="#d4a017"/>
    </g>`);
}

function cooler(p) {
  if (!p.cap) {
    return wrap(`
      <circle cx="60" cy="42" r="26" fill="#1b1f26" stroke="#3a4250" stroke-width="2"/>
      ${fan(60, 42, 20, '#444')}
      <text x="60" y="84" text-anchor="middle" font-size="7" fill="#8b9bb0" font-family="system-ui">stock (in CPU box)</text>`);
  }
  if (p.aio) {
    const n = p.aio === 360 ? 3 : 2;
    const L = n * 26 + 6, x = 60 - L / 2;
    return wrap(`
      <rect x="${x}" y="10" width="${L}" height="30" rx="3" fill="#20252d" stroke="#555"/>
      ${Array.from({ length: n }, (_, i) => fan(x + 16 + i * 26, 25, 12, '#00e5ff')).join('')}
      <path d="M${x + 10} 40 C ${x + 10} 60, 50 56, 52 64" stroke="#111" stroke-width="3.5" fill="none"/>
      <path d="M${x + 18} 40 C ${x + 18} 58, 62 54, 66 64" stroke="#111" stroke-width="3.5" fill="none"/>
      <rect x="46" y="62" width="28" height="22" rx="5" fill="#1b1f26" stroke="#00e5ff"/>
      <circle cx="60" cy="73" r="6" fill="none" stroke="#00e5ff" stroke-width="1.5"/>`);
  }
  const tall = p.h > 160;
  return wrap(`
    ${(tall ? [32, 64] : [44]).map((x) => `
      <rect x="${x}" y="12" width="${tall ? 26 : 32}" height="58" fill="url(#metal)"/>
      ${Array.from({ length: 14 }, (_, i) => `<line x1="${x}" y1="${15 + i * 4}" x2="${x + (tall ? 26 : 32)}" y2="${15 + i * 4}" stroke="#7d8790" stroke-width=".7"/>`).join('')}`).join('')}
    ${[0, 1, 2, 3].map((i) => `<path d="M${46 + i * 8} 70 L ${46 + i * 8} 80" stroke="#c87533" stroke-width="2.5"/>`).join('')}
    <rect x="${tall ? 48 : 36}" y="20" width="${tall ? 24 : 48}" height="42" rx="3" fill="#1b1f26"/>
    ${fan(60, 41, tall ? 11 : 18, '#555')}`);
}

function psu(p) {
  const tier = ['', '#cd7f32', '#d4a017', '#e5e4e2'][p.tier];
  return wrap(`
    <rect x="22" y="20" width="76" height="52" rx="3" fill="url(#dark)" stroke="#59606b"/>
    <circle cx="52" cy="46" r="21" fill="#0d1116" stroke="#444"/>
    ${Array.from({ length: 5 }, (_, i) => `<circle cx="52" cy="46" r="${4 + i * 4}" fill="none" stroke="#3a4250" stroke-width=".8"/>`).join('')}
    <line x1="31" y1="46" x2="73" y2="46" stroke="#3a4250"/><line x1="52" y1="25" x2="52" y2="67" stroke="#3a4250"/>
    <text x="86" y="40" text-anchor="middle" font-size="9" font-weight="800" fill="#fff" font-family="system-ui">${p.w}W</text>
    <circle cx="86" cy="54" r="6" fill="${tier}"/>
    <text x="86" y="56.2" text-anchor="middle" font-size="4.5" font-weight="800" fill="#111" font-family="system-ui">80+</text>`);
}

function kase(p) {
  const s = p.forms.includes('ATX') ? (p.gpuMax > 400 ? 1.15 : 1) : p.forms.includes('mATX') ? 0.85 : 0.7;
  const w = 44 * s, h = 66 * s, x = 60 - w / 2, y = 80 - h;
  const airflow = /airflow/i.test(p.name);
  const glass = /glass/i.test(p.name);
  return wrap(`
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#1b1f26" stroke="#59606b"/>
    <rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="2" fill="${glass ? '#9cc3e6' : '#0f1318'}" opacity="${glass ? 0.25 : 1}" stroke="#3a4250"/>
    ${airflow ? Array.from({ length: Math.floor(h / 5) }, (_, i) => `<line x1="${x + w - 3}" y1="${y + 4 + i * 5}" x2="${x + w + 3}" y2="${y + 4 + i * 5}" stroke="#555"/>`).join('') : ''}
    ${fan(x + w / 2, y + h * 0.3, 7 * s, '#ff4500')}
    ${h > 50 ? fan(x + w / 2, y + h * 0.58, 7 * s, '#ff4500') : ''}
    <rect x="${x + 4}" y="${y + h - 14 * s}" width="${w - 8}" height="${10 * s}" fill="#2a3240"/>
    <circle cx="${x + w - 6}" cy="${y + 5}" r="1.6" fill="#3ddc84"/>`);
}

function fans(p) {
  const ring = p.rgb ? 'url(#frgb)' : '#555';
  return wrap(`
    <defs><linearGradient id="frgb"><stop offset="0" stop-color="#ff0080"/><stop offset=".5" stop-color="#00e5ff"/><stop offset="1" stop-color="#7cff00"/></linearGradient></defs>
    ${[[34, 30], [86, 30], [34, 62], [86, 62]].map(([x, y]) => `<rect x="${x - 15}" y="${y - 15}" width="30" height="30" rx="3" fill="#15181d" stroke="#2a3038"/>${fan(x, y, 12, ring)}`).join('')}
    <text x="60" y="49" text-anchor="middle" font-size="7" font-weight="800" fill="#fff" font-family="system-ui">×4</text>`);
}

const DRAW = { cpu, mobo, ram, gpu, storage, cooler, psu, case: kase, fans };
const cache = new Map();
export function partArt(slot, part) {
  const k = slot + part.id;
  if (!cache.has(k)) cache.set(k, DRAW[slot](part));
  return cache.get(k);
}
