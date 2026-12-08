import '@fontsource/chakra-petch/600.css';
import '@fontsource/chakra-petch/700.css';
import '@fontsource/barlow/400.css';
import '@fontsource/barlow/600.css';
import '@fontsource/barlow/700.css';
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { EffectComposer } from './vendor/EffectComposer.js';
import { RenderPass } from './vendor/RenderPass.js';
import { UnrealBloomPass } from './vendor/UnrealBloomPass.js';
import { OutputPass } from './vendor/OutputPass.js';
import { partArt } from './partart.js';

const $ = s => document.querySelector(s);
const fmt = n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
const num = n => Math.round(n).toLocaleString('en-US');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const pick = a => a[Math.floor(Math.random() * a.length)];
const gbTxt = g => g >= 1000 ? g / 1000 + ' TB' : g + ' GB';
const isTouch = matchMedia('(pointer: coarse)').matches;
if (isTouch) document.documentElement.classList.add('touch');

/* =================== DATA: real parts (prices approximate) =================== */
const CATS = [
  { k: 'mobo', n: 'Motherboard', need: [] }, { k: 'cpu', n: 'CPU', need: ['mobo'] }, { k: 'cooler', n: 'Cooler', need: ['cpu'] },
  { k: 'ram', n: 'RAM', need: ['mobo'] }, { k: 'ssd', n: 'SSD', need: ['mobo'] }, { k: 'gpu', n: 'GPU', need: ['mobo'] },
  { k: 'psu', n: 'PSU', need: [] }, { k: 'fans', n: 'Fans', need: [] },
];
const CATN = Object.fromEntries(CATS.map(c => [c.k, c]));
const DEPS = { mobo: ['cpu', 'ram', 'ssd', 'gpu'], cpu: ['cooler'] };
const PARTS = {
  mobo: [
    { id: 'b650', name: 'MSI PRO B650M-A WiFi', price: 130, socket: 'AM5', mul: 1, color: '#1b1d22', acc: '#5b6370', brand: 'MSI PRO' },
    { id: 'x670', name: 'ASUS ROG Strix X670E-E', price: 380, socket: 'AM5', mul: 1.04, color: '#121216', acc: '#8b1e2c', brand: 'ROG STRIX' },
    { id: 'b760', name: 'MSI PRO B760M-A WiFi', price: 130, socket: 'LGA1700', mul: 1, color: '#1b1d22', acc: '#5b6370', brand: 'MSI PRO' },
    { id: 'z790', name: 'ASUS ROG Strix Z790-E', price: 380, socket: 'LGA1700', mul: 1.04, color: '#121216', acc: '#8b1e2c', brand: 'ROG STRIX' },
    { id: 'b650hdv', name: 'ASRock B650M-HDV/M.2', price: 110, socket: 'AM5', mul: .99, color: '#1a1c20', acc: '#4a5260', brand: 'ASROCK' },
    { id: 'b650tuf', name: 'ASUS TUF Gaming B650-Plus WiFi', price: 180, socket: 'AM5', mul: 1.01, color: '#1d1f1c', acc: '#c9a13a', brand: 'TUF GAMING' },
    { id: 'b650ael', name: 'Gigabyte B650 AORUS Elite AX', price: 200, socket: 'AM5', mul: 1.02, color: '#141518', acc: '#e07a1a', brand: 'AORUS' },
    { id: 'x670tom', name: 'MSI MAG X670E Tomahawk WiFi', price: 260, socket: 'AM5', mul: 1.03, color: '#17181b', acc: '#6b6f78', brand: 'TOMAHAWK' },
    { id: 'x870tai', name: 'ASRock X870E Taichi', price: 450, socket: 'AM5', mul: 1.05, color: '#101012', acc: '#b88a4a', brand: 'TAICHI' },
    { id: 'x670hero', name: 'ASUS ROG Crosshair X670E Hero', price: 600, socket: 'AM5', mul: 1.05, color: '#0e0e10', acc: '#a8202e', brand: 'ROG HERO' },
    { id: 'b760rs', name: 'ASRock B760M Pro RS', price: 110, socket: 'LGA1700', mul: .99, color: '#1a1c20', acc: '#4a5260', brand: 'ASROCK' },
    { id: 'b760gx', name: 'Gigabyte B760 Gaming X AX', price: 160, socket: 'LGA1700', mul: 1, color: '#18191c', acc: '#5a6270', brand: 'GIGABYTE' },
    { id: 'z790tuf', name: 'ASUS TUF Gaming Z790-Plus WiFi', price: 230, socket: 'LGA1700', mul: 1.02, color: '#1d1f1c', acc: '#c9a13a', brand: 'TUF GAMING' },
    { id: 'z790tom', name: 'MSI MAG Z790 Tomahawk WiFi', price: 260, socket: 'LGA1700', mul: 1.03, color: '#17181b', acc: '#6b6f78', brand: 'TOMAHAWK' },
    { id: 'z790hero', name: 'ASUS ROG Maximus Z790 Hero', price: 600, socket: 'LGA1700', mul: 1.05, color: '#0e0e10', acc: '#a8202e', brand: 'ROG HERO' },
    { id: 'b550a', name: 'MSI B550-A PRO (DDR4)', price: 120, socket: 'AM4', ddr: 4, mul: 1, color: '#1b1d22', acc: '#5b6370', brand: 'MSI PRO' },
    { id: 'b550tuf', name: 'ASUS TUF Gaming B550-Plus (DDR4)', price: 150, socket: 'AM4', ddr: 4, mul: 1.01, color: '#1d1f1c', acc: '#c9a13a', brand: 'TUF GAMING' },
    { id: 'x570ael', name: 'Gigabyte X570 AORUS Elite (DDR4)', price: 190, socket: 'AM4', ddr: 4, mul: 1.02, color: '#141518', acc: '#e07a1a', brand: 'AORUS' },
  ],
  cpu: [
    { id: 'r56', name: 'AMD Ryzen 5 7600', price: 199, socket: 'AM5', c: 50, tdp: 65, cores: 6, l1: 'RYZEN 5', l2: '7600' },
    { id: 'r7x3d', name: 'AMD Ryzen 7 7800X3D', price: 449, socket: 'AM5', c: 84, tdp: 120, cores: 8, l1: 'RYZEN 7', l2: '7800X3D' },
    { id: 'r9', name: 'AMD Ryzen 9 7950X', price: 549, socket: 'AM5', c: 100, tdp: 170, cores: 16, l1: 'RYZEN 9', l2: '7950X' },
    { id: 'i5', name: 'Intel Core i5-14600K', price: 299, socket: 'LGA1700', c: 62, tdp: 181, cores: 14, l1: 'CORE i5', l2: '14600K' },
    { id: 'i7', name: 'Intel Core i7-14700K', price: 399, socket: 'LGA1700', c: 80, tdp: 253, cores: 20, l1: 'CORE i7', l2: '14700K' },
    { id: 'i9', name: 'Intel Core i9-14900K', price: 549, socket: 'LGA1700', c: 96, tdp: 253, cores: 24, l1: 'CORE i9', l2: '14900K' },
    { id: 'i3', name: 'Intel Core i3-14100F', price: 110, socket: 'LGA1700', c: 35, tdp: 89, cores: 4, l1: 'CORE i3', l2: '14100F' },
    { id: 'i5f', name: 'Intel Core i5-14400F', price: 200, socket: 'LGA1700', c: 52, tdp: 148, cores: 10, l1: 'CORE i5', l2: '14400F' },
    { id: 'i513', name: 'Intel Core i5-13600K', price: 260, socket: 'LGA1700', c: 60, tdp: 181, cores: 14, l1: 'CORE i5', l2: '13600K' },
    { id: 'i7f', name: 'Intel Core i7-14700F', price: 360, socket: 'LGA1700', c: 77, tdp: 219, cores: 20, l1: 'CORE i7', l2: '14700F' },
    { id: 'r58g', name: 'AMD Ryzen 5 8600G', price: 229, socket: 'AM5', c: 48, tdp: 65, cores: 6, l1: 'RYZEN 5', l2: '8600G' },
    { id: 'r596', name: 'AMD Ryzen 5 9600X', price: 279, socket: 'AM5', c: 60, tdp: 65, cores: 6, l1: 'RYZEN 5', l2: '9600X' },
    { id: 'r797', name: 'AMD Ryzen 7 9700X', price: 329, socket: 'AM5', c: 70, tdp: 65, cores: 8, l1: 'RYZEN 7', l2: '9700X' },
    { id: 'r798', name: 'AMD Ryzen 7 9800X3D', price: 479, socket: 'AM5', c: 99, tdp: 120, cores: 8, l1: 'RYZEN 7', l2: '9800X3D' },
    { id: 'r999', name: 'AMD Ryzen 9 9950X', price: 649, socket: 'AM5', c: 100, tdp: 170, cores: 16, l1: 'RYZEN 9', l2: '9950X' },
    { id: 'r55', name: 'AMD Ryzen 5 5600 (AM4)', price: 130, socket: 'AM4', c: 40, tdp: 65, cores: 6, l1: 'RYZEN 5', l2: '5600' },
    { id: 'r58x', name: 'AMD Ryzen 7 5800X (AM4)', price: 190, socket: 'AM4', c: 55, tdp: 105, cores: 8, l1: 'RYZEN 7', l2: '5800X' },
    { id: 'r57x3', name: 'AMD Ryzen 7 5700X3D (AM4)', price: 230, socket: 'AM4', c: 70, tdp: 105, cores: 8, l1: 'RYZEN 7', l2: '5700X3D' },
    { id: 'r59', name: 'AMD Ryzen 9 5950X (AM4)', price: 350, socket: 'AM4', c: 75, tdp: 105, cores: 16, l1: 'RYZEN 9', l2: '5950X' },
  ],
  cooler: [
    { id: 'wraith', name: 'AMD Wraith Stealth', price: 15, cap: 88, type: 'stock' },
    { id: 'h212', name: 'Cooler Master Hyper 212', price: 35, cap: 180, type: 'tower', top: 'HYPER 212', fan: '#1b1d22' },
    { id: 'd15', name: 'Noctua NH-D15', price: 110, cap: 250, type: 'tower', top: 'NOCTUA', fan: '#b68a6c', big: true },
    { id: 'kraken', name: 'NZXT Kraken 360 RGB', price: 170, cap: 320, type: 'aio', rgb: true, top: 'NZXT' },
    { id: 'ak400', name: 'DeepCool AK400', price: 30, cap: 190, type: 'tower', top: 'DEEPCOOL', fan: '#1b1d21' },
    { id: 'pa120', name: 'Thermalright Peerless Assassin 120 SE', price: 35, cap: 230, type: 'tower', top: 'THERMALRIGHT', fan: '#1b1d21', big: true },
    { id: 'drp5', name: 'be quiet! Dark Rock Pro 5', price: 100, cap: 270, type: 'tower', top: 'BE QUIET!', fan: '#111111', big: true },
    { id: 'lf3', name: 'Arctic Liquid Freezer III 280', price: 90, cap: 300, type: 'aio', top: 'ARCTIC' },
    { id: 'galahad', name: 'Lian Li Galahad II Trinity 240', price: 110, cap: 260, type: 'aio', rgb: true, top: 'LIAN LI' },
    { id: 'h150i', name: 'Corsair iCUE H150i Elite LCD', price: 230, cap: 340, type: 'aio', rgb: true, top: 'CORSAIR' },
  ],
  ram: [
    { id: 'lpx16', name: 'Corsair Vengeance LPX 16 GB DDR4-3200', price: 35, gb: 16, mul: .95, color: '#16171a', brand: 'VENGEANCE LPX', ddr: 4 },
    { id: 'v16', name: 'Corsair Vengeance 16 GB DDR5-5600', price: 55, gb: 16, mul: .97, color: '#202329', brand: 'VENGEANCE' },
    { id: 'v32', name: 'Corsair Vengeance 32 GB DDR5-6000', price: 100, gb: 32, mul: 1, color: '#202329', brand: 'VENGEANCE' },
    { id: 'tz5', name: 'G.Skill Trident Z5 RGB 32 GB', price: 125, gb: 32, mul: 1.01, rgb: true, color: '#c9ccd2', brand: 'TRIDENT Z5' },
    { id: 'fb64', name: 'Kingston Fury Beast 64 GB DDR5', price: 190, gb: 64, mul: 1.02, color: '#202329', brand: 'FURY BEAST' },
    { id: 'fb4', name: 'Kingston Fury Beast 16 GB DDR4-3200', price: 38, gb: 16, mul: .95, color: '#202329', brand: 'FURY BEAST', ddr: 4 },
    { id: 'rv32', name: 'G.Skill Ripjaws V 32 GB DDR4-3600', price: 60, gb: 32, mul: .97, color: '#7a1d22', brand: 'RIPJAWS V', ddr: 4 },
    { id: 'lpx32', name: 'Corsair Vengeance RGB Pro 32 GB DDR4', price: 75, gb: 32, mul: .97, color: '#16171a', brand: 'VENGEANCE', ddr: 4, rgb: true },
    { id: 'tfd', name: 'TeamGroup T-Force Delta RGB 32 GB DDR5', price: 105, gb: 32, mul: 1, color: '#e8e8ea', brand: 'T-FORCE', rgb: true },
    { id: 'fx5', name: 'G.Skill Flare X5 32 GB DDR5-6000 CL30', price: 110, gb: 32, mul: 1.015, color: '#18191c', brand: 'FLARE X5' },
    { id: 'ren48', name: 'Kingston Fury Renegade 48 GB DDR5-7200', price: 200, gb: 48, mul: 1.02, color: '#2a2c30', brand: 'RENEGADE', rgb: true },
    { id: 'dom64', name: 'Corsair Dominator Titanium 64 GB DDR5', price: 290, gb: 64, mul: 1.025, color: '#c9ccd2', brand: 'DOMINATOR', rgb: true },
    { id: 'tz96', name: 'G.Skill Trident Z5 Neo 96 GB DDR5', price: 330, gb: 96, mul: 1.02, color: '#c9ccd2', brand: 'TRIDENT Z5', rgb: true },
  ],
  ssd: [
    { id: 'p3', name: 'Crucial P3 500 GB', price: 40, gb: 500, brand: 'CRUCIAL P3' },
    { id: 'sn850', name: 'WD Black SN850X 1 TB', price: 90, gb: 1000, brand: 'WD_BLACK' },
    { id: '990', name: 'Samsung 990 Pro 2 TB', price: 170, gb: 2000, brand: 'SAMSUNG 990 PRO' },
    { id: 'nv2', name: 'Kingston NV2 1 TB', price: 55, gb: 1000, brand: 'KINGSTON NV2' },
    { id: '980', name: 'Samsung 980 1 TB', price: 70, gb: 1000, brand: 'SAMSUNG 980' },
    { id: 'sn580', name: 'WD Blue SN580 2 TB', price: 110, gb: 2000, brand: 'WD BLUE' },
    { id: 't500', name: 'Crucial T500 2 TB', price: 130, gb: 2000, brand: 'CRUCIAL T500' },
    { id: 't705', name: 'Crucial T705 2 TB (PCIe 5.0)', price: 280, gb: 2000, brand: 'CRUCIAL T705' },
    { id: '990p4', name: 'Samsung 990 Pro 4 TB', price: 320, gb: 4000, brand: 'SAMSUNG 990 PRO' },
    { id: 'rkt8', name: 'Sabrent Rocket 4 Plus 8 TB', price: 900, gb: 8000, brand: 'SABRENT ROCKET' },
  ],
  gpu: [
    { id: 'rx7600', name: 'AMD Radeon RX 7600', price: 260, g: 40, w: 165, color: '#1d1e22', acc: '#d8323a', face: 'RADEON RX 7600' },
    { id: '4060', name: 'NVIDIA GeForce RTX 4060', price: 300, g: 46, w: 115, color: '#24262b', acc: '#8bd450', face: 'GEFORCE RTX 4060' },
    { id: 'rx7700', name: 'AMD Radeon RX 7700 XT', price: 420, g: 62, w: 245, color: '#1d1e22', acc: '#d8323a', face: 'RADEON RX 7700 XT' },
    { id: '4070s', name: 'NVIDIA GeForce RTX 4070 Super', price: 600, g: 74, w: 220, color: '#2b2d31', acc: '#8bd450', face: 'RTX 4070 SUPER' },
    { id: '4080s', name: 'NVIDIA GeForce RTX 4080 Super', price: 1000, g: 88, w: 320, color: '#17181b', acc: '#8bd450', face: 'RTX 4080 SUPER', fans: 3 },
    { id: '4090', name: 'NVIDIA GeForce RTX 4090', price: 1600, g: 100, w: 450, color: '#141417', acc: '#c9ced6', face: 'GEFORCE RTX 4090', fans: 3, len: 3.3 },
    { id: 'b580', name: 'Intel Arc B580 12 GB', price: 250, g: 42, w: 190, color: '#1d1e22', acc: '#3aa0ff', face: 'INTEL ARC B580' },
    { id: '3060', name: 'NVIDIA GeForce RTX 3060 12 GB', price: 280, g: 36, w: 170, color: '#24262b', acc: '#8bd450', face: 'GEFORCE RTX 3060' },
    { id: '7600xt', name: 'AMD Radeon RX 7600 XT 16 GB', price: 320, g: 44, w: 190, color: '#1d1e22', acc: '#d8323a', face: 'RADEON RX 7600 XT' },
    { id: '4060ti', name: 'NVIDIA GeForce RTX 4060 Ti', price: 400, g: 52, w: 160, color: '#24262b', acc: '#8bd450', face: 'RTX 4060 TI' },
    { id: '7800xt', name: 'AMD Radeon RX 7800 XT', price: 500, g: 68, w: 263, color: '#1d1e22', acc: '#d8323a', face: 'RADEON RX 7800 XT' },
    { id: '5070', name: 'NVIDIA GeForce RTX 5070', price: 550, g: 76, w: 250, color: '#2b2d31', acc: '#8bd450', face: 'GEFORCE RTX 5070' },
    { id: '7900gre', name: 'AMD Radeon RX 7900 GRE', price: 550, g: 70, w: 260, color: '#1d1e22', acc: '#d8323a', face: 'RX 7900 GRE' },
    { id: '7900xt', name: 'AMD Radeon RX 7900 XT', price: 700, g: 80, w: 315, color: '#17181b', acc: '#d8323a', face: 'RADEON RX 7900 XT', fans: 3 },
    { id: '4070tis', name: 'NVIDIA GeForce RTX 4070 Ti Super', price: 800, g: 82, w: 285, color: '#2b2d31', acc: '#8bd450', face: 'RTX 4070 TI SUPER', fans: 3 },
    { id: '7900xtx', name: 'AMD Radeon RX 7900 XTX', price: 930, g: 90, w: 355, color: '#141417', acc: '#d8323a', face: 'RADEON RX 7900 XTX', fans: 3 },
    { id: '5080', name: 'NVIDIA GeForce RTX 5080', price: 1000, g: 94, w: 360, color: '#17181b', acc: '#8bd450', face: 'GEFORCE RTX 5080', fans: 3 },
    { id: '5090', name: 'NVIDIA GeForce RTX 5090', price: 2000, g: 120, w: 575, color: '#141417', acc: '#c9ced6', face: 'GEFORCE RTX 5090', fans: 3, len: 3.3 },
  ],
  psu: [
    { id: 'cx550', name: 'Corsair CX550', price: 60, watt: 550, tier: '80+ BRONZE' },
    { id: 'rm750', name: 'Corsair RM750e', price: 90, watt: 750, tier: '80+ GOLD' },
    { id: 'rm1000', name: 'Corsair RM1000x', price: 170, watt: 1000, tier: '80+ GOLD' },
    { id: 'tx1300', name: 'Seasonic Prime TX-1300', price: 300, watt: 1300, tier: '80+ TITANIUM' },
    { id: 'evga500', name: 'EVGA 500 W1', price: 45, watt: 500, tier: '80+ WHITE' },
    { id: 'tt600', name: 'Thermaltake Smart 600W', price: 50, watt: 600, tier: '80+ WHITE' },
    { id: 'a650', name: 'MSI MAG A650BN', price: 60, watt: 650, tier: '80+ BRONZE' },
    { id: 'bq750', name: 'be quiet! Pure Power 12 M 750W', price: 105, watt: 750, tier: '80+ GOLD' },
    { id: 'rm850', name: 'Corsair RM850x', price: 130, watt: 850, tier: '80+ GOLD' },
    { id: 'gx850', name: 'Seasonic Focus GX-850', price: 130, watt: 850, tier: '80+ GOLD' },
    { id: 'thor', name: 'ASUS ROG Thor 1200W', price: 330, watt: 1200, tier: '80+ PLATINUM' },
    { id: 'hx1500', name: 'Corsair HX1500i', price: 350, watt: 1500, tier: '80+ PLATINUM' },
  ],
  fans: [
    { id: 'p12', name: 'Arctic P12 PWM (4-pack)', price: 35, cool: 1.1 },
    { id: 'sl120', name: 'Lian Li UNI FAN SL120 RGB (4-pack)', price: 90, cool: 1.1, rgb: true },
    { id: 'p14', name: 'Arctic P14 Max (4-pack)', price: 45, cool: 1.12 },
    { id: 'sw4', name: 'be quiet! Silent Wings 4 (4-pack)', price: 95, cool: 1.12 },
    { id: 't30', name: 'Phanteks T30-120 (4-pack)', price: 120, cool: 1.14 },
    { id: 'nfa12', name: 'Noctua NF-A12x25 (4-pack)', price: 130, cool: 1.15 },
    { id: 'qx120', name: 'Corsair iCUE LINK QX120 RGB (4-pack)', price: 180, cool: 1.12, rgb: true },
  ],
};
const SPEC = {
  mobo: p => `<span class="tag">${p.socket}</span><span class="tag">DDR${p.ddr || 5}</span>${p.mul > 1 ? `+${Math.round((p.mul - 1) * 100)}% performance` : p.mul < 1 ? 'budget VRM' : 'standard VRM'}`,
  cpu: p => `<span class="tag">${p.socket}</span>${p.cores} cores · ${p.tdp} W · CPU score ${p.c}`,
  cooler: p => `Handles up to ${p.cap} W${p.rgb ? ' · RGB' : ''}`,
  ram: p => `<span class="tag">DDR${p.ddr || 5}</span>${p.gb} GB · 2 sticks · dual channel${p.rgb ? ' · RGB' : ''}`,
  ssd: p => `NVMe M.2 · ${gbTxt(p.gb)}`,
  gpu: p => `GPU score ${p.g} · draws ${p.w} W`,
  psu: p => `${p.watt} W · ${p.tier} · modular`,
  fans: p => `3 front intake + 1 rear${p.rgb ? ' · RGB' : ' · quiet'}`,
};
// adapt Rig Rush part data to the SVG product-shot drawer
const VRAM = { rx7600: 8, '4060': 8, rx7700: 12, '4070s': 12, '4080s': 16, '4090': 24, b580: 12, '3060': 12, '7600xt': 16, '4060ti': 8, '7800xt': 16, '5070': 12, '7900gre': 16, '7900xt': 20, '4070tis': 16, '7900xtx': 24, '5080': 16, '5090': 32 };
function artFor(cat, p) {
  try {
    switch (cat) {
      case 'mobo': return partArt('mobo', { ...p, form: /\dM[- ]/.test(p.name) ? 'mATX' : 'ATX', ram: 'DDR' + (p.ddr || 5), price: p.price });
      case 'cpu': return partArt('cpu', p);
      case 'cooler': return partArt('cooler', { ...p, cap: p.type === 'stock' ? 0 : p.cap, aio: p.type === 'aio' ? 360 : 0, h: p.big ? 165 : 155 });
      case 'ram': return partArt('ram', { ...p, type: 'DDR' + (p.ddr || 5), sticks: 2 });
      case 'ssd': return partArt('storage', { ...p, tb: p.gb / 1000, speed: 4 });
      case 'gpu': return partArt('gpu', { ...p, perf: p.g, len: p.fans === 3 ? (p.len ? 336 : 310) : p.g > 60 ? 270 : 240, vram: VRAM[p.id] || 8 });
      case 'psu': return partArt('psu', { ...p, w: p.watt, tier: /TITANIUM|PLATINUM/.test(p.tier) ? 3 : /GOLD/.test(p.tier) ? 2 : 1 });
      case 'fans': return partArt('fans', p);
    }
  } catch (e) {}
  return '';
}
const OSES = [
  { id: 'win', name: 'Windows 11 Home', price: 139, desc: '$139 license. Every game and anti-cheat works.', col: '#3aa0ff' },
  { id: 'ubuntu', name: 'Ubuntu 24.04 LTS', price: 0, desc: 'Free. Developers and render farms love it.', col: '#ff7a3a' },
  { id: 'steamos', name: 'SteamOS', price: 0, desc: 'Free. Couch gaming with a controller.', col: '#7fb6ff' },
];
const JOBS = [
  { u: 'student_on_ramen', c: '#ffd36b', t: 'First PC for uni. Fortnite and homework. I saved every dollar for this.', budget: 1000, min: 44000, ram: 16, ssd: 500, os: 'win' },
  { u: 'esports_gremlin', c: '#7ee0c3', t: '1080p esports box. Needs to push high frames in shooters. Nothing fancy.', budget: 1100, min: 52000, ram: 16, ssd: 500, os: 'win' },
  { u: 'team_red_forever', c: '#ff8a8a', t: '1440p rig, AM5 ONLY, and Linux please. Proton runs everything I play.', budget: 1450, min: 62000, ram: 32, ssd: 1000, plat: 'AM5', os: 'ubuntu' },
  { u: 'rgb_or_die', c: '#c99bff', t: 'If it does not glow, I do not want it. 1440p high settings.', budget: 1800, min: 66000, ram: 32, ssd: 1000, rgb: true, os: 'win' },
  { u: 'render_goblin', c: '#9ad1ff', t: 'I edit 4K video all day on Linux. Give me cores and 64 GB. Games are a bonus.', budget: 2300, min: 68000, ram: 64, ssd: 2000, cpu: 95, os: 'ubuntu' },
  { u: 'couch_gamer', c: '#a6f08a', t: 'Living-room box for the TV. Controller only, boots straight into games.', budget: 1200, min: 56000, ram: 16, ssd: 1000, os: 'steamos' },
  { u: 'streamer_wannabe', c: '#ffb08a', t: 'Game and stream at the same time without dropping frames.', budget: 2150, min: 76000, ram: 32, ssd: 1000, cpu: 74, os: 'win' },
  { u: 'no_budget_dad', c: '#ffe08a', t: 'Best rig money can buy for my kid’s birthday. Make it glow.', budget: 3800, min: 93000, ram: 32, ssd: 2000, rgb: true, os: 'win' },
];
const REVIEWS = {
  1: ['Bro what did you build me. Returning it.', 'It doesn’t even do what I asked. Never again.'],
  2: ['It works, mostly. Something rattles when I move it.', 'Took a couple of tries to boot. Meh.'],
  3: ['Works fine. Does what I asked. Solid.', 'Runs everything I play. Cable management is acceptable.'],
  4: ['Honestly better than I expected. Runs cool and quiet.', 'Fast build, great frames. Already told my friends.'],
  5: ['ABSOLUTE UNIT. Posted first try and benchmarks like a monster.', 'This builder is the real deal. Fast, clean and over-delivered.'],
};
const NAMES = ['Maya', 'Dev', 'Jonas', 'Priya', 'Leo', 'Kai', 'Sofia', 'Omar', 'Rin', 'Tess'];
const CHAT = [
  'Is that the PC shop? My GPU fan sounds like a jet engine.',
  'I heard you can build a whole rig in under two minutes.',
  'Rain again. Good thing PCs don’t need umbrellas.',
  'My cousin put thermal paste on the wrong side. Don’t be my cousin.',
  'Ever seen a CPU socket with bent pins? Pure horror.',
  'RGB adds ten frames per second. Everyone knows that.',
  'The noodle place stays open till 4. Fuel for late builds.',
  'Forgot the front panel cable once. Pressed power for ten minutes.',
  'Pro tip: tighten the GPU bracket. Sag is real.',
  'Some guy across the street is looking for a builder.',
];

/* =================== STATE =================== */
const S = { mode: 'menu', done: 0, cash: 0, karma: 0, inst: {}, groups: {}, paste: false, screws: {}, plugs: {}, os: null, sel: null, tab: 'mobo', strikes: 0, elapsed: 0, powered: false, busy: false, mute: false, job: null, focus: null, carry: null, rattle: false };
const I = S.inst;
const SAVE = 'rigrush.v2';
try { const d = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (d) Object.assign(S, { done: d.done || 0, cash: d.cash || 0, karma: d.karma || 0, upg: d.upg || {}, inv: d.inv || {}, orders: d.orders || [], debt: d.debt || 0 }); } catch (e) {}
S.upg = S.upg || {}; S.inv = S.inv || {}; S.orders = S.orders || []; S.debt = S.debt || 0; S.fromInv = {};
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify({ done: S.done, cash: S.cash, karma: S.karma, upg: S.upg, inv: S.inv, orders: S.orders, debt: S.debt })); } catch (e) {} };

/* =================== DAILY CONTRACT: same customer for every player each day, one ranked try =================== */
const EPOCH = Date.UTC(2026, 11, 1);
const DAY = Math.floor((Date.now() - EPOCH) / 86400000) + 1;
const D = { result: null, server: null };
const dstore = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
async function api(path, body) {
  try {
    const r = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined);
    if (!r.ok) return null; const d = await r.json(); return d && d.status !== 'error' ? d : null;
  } catch (e) { return null; }
}
// a twist that changes the rules for everyone today
const TWISTS = [
  { id: 'heat', name: 'Heatwave', icon: '🔥', desc: 'Coolers lose 20% of their capacity today.' },
  { id: 'cut', name: 'Budget cut', icon: '✂️', desc: 'The customer’s budget is 12% lower.' },
  { id: 'fever', name: 'Benchmark fever', icon: '📈', desc: 'The RigMark target is 10% higher.' },
  { id: 'rgb', name: 'RGB Friday', icon: '🌈', desc: 'Must have at least 2 RGB parts.' },
  { id: 'linux', name: 'Linux Day', icon: '🐧', desc: 'Ubuntu only. No exceptions.' },
  { id: 'oc', name: 'Overclock Day', icon: '⚡', desc: '+6% RigMark for everyone, but CPUs run 15% hotter.' },
  { id: 'storage', name: 'Data hoarder', icon: '💾', desc: 'Needs double the storage.' },
  { id: 'rush', name: 'Rush order', icon: '⏱️', desc: 'The speed bonus counts double.' },
];
const TWIST = TWISTS[(DAY * 3 + 1) % TWISTS.length];
const twistOn = id => !!(S.job && S.job.daily && TWIST.id === id);
function dailyJob() {
  const base = JOBS[(DAY * 5 + 3) % JOBS.length], wob = ((DAY * 7919) % 11 - 5) / 100;
  const j = { ...base, id: 'daily-' + DAY, daily: true, budget: Math.round(base.budget * (1 + wob) / 10) * 10, min: Math.round(base.min * (1 + wob / 2) / 500) * 500 };
  if (TWIST.id === 'cut') j.budget = Math.round(j.budget * .88 / 10) * 10;
  if (TWIST.id === 'fever') j.min = Math.round(j.min * 1.1 / 500) * 500;
  if (TWIST.id === 'rgb') j.rgb = true;
  if (TWIST.id === 'linux') j.os = 'ubuntu';
  if (TWIST.id === 'storage') j.ssd = j.ssd * 2;
  return j;
}
const twistHtml = () => `<div class="twist"><b>${TWIST.icon} Today’s twist: ${esc(TWIST.name)}</b><span>${esc(TWIST.desc)}</span></div>`;
const DAILY = dailyJob();
function dailyScore(C, J) {
  if (!C.passed) return clamp(10 + C.stars * 2 - C.strikes * 5, 0, 25);
  const sm = TWIST.id === 'rush' ? 2 : 1, speed = clamp(Math.round(15 * sm * (1 - (C.secs - 120) / 480)), 0, 15 * sm);
  const perf = clamp(Math.round((C.final / J.min - 1) * 60), 0, 10);
  const value = clamp(Math.round((1 - C.cost / J.budget) * 40), 0, 5);
  return clamp(45 + C.stars * 5 + speed + perf + value - C.strikes * 6, 0, 100);
}
const shareDaily = r => `🖥️ Rig Rush Daily #${DAY} · ${r.score}/100\n${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)} · RigMark ${num(r.final)} · ${mmss(r.secs)}${r.streak > 1 ? ' · 🔥' + r.streak : ''}`;
function renderDaily(el, full) {
  const r = D.result, sv = D.server || {}, me = sv.username, top = sv.top || [];
  el.innerHTML = `<div class="daily"><div class="dh">★ Daily Contract #${DAY}${r.streak > 1 ? ` · 🔥 ${r.streak}-day streak` : ''}</div>
    <div class="big2">${r.score}<span style="font-size:18px;color:var(--mute)"> / 100</span></div>
    ${full ? `<div class="share">${esc(shareDaily(r))}</div>${sv.username && sv.username !== 'anonymous' ? `<button class="btn pri" data-comment="1" style="width:100%;margin-bottom:8px">💬 Post my score as a comment</button>` : ''}` : '<p>Done for today. New customer at 00:00 UTC. Career jobs are still open.</p>'}
    ${top.length ? `<div style="margin-top:8px">${top.map((e, i) => `<div class="lbl ${e.member === me ? 'me' : ''}"><span>${i + 1}. u/${esc(e.member)}</span><span>${e.score}</span></div>`).join('')}${sv.rank ? `<p style="margin-top:6px">You’re #${sv.rank} of ${sv.players}</p>` : ''}</div>` : (full ? '<p>The leaderboard shows up when you play on Reddit.</p>' : '')}
  </div>`;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-comment]'); if (!b || !D.result) return;
  b.disabled = true; b.textContent = 'Posting…';
  const ok = await api('comment', { text: shareDaily(D.result) + '\n\n*Built in Rig Rush: Daily Build*' });
  b.textContent = ok ? '✓ Posted to the comments' : 'Could not post. Try again'; b.disabled = !!ok;
  toast(ok ? 'Your score is in the comments. Go flex.' : 'Could not post the comment.', ok ? 'ok' : 'bad');
});
async function finishDaily(C, J) {
  const el = $('#rDaily'), score = dailyScore(C, J);
  const result = { score, stars: C.stars, final: C.final, secs: C.secs, passed: C.passed, user: J.u };
  D.result = { ...result, streak: 1 }; renderDaily(el, true);
  const saved = await api('submit', { day: DAY, result });
  let streak;
  if (saved) { streak = saved.streak; D.server = { ...(D.server || {}), top: saved.top, rank: saved.rank, players: saved.players }; }
  else { const st = dstore.get('rr:streak') || { last: 0, n: 0 }; streak = st.last === DAY ? st.n : st.last === DAY - 1 ? st.n + 1 : 1; dstore.set('rr:streak', { last: DAY, n: streak }); }
  D.result = { ...result, streak }; dstore.set('rr:daily:' + DAY, D.result);
  renderDaily(el, true);
}
function fillStartDaily() {
  const el = $('#stDaily');
  if (D.result) { renderDaily(el, false); return; }
  const os = OSES.find(o => o.id === DAILY.os);
  el.innerHTML = `<div class="daily"><div class="dh">★ Today’s Daily Contract #${DAY}</div>
    <p><b>u/${esc(DAILY.u)}</b>: “${esc(DAILY.t)}” Budget ${fmt(DAILY.budget)}, RigMark ${num(DAILY.min)}+, ${esc(os.name)}.</p>
    ${twistHtml()}
    <p style="margin-top:6px">Same customer for everyone today. <b>One try, ranked.</b></p>
    <button class="btn pri big" id="bQuick" style="width:100%;margin-top:10px">★ Start the Daily now (straight to the bench)</button>
    <p style="margin-top:6px;font-size:13px;color:var(--mute)">Or hit the street and find the gold ★ outside your shop.</p></div>`;
  $('#bQuick').onclick = quickDaily;
}
function quickDaily() {
  const n = npcs.find(x => x.kind === 'customer' && x.job.daily);
  $('#bStart').click();
  if (!n || D.result) return;
  acceptJob(n);
  fadeTo(() => { placePlayerAtBench(); camera.position.copy(HOME.pos); controls.target.copy(HOME.tgt); setMode('build'); toast(`${TWIST.icon} ${TWIST.name}: ${TWIST.desc}`, 'ok'); });
}

/* =================== AUDIO =================== */
let AC = null, master = null, amb = null, musicGain = null;
function ac() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = S.mute ? 0 : 1; master.connect(AC.destination); } catch (e) { return null; } }
  if (AC.state === 'suspended') AC.resume().catch(() => {});
  return AC;
}
function tone(f, d = .12, type = 'square', v = .05, slide = 0, at = 0) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = (at || a.currentTime);
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(master); o.start(t); o.stop(t + d + .02);
}
let noiseBuf = null;
function noise() { const a = ac(); if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = a.createBufferSource(); s.buffer = noiseBuf; return s; }
function burst(freq, d, v, type = 'lowpass', at = 0) {
  const a = ac(); if (!a) return; const s = noise(), f = a.createBiquadFilter(), g = a.createGain(), t = at || a.currentTime;
  f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + d + .02);
}
const sfx = {
  click: () => tone(1200, .04, 'square', .025),
  place: () => { tone(200, .14, 'triangle', .14, 80); setTimeout(() => tone(1600, .035, 'square', .03), 110); },
  pop: () => tone(500, .08, 'sine', .08, 900),
  err: () => tone(160, .22, 'sawtooth', .06, 110),
  ok: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, .16, 'triangle', .07), i * 90)),
  beep: () => tone(1046, .2, 'square', .045),
  tick: () => tone(2400, .015, 'square', .012),
  screw: () => { for (let i = 0; i < 5; i++) setTimeout(() => burst(3200, .03, .12, 'bandpass'), i * 70); setTimeout(() => tone(900, .05, 'square', .03), 380); },
  plug: () => { burst(1500, .05, .25, 'bandpass'); setTimeout(() => tone(240, .06, 'square', .06), 40); },
  step: (inside) => burst(inside ? 900 : 600, .07, inside ? .16 : .22, 'lowpass'),
  chime: () => { tone(1318, .5, 'sine', .06); setTimeout(() => tone(988, .7, 'sine', .06), 220); },
  honk: () => { tone(350, .35, 'sawtooth', .05); tone(440, .35, 'sawtooth', .04); },
  blip: (p) => tone(p * (0.9 + Math.random() * .25), .05, 'square', .018),
  thud: () => { burst(160, .35, .7, 'lowpass'); tone(70, .3, 'sine', .25, 35); },
  oof: () => tone(330, .32, 'sawtooth', .035, 130),
  cash: () => [988, 1318].forEach((f, i) => setTimeout(() => tone(f, .18, 'triangle', .07), i * 110)),
};
let hum = null;
function humOn(on) {
  const a = ac(); if (!a) return;
  if (on && !hum) { const s = noise(); s.loop = true; const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; const g = a.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(.05, a.currentTime + 1.2); s.connect(f).connect(g).connect(master); s.start(); hum = { s, g }; }
  else if (!on && hum) { const h = hum; hum = null; h.g.gain.linearRampToValueAtTime(0, a.currentTime + .6); setTimeout(() => h.s.stop(), 700); }
}
function startAmbience() {
  const a = ac(); if (!a || amb) return;
  const mk = (type, freq, v) => { const s = noise(); s.loop = true; const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq; const g = a.createGain(); g.gain.value = v; s.connect(f).connect(g).connect(master); s.start(); return g; };
  amb = { rain: mk('highpass', 1400, .04), city: mk('lowpass', 180, .07), cars: [] };
  musicGain = a.createGain(); musicGain.gain.value = 0; const mf = a.createBiquadFilter(); mf.type = 'lowpass'; mf.frequency.value = 2400; musicGain.connect(mf).connect(master); amb.mf = mf;
  const m2f = m => 440 * Math.pow(2, (m - 69) / 12);
  const chords = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]];
  const beat = 60 / 76; let step = 0, next = a.currentTime + .2;
  const out = (o, g) => { o.connect(g).connect(musicGain); };
  setInterval(() => {
    while (next < a.currentTime + .4) {
      const bar = Math.floor(step / 8) % 4, s = step % 8, t = next;
      if (s === 0) chords[bar].forEach(n => { const o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.value = m2f(n - 12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.035, t + .4); g.gain.linearRampToValueAtTime(0, t + beat * 4); out(o, g); o.start(t); o.stop(t + beat * 4 + .05); });
      if (s === 0 || s === 5) { const o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(40, t + .2); g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .25); out(o, g); o.start(t); o.stop(t + .3); }
      if (s === 4) { const n = noise(), f = a.createBiquadFilter(), g = a.createGain(); f.type = 'bandpass'; f.frequency.value = 1800; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .15); n.connect(f).connect(g).connect(musicGain); n.start(t); n.stop(t + .2); }
      if (s % 2 === 1) { const n = noise(), f = a.createBiquadFilter(), g = a.createGain(); f.type = 'highpass'; f.frequency.value = 7000; g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.001, t + .04); n.connect(f).connect(g).connect(musicGain); n.start(t); n.stop(t + .06); }
      if (Math.random() < .3) { const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = m2f(pick(chords[bar]) + 12); g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.001, t + .5); out(o, g); o.start(t); o.stop(t + .55); }
      next += beat / 2; step++;
    }
  }, 120);
}
function carVoice() { const a = ac(); if (!a || !amb) return null; const s = noise(); s.loop = true; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 260; f.Q.value = .7; const g = a.createGain(); g.gain.value = 0; s.connect(f).connect(g).connect(master); s.start(); return g; }

/* =================== RENDERER =================== */
const canvas = $('#c');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('#boot').textContent = 'This game needs WebGL, which this browser has turned off.'; throw e; }
const PR = Math.min(devicePixelRatio, isTouch ? 1.5 : 1.75);
renderer.setPixelRatio(PR);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const pmrem = new THREE.PMREMGenerator(renderer);

/* shared helpers */
const MC = {};
function mat(c, r = .5, m = .1) { const k = c + '|' + r + '|' + m; return MC[k] || (MC[k] = new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMapIntensity: .5 })); }
function glow(c, k = 3) { const m = new THREE.MeshBasicMaterial({ color: c }); m.color.multiplyScalar(k); return m; }
function box(w, h, d, M, x = 0, y = 0, z = 0, p) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; }
function cyl(r1, r2, h, M, axis = 'y', seg = 28) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), M); if (axis === 'z') o.rotation.x = Math.PI / 2; if (axis === 'x') o.rotation.z = Math.PI / 2; o.castShadow = o.receiveShadow = true; return o; }
function canvasTex(draw, w = 512, h = 128) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function fitText(g, text, size, weight, family, maxW) { let s = size; do { g.font = `${weight} ${s}px ${family}`; s -= 2; } while (g.measureText(text).width > maxW && s > 8); }
function label(text, sub, bg = '#15181c', fg = '#ffffff', acc, w = 512, h = 128) {
  return new THREE.MeshStandardMaterial({ roughness: .55, metalness: .15, envMapIntensity: .3, map: canvasTex((g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    if (acc) { g.fillStyle = acc; g.fillRect(0, H - H * .09, W, H * .09); }
    g.fillStyle = fg; g.textBaseline = 'middle';
    fitText(g, text, Math.round(H * .46), 700, '"Chakra Petch", sans-serif', W * .9); g.fillText(text, W * .05, sub ? H * .38 : H * .5);
    if (sub) { g.globalAlpha = .72; fitText(g, sub, Math.round(H * .22), 600, 'Barlow, sans-serif', W * .9); g.fillText(sub, W * .052, H * .76); }
  }, w, h) });
}
function plane(w, h, M) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), M); }
function spriteTex(draw, s = 128) { const t = canvasTex(draw, s, s); return t; }
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* =================== BENCH SCENE (1 unit = 10 cm) =================== */
const scene = new THREE.Scene();
scene.background = new THREE.Color('#0b1315');
scene.fog = new THREE.Fog('#0b1315', 18, 34);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
const camera = new THREE.PerspectiveCamera(38, 1, .1, 100);
const HOME = { pos: new THREE.Vector3(5.2, 5.4, 10.2), tgt: new THREE.Vector3(.1, 2.5, 0) };
camera.position.copy(HOME.pos);
const controls = new OrbitControls(camera, canvas);
controls.target.copy(HOME.tgt); controls.enableDamping = true; controls.dampingFactor = .08;
controls.minDistance = 2.4; controls.maxDistance = 16; controls.maxPolarAngle = 1.52; controls.screenSpacePanning = true; controls.enabled = false;
controls.addEventListener('start', () => { S.focus = null; });
scene.add(new THREE.HemisphereLight('#bfe6ff', '#2a1a10', .55));
const key = new THREE.SpotLight('#fff1dc', 3.2, 40, .55, .6, 0);
key.position.set(4, 12, 7); key.target.position.set(0, 2, 0); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .02;
scene.add(key, key.target);
const fillL = new THREE.DirectionalLight('#6fb7ff', .55); fillL.position.set(-8, 5, 4); scene.add(fillL);
const lampL = new THREE.PointLight('#ffb36b', 2.2, 14, 0); lampL.position.set(-5.2, 5.6, 1.5); scene.add(lampL);
const inner = new THREE.PointLight('#ffffff', 0, 5.5, 1); inner.position.set(.2, 2.8, .4);

let cur = { spin: [], rgb: [] };
function rgbMat(base = '#1a1a1a') { const m = new THREE.MeshStandardMaterial({ color: base, emissive: '#ffffff', emissiveIntensity: 0, roughness: .35, metalness: .1 }); cur.rgb.push(m); return m; }
const bladeM = new THREE.MeshStandardMaterial({ color: '#2b2f35', roughness: .5, metalness: .1 });
const bladeRgbM = new THREE.MeshStandardMaterial({ color: '#e9ecf2', roughness: .3, transparent: true, opacity: .88 });
function makeFan(s, rgb, frameCol = '#17191d', bladeCol) {
  const g = new THREE.Group(), fm = mat(frameCol, .7, .2), d = s * .22, b = s * .07;
  [[0, s / 2 - b / 2, s, b], [0, -s / 2 + b / 2, s, b], [s / 2 - b / 2, 0, b, s], [-s / 2 + b / 2, 0, b, s]].forEach(([x, y, w, h]) => box(w, h, d, fm, x, y, 0, g));
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, c]) => { const p = cyl(s * .05, s * .05, d * 1.05, mat('#0b0b0c', .9, 0), 'z', 8); p.position.set(a * s * .42, c * s * .42, 0); g.add(p); });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(s * .43, s * .035, 8, 48), rgb ? rgbMat('#cfd3da') : fm); ring.position.z = d * .3; g.add(ring);
  const rot = new THREE.Group(); g.add(rot);
  const hub = cyl(s * .14, s * .14, d * .7, rgb ? bladeRgbM : mat('#22252a', .5, .2), 'z'); rot.add(hub);
  const bg = new THREE.BoxGeometry(s * .29, s * .15, s * .012), bm = rgb ? bladeRgbM : (bladeCol ? mat(bladeCol, .6, 0) : bladeM);
  for (let i = 0; i < 7; i++) { const p = new THREE.Group(); p.rotation.z = i / 7 * Math.PI * 2; const bl = new THREE.Mesh(bg, bm); bl.position.x = s * .27; bl.rotation.x = .5; bl.rotation.y = .15; p.add(bl); rot.add(p); }
  // struts at the back
  for (let i = 0; i < 4; i++) { const st = box(s * .44, s * .025, s * .02, fm, 0, 0, -d * .45, g); st.rotation.z = i * Math.PI / 2 + Math.PI / 4; st.position.set(Math.cos(st.rotation.z) * s * .22, Math.sin(st.rotation.z) * s * .22, -d * .45); }
  cur.spin.push(rot);
  return g;
}
// room
box(15, .35, 7.5, mat('#4a2f1d', .62, .05), 0, -.175, .6, scene).castShadow = false;
box(7.2, .02, 4.4, mat('#1a1d20', .9, 0), .3, .01, .5, scene).castShadow = false;
{
  const pegTex = canvasTex((g, W, H) => { g.fillStyle = '#16282c'; g.fillRect(0, 0, W, H); g.fillStyle = '#0c1517'; for (let y = 16; y < H; y += 32) for (let x = 16; x < W; x += 32) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } }, 256, 256);
  pegTex.wrapS = pegTex.wrapT = THREE.RepeatWrapping; pegTex.repeat.set(10, 5);
  const wall = plane(30, 14, new THREE.MeshStandardMaterial({ map: pegTex, roughness: .9 })); wall.position.set(0, 6, -3.4); wall.receiveShadow = true; scene.add(wall);
  const mug = new THREE.Group(); mug.position.set(-4.6, 0, 2.2); scene.add(mug);
  const m = cyl(.36, .32, .8, mat('#d8d2c4', .4, 0)); m.position.y = .4; mug.add(m); const h = new THREE.Mesh(new THREE.TorusGeometry(.2, .06, 8, 20), mat('#d8d2c4', .4, 0)); h.position.set(.4, .42, 0); mug.add(h);
  const sd = new THREE.Group(); sd.position.set(3.9, .1, 2.6); sd.rotation.y = .5; scene.add(sd);
  const hd = cyl(.1, .12, .9, mat('#ff6a2b', .5, 0), 'x'); hd.position.x = -.45; sd.add(hd); const sh = cyl(.025, .025, .9, mat('#c9ced6', .25, .9), 'x'); sh.position.x = .45; sd.add(sh);
  [[-5.6, 0, -1.6, 1.6, 1.1, 1.3, '#b98a5a'], [-5.5, 1.1, -1.7, 1.3, .7, 1.1, '#a87a4c'], [5.6, 0, -1.4, 1.8, .9, 1.4, '#b98a5a']].forEach(([x, y, z, w, h, d, c]) => box(w, h, d, mat(c, .85, 0), x, y + h / 2, z, scene));
}
// case
const caseG = new THREE.Group(); caseG.position.y = .14; scene.add(caseG); caseG.add(inner);
{
  const cM = mat('#252a31', .42, .65), tray = mat('#1b1f24', .55, .55);
  box(4.4, .07, 2.2, cM, 0, .035, 0, caseG); box(4.4, .07, 2.2, cM, 0, 4.765, 0, caseG);
  box(4.4, 4.8, .07, tray, 0, 2.4, -1.065, caseG);
  const meshTex = canvasTex((g, W, H) => { g.fillStyle = '#202429'; g.fillRect(0, 0, W, H); g.fillStyle = '#0d0f12'; for (let y = 6; y < H; y += 12) for (let x = (y / 12 % 2) * 6 + 6; x < W; x += 12) { g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill(); } }, 256, 256);
  meshTex.wrapS = meshTex.wrapT = THREE.RepeatWrapping; meshTex.repeat.set(2, 4);
  box(.07, 4.8, 2.2, new THREE.MeshStandardMaterial({ map: meshTex, roughness: .6, metalness: .4 }), -2.165, 2.4, 0, caseG);
  box(.07, 4.8, 2.2, cM, 2.165, 2.4, 0, caseG);
  box(.04, 4.8, .05, mat('#3a414b', .3, .8), -2.15, 2.4, 1.1, caseG); box(4.4, .04, .05, mat('#3a414b', .3, .8), 0, 4.78, 1.1, caseG); box(4.4, .04, .05, mat('#3a414b', .3, .8), 0, .02, 1.1, caseG);
  for (let i = 0; i < 6; i++) box(.02, .13, .9, mat('#30363e', .4, .7), 2.13, 2.25 - i * .2, -.45, caseG);
  [3.5, 2.4, 1.4].forEach(y => box(.14, .6, .02, mat('#0b0c0e', .9, 0), -.88, y, -1.025, caseG));
  [[-.45, 1.4], [-.45, 2.8], [-.45, 4.2], [.65, 1.4], [.65, 2.8], [.65, 4.2], [1.75, 1.4], [1.75, 2.8], [1.75, 4.2]].forEach(([x, y]) => { const s = cyl(.04, .04, .05, mat('#c9a646', .3, .9), 'z', 6); s.position.set(x, y, -1.01); caseG.add(s); });
  [[-1.9, -.8], [1.9, -.8], [-1.9, .8], [1.9, .8]].forEach(([x, z]) => { const f = cyl(.16, .2, .14, mat('#111', .8, 0)); f.position.set(x, -.07, z); caseG.add(f); });
  // front panel I/O on top
  box(.9, .04, .3, mat('#111', .6, .2), -1.4, 4.81, .5, caseG);
  const pb = cyl(.07, .07, .03, mat('#c9ced6', .3, .9)); pb.position.set(-1.75, 4.83, .5); caseG.add(pb);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(4.4, 4.8, .05), new THREE.MeshPhysicalMaterial({ color: '#9fd2e0', transparent: true, opacity: .16, roughness: .05, envMapIntensity: 1 }));
  glass.position.set(5.0, 2.35, -2.7); glass.rotation.set(-.12, -.25, 0); scene.add(glass);
}
// detailed textures
function pcbTex(base, brand, socket) {
  return canvasTex((g, W, H) => {
    g.fillStyle = base; g.fillRect(0, 0, W, H);
    const c = new THREE.Color(base); const lt = '#' + c.clone().offsetHSL(0, .05, .07).getHexString();
    g.strokeStyle = lt; g.globalAlpha = .6; g.lineWidth = 1.4; seed = 7;
    for (let i = 0; i < 180; i++) { let x = rnd() * W, y = rnd() * H; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { const d = 15 + rnd() * 70, dir = Math.floor(rnd() * 8) * Math.PI / 4; x += Math.cos(dir) * d; y += Math.sin(dir) * d; g.lineTo(x, y); } g.stroke(); }
    g.globalAlpha = 1; g.fillStyle = '#b89a4a'; for (let i = 0; i < 90; i++) g.fillRect(rnd() * W, rnd() * H, 4, 3);
    g.fillStyle = '#0d0e10'; for (let i = 0; i < 26; i++) { const w = 8 + rnd() * 22; g.fillRect(rnd() * W, rnd() * H, w, w * .7); }
    const P = (lx, ly) => [(lx + 1.22) / 2.44 * W, (1.525 - ly) / 3.05 * H];
    g.fillStyle = 'rgba(255,255,255,.78)'; g.font = '600 12px Barlow, sans-serif';
    [['PCIE_X16', .1, -.32], ['PCIE_X1', .2, -.97], ['DIMM_A2', -.72, 1.35], ['DIMM_B2', -.42, 1.35], ['CPU_FAN', -.2, 1.25], ['M2_1', -.55, .2], ['ATX_PWR', -1.15, .85], ['JFP1', -1.0, -1.25], ['SYS_FAN1', -.75, 1.45], ['BIOS', .55, -.65]].forEach(([t, x, y]) => { const [px, py] = P(x, y); g.fillText(t, px, py); });
    g.font = '700 26px "Chakra Petch", sans-serif'; g.fillStyle = 'rgba(255,255,255,.55)'; const [bx, by] = P(-.95, -.7); g.fillText(brand, bx, by);
    g.font = '600 14px Barlow'; g.fillText(socket, bx, by + 22);
    [[-1.1, -1.4], [-1.1, 0], [-1.1, 1.4], [0, -1.4], [0, 0], [0, 1.4], [1.1, -1.4], [1.1, 0], [1.1, 1.4]].forEach(([x, y]) => { const [px, py] = P(x, y); g.fillStyle = '#c9ced6'; g.beginPath(); g.arc(px, py, 9, 0, 7); g.fill(); g.fillStyle = '#555'; g.beginPath(); g.arc(px, py, 4, 0, 7); g.fill(); });
  }, 512, 640);
}
const grilleTex = canvasTex((g, W, H) => { g.fillStyle = '#15171a'; g.fillRect(0, 0, W, H); g.fillStyle = '#050506'; for (let y = 8; y < H; y += 13) for (let x = (Math.floor(y / 13) % 2) * 7 + 6; x < W; x += 14) { g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.lineTo(x + Math.cos(a) * 5.5, y + Math.sin(a) * 5.5); } g.fill(); } g.strokeStyle = '#2a2d33'; g.lineWidth = 6; g.beginPath(); g.arc(W / 2, H / 2, W * .4, 0, 7); g.stroke(); g.beginPath(); g.arc(W / 2, H / 2, W * .12, 0, 7); g.stroke(); }, 256, 256);
const backplateTex = (txt, acc) => canvasTex((g, W, H) => { g.fillStyle = '#26292e'; g.fillRect(0, 0, W, H); g.fillStyle = '#121316'; for (let i = 0; i < 10; i++) g.fillRect(W * .68 + i * 14, H * .2, 7, H * .6); g.fillStyle = acc; g.fillRect(0, H * .9, W, H * .04); g.fillStyle = 'rgba(255,255,255,.7)'; fitText(g, txt, 42, 700, '"Chakra Petch"', W * .55); g.fillText(txt, W * .05, H * .55); }, 1024, 256);

/* slots */
const SLOT = {
  mobo: { p: [.65, 2.8, -1], s: [2.44, 3.05, .1] }, cpu: { p: [1, 3.6, -.94], s: [.6, .6, .14] },
  cooler: { p: [1, 3.6, -.35], s: [1.05, 1.15, 1.2] }, ram: { p: [.25, 3.4, -.78], s: [.42, 1.38, .38] },
  ssd: { p: [.55, 2.85, -.95], s: [.95, .4, .14] }, gpu: { p: [.3, 2.1, -.32], s: [3.1, .58, 1.28] },
  psu: { p: [1.3, .52, -.3], s: [1.5, .86, 1.4] }, fans: { p: [-1.95, 2.5, -.1], s: [.32, 3.9, 1.3] },
};
const B = {
  mobo(it) {
    const g = new THREE.Group(), metal = mat('#a3acb6', .3, .85), dark = mat('#121417', .6, .3), acc = mat(it.acc, .35, .7);
    const side = mat(it.color, .7, .15), top = new THREE.MeshStandardMaterial({ map: pcbTex(it.color, it.brand, it.socket + ' · DDR' + (it.ddr || 5)), roughness: .55, metalness: .2 });
    const pcb = new THREE.Mesh(new THREE.BoxGeometry(2.44, 3.05, .05), [side, side, side, side, top, side]); pcb.castShadow = pcb.receiveShadow = true; g.add(pcb);
    // socket + retention
    box(.66, .66, .03, metal, .35, .8, .035, g); box(.52, .52, .02, mat('#2a2622', .8, .1), .35, .8, .05, g); box(.035, .55, .045, metal, .7, .8, .055, g);
    if (it.socket === 'LGA1700') { box(.6, .05, .03, metal, .35, 1.1, .06, g); box(.6, .05, .03, metal, .35, .5, .06, g); }
    // VRM heatsinks with fins
    const vrm = box(1.15, .26, .12, acc, .32, 1.32, .1, g);
    const fins = new THREE.InstancedMesh(new THREE.BoxGeometry(.02, .24, .14), acc, 22); const m4 = new THREE.Matrix4();
    for (let i = 0; i < 22; i++) { m4.makeTranslation(-.25 + i * .05, 1.32, .22); fins.setMatrixAt(i, m4); } fins.castShadow = true; g.add(fins);
    const vl = plane(.6, .1, label(it.brand, null, it.acc, '#fff')); vl.position.set(.32, 1.32, .161); g.add(vl);
    const io = box(.26, .9, .32, acc, 1.06, 1.0, .17, g);
    const iol = plane(.8, .2, label(it.brand, null, it.acc, '#ffffff')); iol.rotation.set(0, Math.PI / 2, Math.PI / 2); iol.position.set(.135, 0, 0); io.add(iol);
    // DIMMs with latches
    [-.6, -.5, -.4, -.3].forEach((x, i) => { box(.05, 1.38, .05, dark, x, .6, .05, g); box(.06, .08, .08, mat(i % 2 ? '#d9dde3' : '#6b7480', .5, .2), x, 1.33, .07, g); box(.06, .06, .07, mat(i % 2 ? '#d9dde3' : '#6b7480', .5, .2), x, -.12, .06, g); });
    box(.09, .5, .13, mat('#e6e2d6', .6, 0), -1.13, .5, .08, g); // 24-pin
    box(.26, .1, .13, dark, -.05, 1.43, .08, g); // 8-pin
    // steel-reinforced PCIe x16 + x1
    box(1.58, .085, .1, metal, .2, -.45, .065, g); box(1.5, .05, .105, mat('#1b1d21', .5, .3), .2, -.45, .07, g);
    box(.5, .06, .08, dark, .45, -1.1, .06, g); box(1.3, .06, .08, dark, .2, -.8, .06, g);
    box(.14, .08, .05, dark, -.52, .05, .045, g); // M.2 key
    // chipset
    const chip = box(.62, .52, .1, acc, .75, -1.05, .07, g);
    const cl = plane(.56, .14, label(it.brand, 'CHIPSET', it.acc, '#fff')); cl.position.z = .051; chip.add(cl);
    // CMOS battery, audio caps, SATA, front headers
    const bat = cyl(.1, .1, .02, mat('#d0d5db', .25, .95), 'z', 24); bat.position.set(-.1, -.75, .04); g.add(bat);
    for (let i = 0; i < 5; i++) { const cp = cyl(.04, .04, .1, mat('#c9a646', .35, .7), 'z', 12); cp.position.set(-1.0 + (i % 3) * .1, -1.25 + Math.floor(i / 3) * .1, .07); g.add(cp); }
    for (let i = 0; i < 4; i++) box(.1, .16, .09, mat('#1b1d21', .6, .1), -1.15, -.35 - i * .19, .065, g);
    const pins = new THREE.InstancedMesh(new THREE.BoxGeometry(.015, .015, .07), mat('#d4a640', .3, .9), 20);
    for (let i = 0; i < 20; i++) { m4.makeTranslation(-.95 + (i % 10) * .03, -1.42 + Math.floor(i / 10) * .03, .06); pins.setMatrixAt(i, m4); } g.add(pins);
    for (let i = 0; i < 8; i++) { const cp = cyl(.035, .035, .08, mat('#22262b', .4, .6), 'z', 10); cp.position.set(-.25 + i * .12, 1.1, .07); g.add(cp); }
    return g;
  },
  cpu(it) {
    const g = new THREE.Group();
    box(.46, .46, .02, mat('#1f5c3a', .6, .2), 0, 0, -.012, g);
    const ihs = box(.38, .38, .028, mat('#c8ced6', .22, .92), 0, 0, .012, g);
    const l = plane(.32, .16, label(it.l1, it.l2, '#c8ced6', '#1b1e22')); l.position.z = .0145; ihs.add(l);
    return g;
  },
  cooler(it) {
    const g = new THREE.Group(), al = mat('#c3c9d0', .3, .9), cu = mat('#c27a4a', .3, .9), ni = mat('#d9dde2', .2, .95);
    if (it.type === 'stock') {
      const h = cyl(.42, .42, .28, mat('#7d858f', .4, .8), 'z', 32); h.position.z = -.44; g.add(h);
      const f = makeFan(.82, false); f.position.z = -.24; g.add(f);
      const lb = plane(.24, .08, label('STOCK', null, '#17191d', '#fff')); lb.position.z = -.1; g.add(lb);
    } else if (it.type === 'tower') {
      const towers = it.big ? [-.31, .31] : [0], fw = it.big ? .4 : .9;
      box(.42, .42, .06, cu, 0, 0, -.55, g);
      [-.15, -.05, .05, .15].forEach(x => { const p = cyl(.03, .03, 1.05, ni, 'z', 10); p.position.set(x, 0, -.05); g.add(p); const e = cyl(.032, .032, .02, ni, 'z', 10); e.position.set(x, 0, .53); g.add(e); });
      towers.forEach(tx => {
        const fins = new THREE.InstancedMesh(new THREE.BoxGeometry(fw, 1.06, .012), al, 30); fins.castShadow = true;
        const m4 = new THREE.Matrix4(); for (let i = 0; i < 30; i++) { m4.makeTranslation(tx, 0, -.4 + i * .031); fins.setMatrixAt(i, m4); } g.add(fins);
        const cap = box(fw + .04, 1.1, .05, mat('#1b1d21', .4, .5), tx, 0, .5, g);
        const cl = plane(fw * .85, .16, label(it.top, null, '#1b1d21', it.big ? '#e7c9b4' : '#cfe9ff')); cl.position.z = .026; cap.add(cl);
      });
      const f = makeFan(1.02, false, it.fan, it.big ? '#6b3a2a' : null); f.rotation.y = -Math.PI / 2; f.position.set(it.big ? -.04 : -.54, 0, .05); if (it.big) { f.rotation.y = 0; f.rotation.x = 0; f.position.set(0, 0, .05); f.rotation.y = Math.PI / 2; } g.add(f);
      // fan clips
      [-.5, .5].forEach(y => { const c = box(.02, .02, 1.0, ni, f.position.x, y, .05, g); c.castShadow = false; });
    } else {
      const pump = cyl(.32, .32, .26, mat('#1a1c20', .4, .4), 'z', 36); pump.position.z = -.45; g.add(pump);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.26, .035, 8, 48), rgbMat()); ring.position.z = -.31; g.add(ring);
      const disc = cyl(.22, .22, .01, rgbMat('#0b0b0c'), 'z', 36); disc.position.z = -.315; g.add(disc);
      const pl = plane(.3, .09, label(it.top || 'AIO', null, '#0b0b0c', '#ffffff')); pl.position.z = -.305; g.add(pl);
      const radT = canvasTex((c, W, H) => { c.fillStyle = '#16181c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2b2f35'; for (let x = 0; x < W; x += 4) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } }, 512, 64);
      const rad = new THREE.Mesh(new THREE.BoxGeometry(3.4, .22, 1.2), [mat('#202328', .5, .5), mat('#202328', .5, .5), new THREE.MeshStandardMaterial({ map: radT, roughness: .6, metalness: .5 }), mat('#202328', .5, .5), mat('#202328', .5, .5), mat('#202328', .5, .5)]);
      rad.position.set(-1, .82, .3); rad.castShadow = true; g.add(rad);
      [-2.1, -1, .1].forEach(x => { const f = makeFan(1.05, true); f.rotation.x = -Math.PI / 2; f.position.set(x, 1.04, .3); g.add(f); });
      const tm = mat('#111214', .75, 0);
      [0, .16].forEach(o => { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(.18, .14 + o * .3, -.42), new THREE.Vector3(.4, .45, -.2 + o), new THREE.Vector3(.6, .72, .05 + o)]); const t = new THREE.Mesh(new THREE.TubeGeometry(c, 24, .045, 8), tm); t.castShadow = true; g.add(t); });
    }
    return g;
  },
  ram(it) {
    const g = new THREE.Group();
    [-.1, .1].forEach(x => {
      box(.02, 1.33, .3, mat('#1d4a2f', .6, .1), x, 0, -.03, g);
      box(.021, 1.2, .03, mat('#d4a640', .3, .9), x, 0, -.17, g);
      const sp = box(.06, 1.31, .24, mat(it.color, .3, .75), x, 0, -.01, g);
      box(.065, 1.31, .05, mat(it.rgb ? '#9aa0a8' : '#0f1013', .3, .8), x, 0, .12, g);
      for (let k = 0; k < 5; k++) { const ch = box(.066, .12, .02, mat(it.rgb ? '#7d838b' : '#2e3238', .35, .7), x, -.5 + k * .25, .145, g); ch.rotation.x = .4; }
      box(.06, 1.28, .07, it.rgb ? rgbMat('#f2f4f7') : mat('#111317', .5, .4), x, 0, .19, g);
      const l = plane(1.0, .16, label(it.brand, `DDR${it.ddr || 5} · ${it.gb / 2} GB`, it.color, it.rgb ? '#20242a' : '#e9edf2', it.rgb ? '#c99bff' : '#ffd23f')); l.rotation.set(0, Math.PI / 2, Math.PI / 2); l.position.set(.031, 0, -.02); sp.add(l);
    });
    return g;
  },
  ssd(it) {
    const g = new THREE.Group();
    box(.8, .22, .02, mat('#123a24', .6, .1), 0, 0, -.005, g);
    box(.06, .2, .021, mat('#d4a640', .3, .9), -.38, 0, -.005, g);
    [-.18, .08, .3].forEach((x, i) => box(i ? .2 : .14, .16, .03, mat('#0d0e10', .5, .2), x, 0, .015, g));
    const l = plane(.66, .17, label(it.brand, gbTxt(it.gb) + ' NVMe', '#15181c', '#fff', '#ff6a2b')); l.position.set(.04, 0, .032); g.add(l);
    return g;
  },
  gpu(it) {
    const g = new THREE.Group(), len = it.len || 3, cx = (1.85 - len / 2) - .3;
    const body = new THREE.Group(); body.position.x = cx; g.add(body);
    const sh = mat(it.color, .4, .6);
    box(len, .3, 1.24, sh, 0, -.08, 0, body);
    // fin stack visible from the top edge
    const fins = new THREE.InstancedMesh(new THREE.BoxGeometry(.012, .16, 1.18), mat('#aeb4bb', .35, .9), Math.floor(len / .045)); const m4 = new THREE.Matrix4();
    for (let i = 0; i < fins.count; i++) { m4.makeTranslation(-len / 2 + .05 + i * .045, .15, 0); fins.setMatrixAt(i, m4); } fins.castShadow = true; body.add(fins);
    const bp = new THREE.Mesh(new THREE.BoxGeometry(len, .03, 1.24), [mat('#2b2f36', .35, .8), mat('#2b2f36', .35, .8), new THREE.MeshStandardMaterial({ map: backplateTex(it.face, it.acc), roughness: .4, metalness: .7 }), mat('#2b2f36', .35, .8), mat('#2b2f36', .35, .8), mat('#2b2f36', .35, .8)]);
    bp.position.y = .245; bp.castShadow = true; body.add(bp);
    // heatpipe U-bends on the top edge
    for (let i = 0; i < 3; i++) { const hp = new THREE.Mesh(new THREE.TorusGeometry(.07, .02, 8, 16, Math.PI), mat('#c27a4a', .3, .9)); hp.position.set(-len * .1 + i * .2, .12, .625); hp.rotation.z = Math.PI; body.add(hp); }
    const n = it.fans || 2, fs = Math.min(.98, (len - .3) / n);
    for (let i = 0; i < n; i++) { const f = makeFan(fs * .96, false); f.rotation.x = Math.PI / 2; f.position.set(-len / 2 + .15 + fs / 2 + i * fs, -.25, 0); body.add(f); }
    const face = plane(len * .48, .16, label(it.face, null, it.color, '#ffffff', it.acc)); face.position.set(-len * .2, -.08, .621); body.add(face);
    box(len * .3, .04, .02, rgbMat(it.acc), len * .27, -.17, .625, body);
    // 8-pin / 16-pin connector
    box(.34, .12, .1, mat('#0f1012', .6, .2), .6 - cx, .15, .66, g);
    box(.03, .62, 1.3, mat('#b9c0c8', .3, .9), 1.87 - .3, 0, -.02, g);
    for (let i = 0; i < 3; i++) box(.02, .14, .2, mat('#0b0c0e', .9, 0), 1.89 - .3, .1, .3 - i * .3, g);
    box(1.0, .05, .08, mat('#d4a640', .3, .9), .2, .12, -.66, g);
    return g;
  },
  psu(it) {
    const m = mat('#16181b', .5, .5), lm = label(it.name.split(' ')[0].toUpperCase(), `${it.watt} W · ${it.tier}`, '#16181b', '#ffffff', '#ffd36b');
    const gm = new THREE.MeshStandardMaterial({ map: grilleTex, roughness: .6, metalness: .5 });
    const o = new THREE.Mesh(new THREE.BoxGeometry(1.5, .86, 1.4), [m, m, gm, m, lm, m]); o.castShadow = o.receiveShadow = true;
    const g = new THREE.Group(); g.add(o);
    box(.06, .5, .9, mat('#0c0d0f', .7, .2), -.76, 0, 0, g);
    for (let i = 0; i < 6; i++) box(.02, .1, .14, mat('#050505', .9, 0), -.79, .12 - Math.floor(i / 3) * .2, -.3 + (i % 3) * .3, g);
    return g;
  },
  fans(it) {
    const g = new THREE.Group();
    [-1.2, 0, 1.2].forEach(y => { const f = makeFan(1.15, it.rgb); f.rotation.y = Math.PI / 2; f.position.set(0, y, 0); g.add(f); });
    const r = makeFan(1.1, it.rgb); r.rotation.y = -Math.PI / 2; r.position.set(4.03, 1.25, -.25); g.add(r);
    return g;
  },
};

/* ghosts */
const ghostMat = new THREE.MeshBasicMaterial({ color: '#ff6a2b', transparent: true, opacity: .22, depthWrite: false });
const ghostLine = new THREE.LineBasicMaterial({ color: '#ffb08a', transparent: true, opacity: .9 });
const GHOST = {};
for (const k in SLOT) {
  const { p, s } = SLOT[k];
  const m = new THREE.Mesh(new THREE.BoxGeometry(...s), ghostMat); m.position.set(...p); m.visible = false;
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), ghostLine)); caseG.add(m); GHOST[k] = m;
}
const slotWorld = k => new THREE.Vector3(...SLOT[k].p).add(caseG.position);

/* hotspots: screws and cable sockets */
const HOT = [
  { id: 'm1', k: 'screw', part: 'mobo', p: [-.45, 1.4, -.955], ax: 'z' }, { id: 'm2', k: 'screw', part: 'mobo', p: [-.45, 2.8, -.955], ax: 'z' },
  { id: 'm3', k: 'screw', part: 'mobo', p: [-.45, 4.2, -.955], ax: 'z' }, { id: 'm4', k: 'screw', part: 'mobo', p: [.65, 1.4, -.955], ax: 'z' },
  { id: 'm5', k: 'screw', part: 'mobo', p: [1.75, 1.4, -.955], ax: 'z' }, { id: 'm6', k: 'screw', part: 'mobo', p: [1.75, 2.8, -.955], ax: 'z' },
  { id: 's1', k: 'screw', part: 'ssd', p: [.95, 2.85, -.93], ax: 'z' },
  { id: 'g1', k: 'screw', part: 'gpu', p: [1.92, 2.32, .28], ax: 'x' }, { id: 'g2', k: 'screw', part: 'gpu', p: [1.92, 2.32, -.32], ax: 'x' },
  { id: 'p1', k: 'screw', part: 'psu', p: [2.21, .28, -.7], ax: 'x' }, { id: 'p2', k: 'screw', part: 'psu', p: [2.21, .78, .25], ax: 'x' },
  { id: 'c24', k: 'cable', name: '24-pin ATX power', need: ['mobo', 'psu'], p: [-.47, 3.3, -.85] },
  { id: 'c8', k: 'cable', name: 'CPU 8-pin EPS', need: ['mobo', 'psu'], p: [.6, 4.27, -.86] },
  { id: 'cg', k: 'cable', name: 'GPU power', need: ['gpu', 'psu'], p: [.9, 2.25, .42] },
  { id: 'cf', k: 'cable', name: 'Front panel header', need: ['mobo'], p: [-.25, 1.42, -.88] },
  { id: 'cfan', k: 'cable', name: 'Fan hub', need: ['mobo', 'fans'], p: [.05, 4.26, -.88] },
];
const glowTex = c => spriteTex((g, W, H) => { const gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.25, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); });
const GT = { screw: glowTex('#ff6a2b'), cable: glowTex('#5fd8ff') };
const hitM = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
const screwM = mat('#2a2d33', .35, .85);
for (const h of HOT) {
  const g = new THREE.Group(); g.position.set(...h.p); caseG.add(g); h.g = g;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GT[h.k], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  sp.scale.setScalar(h.k === 'screw' ? .42 : .55); g.add(sp); h.sp = sp;
  const hit = new THREE.Mesh(new THREE.SphereGeometry(h.k === 'screw' ? .16 : .2, 8, 6), hitM); hit.userData.hot = h; g.add(hit); h.hit = hit;
  if (h.k === 'screw') {
    const o = new THREE.Group(), s = new THREE.Group(); o.add(s); const head = cyl(.055, .055, .03, screwM, 'y', 16); s.add(head);
    const x1 = box(.08, .035, .012, mat('#0a0a0a', .9, 0), 0, .016, 0, s); const x2 = x1.clone(); x2.rotation.y = Math.PI / 2; s.add(x2);
    if (h.ax === 'z') o.rotation.x = Math.PI / 2; else o.rotation.z = -Math.PI / 2;
    g.add(o); h.screw = s;
  }
}
function hotActive(h) {
  if (h.k === 'screw') return !!I[h.part] && !S.screws[h.id];
  return h.need.every(n => I[n]) && !S.plugs[h.id];
}
const reqScrews = () => HOT.filter(h => h.k === 'screw' && I[h.part]);
const reqCables = () => HOT.filter(h => h.k === 'cable' && (h.id !== 'cfan' || I.fans));
const looseCount = () => reqScrews().filter(h => !S.screws[h.id]).length;
const unplugged = () => reqCables().filter(h => !S.plugs[h.id]);

/* tweens & camera */
const tweens = [];
const tween = (dur, fn, done) => tweens.push({ t: 0, dur, fn, done });
const easeOut = k => 1 - Math.pow(1 - k, 3);
const easeBack = k => { const c = 1.6; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
function focusOn(v, dist = 7.5) { const dir = camera.position.clone().sub(controls.target).normalize(); S.focus = { tgt: v.clone(), pos: v.clone().add(dir.multiplyScalar(dist)) }; }
function resetView() { S.focus = { tgt: HOME.tgt.clone(), pos: HOME.pos.clone() }; }

/* =================== BUILD LOGIC =================== */
const cost = () => Object.values(I).reduce((a, p) => a + (p ? p.price : 0), 0) + (S.os ? S.os.price : 0);
const fansOn = () => I.fans && S.plugs.cfan;
const draw = () => (I.cpu ? I.cpu.tdp : 0) + (I.gpu ? I.gpu.w : 0) + (I.mobo ? 75 : 0) + (I.fans ? 15 : 0) + (I.cooler && I.cooler.type === 'aio' ? 10 : 0);
const coolCap = () => I.cooler ? I.cooler.cap * (fansOn() ? I.fans.cool : 1) * (twistOn('heat') ? .8 : 1) : 0;
const cpuHeat = () => I.cpu ? I.cpu.tdp * (twistOn('oc') ? 1.15 : 1) : 0;
const throttles = () => I.cpu && I.cooler && coolCap() < cpuHeat();
function bench(t = throttles() ? .7 : 1) { if (!I.cpu || !I.gpu) return 0; return Math.round((I.gpu.g * 70 + I.cpu.c * 30 * t) * (I.mobo ? I.mobo.mul : 1) * (I.ram ? I.ram.mul : .9) * (twistOn('oc') ? 1.06 : 1) * 10); }
const rgbCount = () => ['ram', 'fans', 'cooler'].filter(k => I[k] && I[k].rgb).length;
function reqs(J = S.job) {
  const c = cost(), b = bench(), r = [], osW = OSES.find(o => o.id === J.os);
  r.push({ l: 'Budget', v: `${fmt(c)} / ${fmt(J.budget)}`, s: c > J.budget ? 'bad' : (I.mobo ? 'ok' : '') });
  r.push({ l: `RigMark ${num(J.min)}+`, v: b ? num(b) : '–', s: b ? (b >= J.min ? 'ok' : 'bad') : '' });
  r.push({ l: `${J.ram} GB+ RAM`, v: I.ram ? I.ram.gb + ' GB' : '–', s: I.ram ? (I.ram.gb >= J.ram ? 'ok' : 'bad') : '' });
  r.push({ l: `${gbTxt(J.ssd)}+ storage`, v: I.ssd ? gbTxt(I.ssd.gb) : '–', s: I.ssd ? (I.ssd.gb >= J.ssd ? 'ok' : 'bad') : '' });
  r.push({ l: osW.name, v: S.os ? S.os.name.split(' ')[0] : 'at power-on', s: S.os ? (S.os.id === J.os ? 'ok' : 'bad') : '' });
  if (J.plat) r.push({ l: `${J.plat} platform`, v: I.mobo ? I.mobo.socket : '–', s: I.mobo ? (I.mobo.socket === J.plat && (!I.cpu || I.cpu.socket === J.plat) ? 'ok' : 'bad') : '' });
  if (J.cpu) r.push({ l: `CPU score ${J.cpu}+`, v: I.cpu ? I.cpu.c : '–', s: I.cpu ? (I.cpu.c >= J.cpu ? 'ok' : 'bad') : '' });
  if (J.rgb) r.push({ l: 'At least 2 RGB parts', v: rgbCount() + ' / 2', s: rgbCount() >= 2 ? 'ok' : '' });
  return r;
}
let jobSeq = 0;
function makeJob(excl = []) {
  const pool = JOBS.filter(j => !excl.includes(j.u));
  const base = pick(pool.length ? pool : JOBS), loop = Math.floor(S.done / JOBS.length);
  return { ...base, id: ++jobSeq, budget: Math.round(base.budget * (1 + .06 * loop) / 10) * 10, min: Math.min(99000, Math.round(base.min * (1 + .03 * loop) / 500) * 500) };
}
function toast(t, kind = '') { const el = $('#toast'); el.textContent = t; el.className = 'toast on ' + kind; clearTimeout(toast.h); toast.h = setTimeout(() => el.className = 'toast ' + kind, 2800); }
const needMissing = cat => CATN[cat].need.find(n => !I[n]);

function selectPart(cat, item) {
  if (S.busy) return; ac();
  if (I[cat] && I[cat].id === item.id) { removePart(cat); return; }
  const miss = needMissing(cat);
  if (miss) { sfx.err(); toast(`Install the ${CATN[miss].n.toLowerCase()} first.`, 'bad'); return; }
  if (I[cat] && (DEPS[cat] || []).some(d => I[d])) { sfx.err(); toast(`Remove what’s mounted on the ${CATN[cat].n.toLowerCase()} first.`, 'bad'); return; }
  if (cat === 'cooler' && I.cpu && !S.paste) toast('Heads up: no thermal paste on the CPU yet.');
  sfx.click(); S.sel = { cat, item };
  focusOn(slotWorld(cat), cat === 'ssd' || cat === 'cpu' ? 5 : cat === 'mobo' || cat === 'fans' ? 9 : 7);
  refresh();
}
function clearSel() { S.sel = null; refresh(); }
function resetScrew(h) { delete S.screws[h.id]; h.g.position.set(...h.p); if (h.screw) h.screw.rotation.y = 0; }
function resetHot(part) { HOT.forEach(h => { if (h.k === 'screw' && h.part === part) resetScrew(h); if (h.k === 'cable' && h.need.includes(part)) unplug(h.id); }); }
function install(cat, item) {
  if (I[cat]) removePart(cat, true);
  I[cat] = item; cur = { spin: [], rgb: [] };
  const ik = cat + ':' + item.id;
  if ((S.inv[ik] || 0) > 0) { S.inv[ik]--; if (!S.inv[ik]) delete S.inv[ik]; S.fromInv[cat] = true; save(); setTimeout(() => toast(`📦 Used ${item.name} from your stockroom.`, 'ok'), 700); }
  const grp = B[cat](item); grp.userData = { cat, spin: cur.spin, rgb: cur.rgb };
  grp.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const to = new THREE.Vector3(...SLOT[cat].p), from = to.clone().add(new THREE.Vector3(0, 2.4, 2.8));
  grp.position.copy(from); grp.rotation.x = -.35; caseG.add(grp); S.groups[cat] = grp;
  tween(.55, k => { grp.position.lerpVectors(from, to, easeBack(k)); grp.rotation.x = -.35 * (1 - easeOut(k)); }, () => sfx.place());
  S.sel = null;
  const sc = HOT.filter(h => h.k === 'screw' && h.part === cat).length;
  if (cat === 'cpu') toast('CPU seated. Thermal paste next, then the cooler.');
  else if (sc) toast(`${item.name} in. Tighten its ${sc} orange screw${sc > 1 ? 's' : ''}.`);
  refresh();
}
function removePart(cat, instant) {
  if ((DEPS[cat] || []).some(d => I[d])) { sfx.err(); toast(`Remove the parts on the ${CATN[cat].n.toLowerCase()} first.`, 'bad'); return; }
  if (S.fromInv[cat] && I[cat]) { const ik = cat + ':' + I[cat].id; S.inv[ik] = (S.inv[ik] || 0) + 1; delete S.fromInv[cat]; save(); }
  const g = S.groups[cat]; delete S.groups[cat]; delete I[cat];
  if (g) { if (instant) caseG.remove(g); else { const p0 = g.position.clone(); tween(.35, k => { g.position.set(p0.x, p0.y + k * 2.5, p0.z + k * 2.5); g.scale.setScalar(1 - k * .6); }, () => caseG.remove(g)); } }
  if (cat === 'cpu' || cat === 'cooler') { if (S.paste) toast(cat === 'cpu' ? 'CPU out. Paste wiped.' : 'Cooler off. Old paste wiped, reapply it.'); setPaste(false); }
  resetHot(cat);
  if (!instant) sfx.pop();
  refresh();
}
let pasteMesh = null;
function setPaste(on) {
  S.paste = on;
  if (pasteMesh) { caseG.remove(pasteMesh); pasteMesh = null; }
  if (on) { pasteMesh = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), mat('#9aa1a8', .35, .3)); pasteMesh.scale.set(1, 1, .45); pasteMesh.position.set(1, 3.6, -.915); caseG.add(pasteMesh); tween(.3, k => pasteMesh && pasteMesh.scale.set(k, k, .45 * k)); }
}
function applyPaste() {
  if (S.busy) return;
  if (!I.cpu) { sfx.err(); toast('Seat a CPU first.', 'bad'); return; }
  if (I.cooler) { sfx.err(); toast('The cooler is already on. Remove it to apply paste.', 'bad'); return; }
  if (S.paste) { toast('One pea-sized dot is plenty.'); return; }
  setPaste(true); sfx.pop(); toast('Pea-sized dot applied. Perfect.', 'ok'); refresh();
}
function tighten(h) {
  S.screws[h.id] = true; sfx.screw();
  const s = h.screw, ax = h.ax === 'z' ? 'z' : 'x', base = h.g.position[ax];
  const sign = h.ax === 'z' ? 1 : -1;
  tween(.45, k => { s.rotation.y = k * Math.PI * 4; h.g.position[ax] = base - sign * .03 * k; });
  const left = looseCount(); toast(left ? `Snug. ${left} screw${left > 1 ? 's' : ''} left.` : 'Every screw tight.', left ? '' : 'ok');
  refresh();
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ROUTES = {
  c24: [{ pts: [V(.75, .95, -.75), V(.2, 1.02, -1.2), V(-.88, 1.25, -1.2), V(-.9, 3.3, -1.2), V(-.86, 3.3, -.94), V(-.5, 3.3, -.86)], r: .075, c: '#16171a' }],
  c8: [{ pts: [V(1.6, .95, -.85), V(1.0, 1.1, -1.22), V(-.95, 1.3, -1.22), V(-.95, 4.45, -1.2), V(-.5, 4.52, -.95), V(.6, 4.28, -.88)], r: .045, c: '#16171a' }],
  cg: [{ pts: [V(.95, .95, .3), V(.92, 1.45, .58), V(.88, 2.0, .55), V(.9, 2.25, .42)], r: .05, c: '#16171a' }],
  cf: [0, 1, 2].map(i => ({ pts: [V(-2.05, 4.75, .5 + i * .04), V(-2.0, 2.2, .2), V(-1.2, 1.0, -.5), V(-.3, 1.3 + i * .02, -.88)], r: .014, c: ['#e8e8e8', '#d23', '#2a6cff'][i] })),
  cfan: [{ pts: [V(-1.95, 3.7, -.6), V(-1.3, 4.45, -.95), V(.05, 4.28, -.88)], r: .02, c: '#16171a' }],
};
const cableMeshes = {};
function plug(h) {
  S.plugs[h.id] = true; sfx.plug();
  const grp = new THREE.Group(); caseG.add(grp); cableMeshes[h.id] = grp;
  const ms = ROUTES[h.id].map(({ pts, r, c }) => {
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .3), 80, r, 10), mat(c, .8, 0)); m.castShadow = true; m.geometry.setDrawRange(0, 0); grp.add(m);
    return m;
  });
  const end = ROUTES[h.id][0].pts.at(-1); box(.12, .12, .1, mat('#0b0c0e', .6, .2), end.x, end.y, end.z, grp);
  tween(.8, k => ms.forEach(m => { const n = m.geometry.index.count; m.geometry.setDrawRange(0, Math.floor(n * easeOut(k) / 3) * 3); }));
  const left = unplugged().length; toast(`${h.name} plugged in.${left ? ` ${left} to go.` : ' All cables in.'}`, left ? '' : 'ok');
  refresh();
}
function unplug(id) { delete S.plugs[id]; if (cableMeshes[id]) { caseG.remove(cableMeshes[id]); delete cableMeshes[id]; } }
function focusNext(kind) {
  const h = kind === 'screw' ? reqScrews().find(x => !S.screws[x.id]) : unplugged().find(x => hotActive(x));
  if (h) { focusOn(h.g.position.clone().add(caseG.position), 5.5); sfx.click(); } else toast(kind === 'screw' ? 'No loose screws on installed parts.' : 'Nothing to plug yet. Install the parts first.');
}

/* =================== POWER ON / OS / BENCH =================== */
const term = $('#term');
async function line(t, cls = '', d = 230) { const p = document.createElement('div'); p.textContent = t; if (cls) p.className = cls; term.append(p); term.scrollTop = 1e9; sfx.tick(); await sleep(d); }
function setPower(on) { S.powered = on; humOn(on); if (!on) inner.intensity = 0; }
function failPost(q, title, diag, hint) {
  S.strikes++; setPower(false); sfx.err();
  $('#fQ').textContent = q; $('#fT').textContent = title; $('#fD').textContent = diag; $('#fH').textContent = hint;
  $('#mPost').classList.remove('on'); $('#mFail').classList.add('on'); $('#bFail').focus();
}
const mScrewsLoose = () => HOT.some(h => h.part === 'mobo' && !S.screws[h.id]);
async function powerOn() {
  if (S.busy) return;
  const need = ['mobo', 'cpu', 'cooler', 'ram', 'ssd', 'gpu', 'psu'].filter(k => !I[k]);
  if (need.length) { sfx.err(); toast('Missing: ' + need.map(k => CATN[k].n).join(', '), 'bad'); return; }
  S.busy = true; S.sel = null; refresh(); resetView();
  term.innerHTML = ''; $('#bench').classList.remove('on'); $('#bBox').classList.remove('on'); $('#osPick').hidden = true; $('#mPost').classList.add('on');
  await line('You press the power button…', 'dim', 700);
  if (!S.plugs.cf) return failPost('--', 'Nothing happens', 'Not a fan twitch, not a light. The case power button is not wired to the motherboard.', 'Plug in the front panel header (the blue socket at the bottom-left of the board).');
  if (!S.plugs.c24) return failPost('--', 'Dead board', 'The motherboard gets no power at all. The 24-pin ATX cable is still in the box.', 'Plug in the 24-pin (blue socket on the right edge of the board).');
  await line('RGB flickers. Fans twitch.', 'hi', 400);
  await line(`Board: ${I.mobo.name} (${I.mobo.socket})`, 'dim');
  if (I.cpu.socket !== I.mobo.socket) { await line(`CPU: ${I.cpu.socket} package detected... ERROR`, 'bad', 700); return failPost('00', 'No POST', `The ${I.cpu.name} is an ${I.cpu.socket} chip and the board has an ${I.mobo.socket} socket. It never fit, you just pushed hard.`, 'Swap the CPU or the motherboard so the sockets match. Check the grey tag on each card.'); }
  if (!S.plugs.c8) { await line('CPU power... NONE', 'bad', 600); return failPost('00', 'CPU not powered', 'The board lights up but the CPU never starts. The 8-pin EPS cable at the top of the board is missing.', 'Plug in the CPU 8-pin (blue socket at the top-left of the board).'); }
  if (mScrewsLoose()) { await line('Board flexing… short detected', 'bad', 700); return failPost('SC', 'Short circuit', 'A loose motherboard touched the case and the PSU cut out.', 'Tighten all six motherboard screws into the standoffs.'); }
  await line(`CPU: ${I.cpu.name}, ${I.cpu.cores} cores... OK`);
  if ((I.ram.ddr || 5) !== (I.mobo.ddr || 5)) { await line('Memory training... FAILED', 'bad', 700); return failPost('55', 'Memory not detected', `${I.ram.name} is DDR${I.ram.ddr || 5}, but the ${I.mobo.name} only takes DDR${I.mobo.ddr || 5}. The notch is in a different spot. You forced it.`, `Swap to a DDR${I.mobo.ddr || 5} kit. Check the DDR tag on the board and RAM cards.`); }
  await line(`Memory: ${I.ram.gb} GB DDR${I.ram.ddr || 5} dual channel... OK`);
  const dw = draw();
  await line(`PSU: ${I.psu.name}, load ~${dw} W`, dw > I.psu.watt ? 'warn' : '', 400);
  if (dw > I.psu.watt) { setPower(true); await sleep(700); await line('Over-current protection tripped. Shutting down.', 'bad', 700); return failPost('PS', 'Power shutdown', `The parts pull about ${dw} W under load and the ${I.psu.name} only delivers ${I.psu.watt} W.`, 'Fit a PSU rated above the power draw, with some headroom.'); }
  if (!S.plugs.cg) { setPower(true); await line('Display output... NO SIGNAL', 'bad', 800); return failPost('d6', 'No display', 'Fans spin but the monitor stays black. The graphics card has no power cable.', 'Plug in the GPU power cable (blue socket on the top edge of the card).'); }
  if (HOT.some(h => h.part === 'gpu' && !S.screws[h.id])) { setPower(true); await line('GPU on PCIe x16... lost link', 'bad', 800); return failPost('d6', 'GPU sagged out', 'The unscrewed card sagged out of its slot the moment the fans spun.', 'Tighten both GPU bracket screws on the back of the case.'); }
  setPower(true); sfx.beep();
  await line('One short beep. POST complete.', 'hi', 500);
  if (!S.paste) { for (const t of [61, 78, 94, 105]) await line(`CPU temp ${t} °C`, t > 90 ? 'bad' : 'warn', 400); await line('THERMAL TRIP. System halted.', 'bad', 700); return failPost('TH', 'Thermal shutdown', 'The CPU hit 105 °C within seconds. There is no thermal paste between the chip and the cooler.', 'Take the cooler off, add a pea-sized dot of paste to the CPU, refit the cooler.'); }
  if (!S.screws.s1) { await line('Boot device: M.2... not found', 'bad', 700); return failPost('99', 'Drive missing', 'The unscrewed SSD popped up out of its M.2 slot.', 'Tighten the little screw at the end of the SSD.'); }
  S.rattle = HOT.some(h => h.part === 'psu' && !S.screws[h.id]);
  if (S.rattle) await line('Something rattles inside the case…', 'warn', 400);
  if (I.fans && !S.plugs.cfan) await line('Case fans: not spinning (fan hub unplugged)', 'warn', 300);
  if (throttles()) await line(`CPU temp 96 °C: cooler handles ${Math.round(coolCap())} W for a ${I.cpu.tdp} W chip. Throttling.`, 'warn', 400);
  else await line(`CPU temp ${Math.round(36 + I.cpu.tdp / coolCap() * 30)} °C. Nice and cool.`, '', 300);
  if (!S.os) { await line('No bootable device found. Insert boot media.', 'warn', 300); await chooseOS(); }
  else await line(`Booting ${S.os.name}…`, 'hi', 500);
  await runBench();
}
const osIcon = o => o.id === 'win' ? '<svg viewBox="0 0 40 40"><path fill="#3aa0ff" d="M4 8l14-2v13H4zM20 6l16-2v15H20zM4 21h14v13L4 32zM20 21h16v15l-16-2z"/></svg>' : o.id === 'ubuntu' ? '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#e95420"/><circle cx="20" cy="20" r="7" fill="none" stroke="#fff" stroke-width="3"/><circle cx="9" cy="20" r="3.2" fill="#fff"/><circle cx="25.5" cy="10.5" r="3.2" fill="#fff"/><circle cx="25.5" cy="29.5" r="3.2" fill="#fff"/></svg>' : '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#1a2b45"/><circle cx="25" cy="15" r="6" fill="none" stroke="#7fb6ff" stroke-width="3"/><path d="M8 24l12 5" stroke="#7fb6ff" stroke-width="4" stroke-linecap="round"/></svg>';
function chooseOS() {
  return new Promise(res => {
    $('#osList').innerHTML = OSES.map(o => `<button class="os" data-os="${o.id}">${osIcon(o)}<span><b>${o.name}${o.id === S.job.os ? ' · customer asked for this' : ''}</b><small>${o.desc}</small></span></button>`).join('');
    $('#osPick').hidden = false;
    $('#osList').onclick = async e => {
      const b = e.target.closest('[data-os]'); if (!b) return;
      const o = OSES.find(x => x.id === b.dataset.os); S.os = o; $('#osPick').hidden = true; sfx.click(); refresh();
      const st = o.id === 'win' ? ['Copying Windows files', 'Getting devices ready', 'Signing in to a Microsoft account… skipped', 'Installing GPU driver', 'Just a moment…'] : o.id === 'ubuntu' ? ['Partitioning /dev/nvme0n1', 'Installing base system', 'apt install nvidia-driver… done', 'Configuring GRUB', 'Removing live packages'] : ['Flashing SteamOS image', 'Expanding home partition', 'Downloading Proton', 'Setting up Big Picture mode', 'Signing in to Steam'];
      for (const s of st) await line(s + '…', '', 520);
      await line(`${o.name} installed. Rebooting.`, 'hi', 600);
      res();
    };
  });
}
async function runBench() {
  await line('Running RigMark…', 'hi', 300);
  const final = bench(), el = $('#bScore'), pr = $('#bProg'), fpsEl = $('#bFps');
  $('#bench').classList.add('on');
  const fps = final / 360, dur = 3400, t0 = performance.now();
  await new Promise(res => { const f = () => { const k = Math.min(1, (performance.now() - t0) / dur); el.textContent = num(final * easeOut(k)); pr.style.width = (k * 100) + '%'; fpsEl.textContent = `1440p ultra · ${Math.round(fps * (.85 + Math.random() * .3))} fps`; if (k < 1) requestAnimationFrame(f); else res(); }; f(); });
  fpsEl.textContent = `1440p ultra · ${Math.round(fps)} fps average`;
  sfx.ok();
  const rq = reqs();
  for (const r of rq) await line(`${r.s === 'ok' ? '✓' : '✗'} ${r.l}  (${r.v})`, r.s === 'ok' ? '' : 'bad', 120);
  S.result = { final, secs: S.elapsed };
  $('#bBox').classList.add('on'); $('#bBox').focus();
}
function boxItUp() {
  const J = S.job, { final, secs } = S.result, c = cost(), rq = reqs();
  const passed = rq.every(r => r.s === 'ok') && c <= J.budget;
  let stars = 1;
  if (passed) stars = clamp(3 + (final >= J.min * 1.08 ? 1 : 0) + (secs < 240 && S.strikes === 0 ? 1 : 0) - (S.rattle ? 1 : 0), 2, 5);
  const fee = passed ? Math.round((J.budget * .12 + 60) * (S.upg.tools ? 1.1 : 1)) : 0;
  const speed = passed ? clamp(Math.round(150 * (1 - (secs - 90) / 300)), 0, 150) : 0;
  const supplied = Object.keys(S.fromInv).filter(k => I[k]).reduce((a, k) => a + I[k].price, 0);
  const pen = S.strikes * 40, total = fee + speed - pen + supplied;
  const kd = passed ? stars * 12 - S.strikes * 5 : -15;
  S.carry = { supplied, final, secs, stars, passed, fee, speed, pen, total, kd, cost: c, miss: rq.filter(r => r.s !== 'ok').map(r => r.l), strikes: S.strikes, os: S.os ? S.os.name : '' };
  J.state = 'deliver';
  $('#mPost').classList.remove('on'); setPower(false);
  clearBench();
  playerBox.visible = true; sfx.pop();
  fadeTo(() => { setMode('walk'); placePlayerAtBench(); if (J.npc) S.gps = { t: 'npc', n: J.npc }; toast(`Boxed up. Follow the gold beam to u/${J.u}.`, 'ok'); });
}
function clearBench() {
  for (const k of Object.keys(S.groups)) caseG.remove(S.groups[k]);
  S.groups = {}; for (const k of Object.keys(I)) delete I[k];
  setPaste(false); for (const id of Object.keys(cableMeshes)) unplug(id);
  HOT.forEach(h => { if (h.k === 'screw') resetScrew(h); }); S.screws = {}; S.plugs = {}; S.fromInv = {}; S.os = null; S.strikes = 0; S.sel = null; S.busy = false; S.tab = 'mobo'; S.elapsed = 0; S.rattle = false;
}

/* =================== WORLD SCENE (1 unit = 1 m) =================== */
const W = new THREE.Scene();
W.fog = new THREE.FogExp2('#14112a', .022);
const wcam = new THREE.PerspectiveCamera(60, 1, .1, 500);
{ // night environment for reflections
  const es = new THREE.Scene(); es.background = new THREE.Color('#06070d');
  [['#ff6a2b', 6, 2, -10], ['#ff3fb4', -8, 3, -6], ['#5fd8ff', 9, 4, 6], ['#ffd9a0', -4, 8, 8], ['#4a3cff', 0, 10, 0]].forEach(([c, x, y, z]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 2), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); });
  W.environment = pmrem.fromScene(es, .03).texture;
}
const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: canvasTex((g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#04040a'); gr.addColorStop(.45, '#0c0b1e'); gr.addColorStop(.5, '#2a1638'); gr.addColorStop(.53, '#3a1a2e'); gr.addColorStop(1, '#05050a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 160; i++) { g.globalAlpha = Math.random() * .7; g.fillRect(Math.random() * w, Math.random() * h * .42, 1, 1); } }, 512, 512) }));
W.add(sky);
const wHemi = new THREE.HemisphereLight('#5a5fa8', '#1a1208', .45); W.add(wHemi);
const moon = new THREE.DirectionalLight('#8fa2ff', .45); moon.position.set(-30, 50, 25); moon.castShadow = true;
moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -40, right: 40, top: 30, bottom: -30, near: 1, far: 140 }); moon.shadow.bias = -.0006;
W.add(moon, moon.target);

const colliders = [], occluders = [];
const solid = (x1, z1, x2, z2) => colliders.push([x1, z1, x2, z2]);
function wbox(w, h, d, M, x, y, z, occ) { const o = box(w, h, d, M, x, y, z, W); if (occ) occluders.push(o); return o; }
// ground
const asphalt = canvasTex((g, w, h) => { g.fillStyle = '#16171c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 18 + Math.random() * 22; g.fillStyle = `rgb(${v},${v},${v + 4})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, 512, 512);
asphalt.wrapS = asphalt.wrapT = THREE.RepeatWrapping; asphalt.repeat.set(12, 2);
const road = plane(100, 10, new THREE.MeshStandardMaterial({ map: asphalt, roughness: .28, metalness: .15, envMapIntensity: 1.2 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0, 9); road.receiveShadow = true; W.add(road);
for (let x = -48; x < 48; x += 4) { const d = plane(2, .15, glow('#d9b84a', .8)); d.rotation.x = -Math.PI / 2; d.position.set(x, .01, 9); W.add(d); }
for (let i = 0; i < 7; i++) { const cw = plane(.6, 3.6, glow('#bfbfbf', .32)); cw.rotation.x = -Math.PI / 2; cw.position.set(-2.4 + i * .8, .012, 6.2); W.add(cw); const cw2 = cw.clone(); cw2.position.z = 11.8; W.add(cw2); }
const paveTex = canvasTex((g, w, h) => { g.fillStyle = '#2a2b31'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1b1c21'; g.lineWidth = 3; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }, 256, 256);
paveTex.wrapS = paveTex.wrapT = THREE.RepeatWrapping; paveTex.repeat.set(50, 2);
const paveM = new THREE.MeshStandardMaterial({ map: paveTex, roughness: .45, metalness: .1 });
wbox(100, .15, 4, paveM, 0, .075, 2).castShadow = false; wbox(100, .15, 4, paveM, 0, .075, 16).castShadow = false;
wbox(100, .18, .18, mat('#55565c', .6, .1), 0, .09, 4).castShadow = false; wbox(100, .18, .18, mat('#55565c', .6, .1), 0, .09, 14).castShadow = false;
const ground = plane(400, 400, mat('#0d0d12', .9, 0)); ground.rotation.x = -Math.PI / 2; ground.position.y = -.02; W.add(ground);
// puddles
for (let i = 0; i < 26; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(.6 + Math.random() * 1.4, 20), new THREE.MeshStandardMaterial({ color: '#2a3040', roughness: .04, metalness: .6, envMapIntensity: 1.6, transparent: true, opacity: .55, depthWrite: false })); p.rotation.x = -Math.PI / 2; p.scale.y = .6; const onRoad = Math.random() < .6; p.position.set(-45 + Math.random() * 90, onRoad ? .015 : .16, onRoad ? 5 + Math.random() * 8 : (Math.random() < .5 ? 1 + Math.random() * 2.5 : 15 + Math.random() * 2.5)); W.add(p); }

// building facades
function winTex(lit = .4, warm = true) {
  return canvasTex((g, w, h) => { g.fillStyle = '#121219'; g.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const on = Math.random() < lit; g.fillStyle = on ? (Math.random() < .7 ? (warm ? '#ffcf8a' : '#bfe0ff') : '#9fd4ff') : '#1d1f2a'; g.fillRect(x * 64 + 12, y * 64 + 14, 40, 36); if (on && Math.random() < .5) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x * 64 + 12, y * 64 + 14, 40, 14); } } }, 256, 256);
}
function building(x1, x2, z1, z2, h, lit, warm) {
  const w = x2 - x1, d = z2 - z1, t = winTex(lit, warm); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.max(1, Math.round(w / 8)), Math.max(1, Math.round(h / 8)));
  const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: .9, roughness: .8 });
  const b = wbox(w, h, d, m, (x1 + x2) / 2, h / 2, (z1 + z2) / 2, true);
  wbox(w + .3, .5, d + .3, mat('#1a1a22', .7, .2), (x1 + x2) / 2, h + .25, (z1 + z2) / 2);
  return b;
}
function neon(text, color, w, h, x, y, z, ry = 0, light = true) {
  const t = canvasTex((g, W2, H2) => { g.clearRect(0, 0, W2, H2); g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, text, H2 * .62, 700, '"Chakra Petch", sans-serif', W2 * .92); g.shadowColor = color; g.shadowBlur = 28; g.fillStyle = color; g.fillText(text, W2 / 2, H2 / 2); g.shadowBlur = 0; g.fillStyle = '#ffffff'; g.globalAlpha = .7; g.fillText(text, W2 / 2, H2 / 2); }, 1024, 256);
  const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }); m.color.setScalar(2.4);
  const p = plane(w, h, m); p.position.set(x, y, z); p.rotation.y = ry; W.add(p);
  if (light) { const l = new THREE.PointLight(color, 3, 14, 1.4); l.position.set(x, y - .5, z + (ry ? -1.2 : 1.2)); W.add(l); }
  return p;
}
function storefront(x, z, w, color, ry = 0) {
  const t = canvasTex((g, W2, H2) => { const gr = g.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, color); gr.addColorStop(1, '#1a1020'); g.fillStyle = gr; g.fillRect(0, 0, W2, H2); g.fillStyle = 'rgba(0,0,0,.45)'; for (let i = 0; i < 8; i++) g.fillRect(Math.random() * W2, H2 * .45 + Math.random() * H2 * .3, 20 + Math.random() * 50, H2); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, H2 * .2, W2, 4); }, 256, 128);
  const m = new THREE.MeshBasicMaterial({ map: t }); m.color.setScalar(1.25);
  const p = plane(w, 2.6, m); p.position.set(x, 1.55, z); p.rotation.y = ry; W.add(p);
}
// near side (z<0), shop sits at x -7..7
building(-48, -21, -16, 0, 11, .35); building(-21, -7.15, -16, 0, 7.5, .45);
building(7.15, 21, -16, 0, 8.5, .4); building(21, 48, -16, 0, 15, .3, false);
storefront(-14, .01, 10, '#ff4fb8'); neon('PAWN 24H', '#ff4fb8', 6, 1.5, -14, 3.6, .05);
storefront(14, .01, 10, '#3fd6ff'); neon('NOODLE BAR', '#3fd6ff', 7, 1.6, 14, 3.9, .05);
storefront(-34, .01, 14, '#ffb347'); neon('ARCADE', '#ffb347', 6, 1.5, -34, 3.8, .05, 0, false);
storefront(34, .01, 14, '#9b7bff'); neon('LAUNDRY', '#9b7bff', 6, 1.4, 34, 3.8, .05, 0, false);
solid(-48, -16, -7.15, 0); solid(7.15, -16, 48, 0);
// far side (z>18)
building(-48, -26, 18, 34, 18, .35, false); building(-26, -8, 18, 34, 12, .4); building(-8, 10, 18, 34, 22, .3, false); building(10, 30, 18, 34, 10, .45); building(30, 48, 18, 34, 16, .35);
storefront(-17, 17.99, 12, '#ff6a6a', Math.PI); neon('KARAOKE', '#ff6a6a', 6, 1.5, -17, 3.8, 17.95, Math.PI);
storefront(1, 17.99, 10, '#7dffb0', Math.PI); neon('HOTEL', '#7dffb0', 5, 1.5, 1, 4.2, 17.95, Math.PI);
storefront(20, 17.99, 14, '#ffd36b', Math.PI); neon('24/7 MART', '#ffd36b', 7, 1.6, 20, 3.9, 17.95, Math.PI);
{ const v = neon('HOTEL', '#7dffb0', 9, 2.2, -.8, 14, 17.9, Math.PI, false); v.rotation.z = Math.PI / 2; }
solid(-48, 18, 48, 34);
// skyline
for (let i = 0; i < 40; i++) { const h = 20 + Math.random() * 60, w = 8 + Math.random() * 14, x = -150 + i * 7.5, z = (i % 2 ? -1 : 1) * (60 + Math.random() * 40); const t = winTex(.25, Math.random() < .5); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, Math.round(h / 10)); const b = box(w, h, w, new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#fff', emissiveIntensity: .7 }), x, h / 2, z, W); b.castShadow = false; }
// end walls so the street feels closed
wbox(1, 6, 14, mat('#191a22', .8, .1), -48, 3, 9, true); wbox(1, 6, 14, mat('#191a22', .8, .1), 48, 3, 9, true);

// THE SHOP (x -7..7, z -12..0)
const shopM = mat('#2b2a33', .7, .1), trim = mat('#ff6a2b', .5, .2);
{
  const floorT = canvasTex((g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#2a2c33' : '#202228'; g.fillRect(x * 32, y * 32, 32, 32); } }, 256, 256);
  floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(4, 3.5);
  const fl = plane(14, 12, new THREE.MeshStandardMaterial({ map: floorT, roughness: .25, metalness: .1 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, .155, -6); fl.receiveShadow = true; W.add(fl);
  wbox(14.3, 4.2, .3, shopM, 0, 2.1, -12, true);
  wbox(.3, 4.2, 12, shopM, -7, 2.1, -6, true); wbox(.3, 4.2, 12, shopM, 7, 2.1, -6, true);
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#7fb0d0', transparent: true, opacity: .18, roughness: .05, metalness: .1, envMapIntensity: 1.5 });
  [[-4.15], [4.15]].forEach(([x]) => { wbox(5.7, .8, .3, shopM, x, .4, 0); wbox(5.7, 1.2, .3, shopM, x, 3.6, 0); const gl = box(5.7, 2.2, .06, glassM, x, 1.9, 0, W); gl.castShadow = false; });
  wbox(2.6, 1.4, .3, shopM, 0, 3.5, 0);
  wbox(.15, 2.8, .35, trim, -1.3, 1.4, 0); wbox(.15, 2.8, .35, trim, 1.3, 1.4, 0);
  const roof = wbox(14.6, .3, 12.4, mat('#1c1c22', .8, .1), 0, 4.35, -6); roof.castShadow = true;
  // awning + sign
  const aw = wbox(9, .12, 1.8, mat('#c4481a', .7, 0), 0, 3.35, .9); aw.rotation.x = .18;
  neon('RIG RUSH', '#ff6a2b', 7, 1.7, 0, 4.85, .2);
  neon('OPEN', '#ff3b55', 1.8, .6, -4.2, 2.4, .1, 0, false);
  neon('PC BUILDS · REPAIRS', '#5fd8ff', 4.6, .7, 4.2, 2.6, .1, 0, false);
  // ceiling lights
  [-3, -8.5].forEach(z => { const p = box(4, .06, .5, glow('#fff3dd', 2.2), 0, 4.15, z, W); p.castShadow = false; const l = new THREE.PointLight('#ffe8c8', 7, 13, 1.2); l.position.set(0, 3.8, z); W.add(l); });
  // workbench at back
  wbox(5, .1, 1.6, mat('#5a3a24', .55, .05), 0, 1.0, -11.05);
  [[-2.3, -11.6], [2.3, -11.6], [-2.3, -10.5], [2.3, -10.5]].forEach(([x, z]) => wbox(.08, 1, .08, mat('#222', .5, .6), x, .55, z));
  const pc = box(.55, 1.0, 1.0, mat('#22262c', .4, .6), 1.4, 1.55, -11.2, W);
  const pcg = box(.02, .9, .9, glow('#ff6a2b', 1.4), 1.68, 1.55, -11.2, W); pcg.castShadow = false;
  const mon = box(1.5, .85, .06, new THREE.MeshBasicMaterial({ map: canvasTex((g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#20103a'); gr.addColorStop(1, '#0b2a3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#ff6a2b'; g.font = '700 46px "Chakra Petch"'; g.fillText('RIGMARK', 30, 90); g.fillStyle = '#9fe8c8'; g.font = '600 24px Barlow'; g.fillText('BENCH READY', 32, 130); }, 256, 160) }), -.6, 1.7, -11.5, W);
  wbox(.1, .3, .1, mat('#222', .5, .6), -.6, 1.2, -11.5);
  const benchLight = new THREE.PointLight('#ffb36b', 4, 6, 1.5); benchLight.position.set(0, 2.6, -10.2); W.add(benchLight);
  solid(-2.6, -12, 2.6, -10.2);
  // pegboard + posters
  const pb = plane(6, 2, mat('#2a3c40', .9, 0)); pb.position.set(0, 2.6, -11.84); W.add(pb);
  const poster = (txt, sub, x, c) => { const p = plane(1.6, 2.2, new THREE.MeshStandardMaterial({ map: canvasTex((g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; g.font = '700 34px "Chakra Petch"'; const lines = txt.split('|'); lines.forEach((l, i) => g.fillText(l, 18, 60 + i * 38)); g.font = '600 18px Barlow'; g.fillText(sub, 18, h - 30); }, 256, 352), roughness: .8 })); p.position.set(x, 2.4, -11.84); W.add(p); };
  poster('PASTE:|PEA|SIZE', 'ONE DOT. TRUST.', -4.6, '#ffd36b'); poster('TIGHTEN|THE|GPU', 'SAG IS REAL.', 4.6, '#7ee0c3');
  // shelves of part boxes on the left wall
  [.5, 1.3, 2.1].forEach(y => wbox(1.1, .06, 7.5, mat('#3b3f48', .5, .5), -6.3, y, -6.25));
  const lbl = ['GPU', 'CPU', 'RAM', 'PSU', 'SSD', 'FANS'];
  for (let i = 0; i < 18; i++) { const y = [.5, 1.3, 2.1][i % 3], z = -9.6 + Math.floor(i / 3) * 1.25; const b = box(.8, .5, .9, label(lbl[i % 6], 'NEW · SEALED', ['#22252b', '#3a2b1d', '#1e2a3a'][i % 3], '#fff', '#ff6a2b', 256, 128), -6.3, y + .28, z, W); b.rotation.y = (Math.random() - .5) * .2; }
  solid(-7, -10.2, -5.7, -2.3);
  // counter + register
  wbox(1.0, 1.1, 5, mat('#2f2e38', .5, .3), 4.9, .7, -5);
  wbox(1.1, .06, 5.1, mat('#8a5a34', .4, .1), 4.9, 1.28, -5);
  wbox(.5, .35, .45, mat('#191a1e', .4, .4), 4.9, 1.48, -4);
  solid(4.35, -7.55, 5.45, -2.45);
  solid(5.9, -1.6, 6.7, -.8); // plant
  // ---- extra shelving: right wall unit + double-sided aisle gondola ----
  const CAT_BOX = [['GPU', '#8bd450'], ['CPU', '#ff6a2b'], ['RAM', '#c99bff'], ['SSD', '#5fd8ff'], ['PSU', '#ffd36b'], ['FANS', '#7ee0c3'], ['COOLER', '#9ad1ff'], ['MOBO', '#ff8a8a']];
  const boxMats = CAT_BOX.map(([t, c], i) => label(t, 'NEW · SEALED', ['#22252b', '#2a2118', '#1b2433'][i % 3], '#ffffff', c, 256, 128));
  let bi = 0;
  const OCC_M = new THREE.MeshBasicMaterial({ visible: false });
  { const o = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.6, 7.6), OCC_M); o.position.set(-6.3, 1.3, -6.25); W.add(o); occluders.push(o); } // original left-wall shelves
  const shelfUnit = (x, z, len, ry, levels, accent) => {
    const g = new THREE.Group(); g.position.set(x, .15, z); g.rotation.y = ry; W.add(g);
    const frame = mat('#3b3f48', .45, .55), H = levels * .72 + .3;
    const occ = new THREE.Mesh(new THREE.BoxGeometry(len, H, .75), OCC_M); occ.position.y = H / 2; g.add(occ); occluders.push(occ);
    box(len, H, .04, mat('#1d2027', .8, .1), 0, H / 2, -.33, g);
    [-len / 2, len / 2].forEach(dx => box(.06, H, .7, frame, dx, H / 2, 0, g));
    for (let l = 0; l < levels; l++) {
      const y = .12 + l * .72;
      box(len, .05, .7, frame, 0, y, 0, g);
      const strip = box(len - .1, .03, .03, glow(accent, 2.6), 0, y + .02, .35, g); strip.castShadow = false;
      const n = Math.floor((len - .1) / .55);
      for (let i = 0; i < n; i++) {
        const w = .42 + ((bi * 37) % 9) / 100, h = .3 + ((bi * 53) % 13) / 100;
        const b = box(w, h, .46, boxMats[bi++ % boxMats.length], -len / 2 + .3 + i * .55, y + .025 + h / 2, .02, g);
        b.rotation.y = (((bi * 71) % 11) - 5) / 60;
      }
    }
    return g;
  };
  shelfUnit(6.45, -9.7, 3.0, -Math.PI / 2, 3, '#5fd8ff'); solid(6.05, -11.3, 7, -8.1);
  shelfUnit(-3.05, -5.6, 2.8, Math.PI / 2, 2, '#ff6a2b'); shelfUnit(-3.75, -5.6, 2.8, -Math.PI / 2, 2, '#c99bff'); solid(-4.15, -7.05, -2.65, -4.15);
  neon('PARTS', '#5fd8ff', 1.8, .55, 6.83, 3.0, -9.7, -Math.PI / 2, false);
  // second double-sided aisle (centre-right)
  shelfUnit(2.25, -4.4, 2.2, -Math.PI / 2, 3, '#ffd36b'); shelfUnit(2.95, -4.4, 2.2, Math.PI / 2, 3, '#7ee0c3'); solid(1.85, -5.55, 3.35, -3.25);
  // low display shelf along the front window (right)
  shelfUnit(3.4, -.75, 2.4, Math.PI, 1, '#ff3fb4'); solid(2.15, -1.15, 4.65, -.3);
  // tall unit on the back wall, left of the bench
  shelfUnit(-4.4, -11.45, 2.4, 0, 2, '#8bd450'); solid(-5.65, -12, -3.15, -11.05);
  neon('DEALS', '#ffd36b', 1.6, .5, 2.6, 2.95, -4.4, 0, false);
  // ---- wardrobe (front-left corner) ----
  const wr = new THREE.Group(); wr.position.set(-6.45, .15, -1.25); wr.rotation.y = Math.PI / 2; W.add(wr);
  box(1.5, 2.35, .7, mat('#5a3a24', .55, .05), 0, 1.175, 0, wr);
  const mirror = new THREE.MeshStandardMaterial({ color: '#cfe3ee', roughness: .02, metalness: 1, envMapIntensity: 1.4 });
  box(.66, 2.0, .03, mirror, -.36, 1.2, .36, wr); box(.66, 2.0, .03, mirror, .36, 1.2, .36, wr);
  box(.04, .3, .05, mat('#c9a646', .3, .9), -.05, 1.2, .4, wr); box(.04, .3, .05, mat('#c9a646', .3, .9), .05, 1.2, .4, wr);
  const wl = new THREE.Mesh(new THREE.TorusGeometry(.5, .02, 8, 40), glow('#ff3fb4', 2.4)); wl.position.set(0, 2.7, .1); wr.add(wl);
  neon('WARDROBE', '#ff3fb4', 1.6, .42, -6.05, 2.75, -1.25, Math.PI / 2, false);
  solid(-7, -2.05, -6.05, -.45);
  // plant + rug
  const pot = cyl(.3, .25, .55, mat('#c4481a', .7, 0)); pot.position.set(6.3, .43, -1.2); W.add(pot);
  const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(.7, 1), mat('#2f6a3a', .8, 0)); leaves.position.set(6.3, 1.2, -1.2); leaves.castShadow = true; W.add(leaves);
  const rug = plane(3, 2, mat('#5b2333', .95, 0)); rug.rotation.x = -Math.PI / 2; rug.position.set(0, .16, -8.6); W.add(rug);
  // walls for collision
  solid(-7.15, -12.15, 7.15, -11.85); solid(-7.15, -12, -6.85, 0); solid(6.85, -12, 7.15, 0);
  solid(-7.15, -.15, -1.3, .15); solid(1.3, -.15, 7.15, .15);
}
/* =================== BASE UPGRADES (bought with cash, shown in the shop) =================== */
const UPG = [
  { id: 'rgb', name: 'RGB ceiling strips', price: 150, icon: '🌈', desc: 'Colour-cycling LEDs all round the ceiling.' },
  { id: 'fame', name: 'Hall of fame wall', price: 200, icon: '🏆', desc: 'Big screen with your career stats and daily score.' },
  { id: 'tools', name: 'Pro toolkit wall', price: 250, icon: '🛠️', desc: 'Torque drivers and tool wall. +10% labour fee on every job.' },
  { id: 'floor', name: 'Neon grid floor', price: 300, icon: '🟪', desc: 'Glowing grid tiles under your feet.' },
  { id: 'couch', name: 'Couch + 75" TV', price: 350, icon: '🛋️', desc: 'Chill zone. The TV plays a visualiser.' },
  { id: 'arcade', name: 'Arcade cabinets', price: 400, icon: '🕹️', desc: 'Two retro machines with live attract screens.' },
  { id: 'desk', name: 'Gaming battlestation', price: 500, icon: '🖥️', desc: 'Triple monitors, RGB tower and a racing chair.' },
  { id: 'rack', name: 'Server rack', price: 600, icon: '🗄️', desc: 'Blinking lights and fan noise. Pure vibes.' },
  { id: 'holo', name: 'Hologram over the bench', price: 800, icon: '💠', desc: 'A spinning holographic knot above your workbench.' },
];
const UG = {}, UCOL = {}, UANIM = { rgb: [], screens: [], leds: [] };
const ugroup = id => { const g = new THREE.Group(); g.visible = false; W.add(g); UG[id] = g; return g; };
const screenTex = (kind) => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 144; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  UANIM.screens.push({ c, g: c.getContext('2d'), t, kind, f: Math.random() * 100 }); return t;
};
const screenMat = kind => { const m = new THREE.MeshBasicMaterial({ map: screenTex(kind) }); m.color.setScalar(1.6); return m; };
{
  // RGB strips
  const g = ugroup('rgb');
  [[0, -11.75, 13.8, 0], [0, -.3, 13.8, 0], [-6.75, -6, 11.4, 1], [6.75, -6, 11.4, 1]].forEach(([x, z, l, rot]) => {
    const m = new THREE.MeshBasicMaterial({ color: '#ff00ff' }); UANIM.rgb.push(m);
    const b = box(rot ? .06 : l, .06, rot ? l : .06, m, x, 4.12, z, g); b.castShadow = false;
  });
  // neon floor
  const fg = ugroup('floor');
  const ft = canvasTex((c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ff3fb4'; c.lineWidth = 3; for (let i = 0; i <= w; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); } c.strokeStyle = '#5fd8ff'; for (let i = 0; i <= h; i += 32) { c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }, 256, 256);
  ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(7, 6);
  const fm = new THREE.MeshBasicMaterial({ map: ft, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false }); UANIM.floorM = fm;
  const fp = plane(13.6, 11.6, fm); fp.rotation.x = -Math.PI / 2; fp.position.set(0, .162, -6); fg.add(fp);
  // tool wall (left wall, above shelves)
  const tg = ugroup('tools');
  const tt = canvasTex((c, w, h) => { c.fillStyle = '#20343a'; c.fillRect(0, 0, w, h); c.fillStyle = '#0c1517'; for (let y = 12; y < h; y += 24) for (let x = 12; x < w; x += 24) { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
    c.lineCap = 'round'; const tool = (x, col, len, head) => { c.strokeStyle = col; c.lineWidth = 12; c.beginPath(); c.moveTo(x, 40); c.lineTo(x, 40 + len); c.stroke(); c.fillStyle = '#c9ced6'; c.fillRect(x - 3, 40 + len, 6, head); };
    [['#ff6a2b', 90, 60], ['#5fd8ff', 70, 80], ['#ffd36b', 100, 40], ['#ff3fb4', 60, 90], ['#7ee0c3', 85, 55], ['#ff6a2b', 75, 70], ['#c99bff', 95, 45]].forEach(([col, l, hd], i) => tool(60 + i * 62, col, l, hd));
    c.fillStyle = '#ffd36b'; c.font = '700 30px "Chakra Petch"'; c.fillText('PRO TOOLKIT · +10%', 20, h - 20); }, 512, 256);
  const tp = plane(5.2, 2.2, new THREE.MeshStandardMaterial({ map: tt, roughness: .8, emissive: '#ffffff', emissiveMap: tt, emissiveIntensity: .25 })); tp.rotation.y = Math.PI / 2; tp.position.set(-6.83, 3.05, -6.3); tg.add(tp);
  // hall of fame (right wall behind counter)
  const hg = ugroup('fame');
  const fc = document.createElement('canvas'); fc.width = 512; fc.height = 300; const ftx = new THREE.CanvasTexture(fc); ftx.colorSpace = THREE.SRGBColorSpace; UANIM.fame = { c: fc, t: ftx };
  const fmM = new THREE.MeshBasicMaterial({ map: ftx }); fmM.color.setScalar(1.3);
  const fpn = plane(3.2, 1.9, fmM); fpn.rotation.y = -Math.PI / 2; fpn.position.set(6.82, 2.5, -4.6); hg.add(fpn);
  box(.06, 2.05, 3.35, mat('#111', .4, .5), 6.86, 2.5, -4.6, hg);
  // couch + TV
  const cg = ugroup('couch'); const fab = mat('#3b2a5a', .95, 0);
  box(2.2, .45, .9, fab, -3.4, .4, -1.85, cg); box(2.2, .7, .25, fab, -3.4, .95, -1.45, cg); box(.25, .65, .9, fab, -4.45, .6, -1.85, cg); box(.25, .65, .9, fab, -2.35, .6, -1.85, cg);
  [-3.9, -2.9].forEach(x => box(.7, .18, .7, mat('#5a3f86', .95, 0), x, .7, -1.9, cg));
  box(2.0, 1.15, .08, mat('#0a0a0c', .3, .4), -3.4, 1.65, -3.75, cg); const tv = plane(1.9, 1.06, screenMat('viz')); tv.position.set(-3.4, 1.65, -3.70); cg.add(tv);
  box(.15, .9, .15, mat('#222', .4, .6), -3.4, .6, -3.8, cg); box(.8, .05, .4, mat('#222', .4, .6), -3.4, .18, -3.8, cg);
  UCOL.couch = [[-4.6, -2.4, -2.25, -1.35], [-4.4, -3.95, -2.4, -3.6]];
  // arcade cabinets
  const ag = ugroup('arcade');
  [[3.6, '#ff3fb4'], [4.75, '#5fd8ff']].forEach(([x, col]) => {
    box(.85, 1.95, .8, mat('#141420', .5, .3), x, 1.12, -11.35, ag);
    const scr = plane(.66, .52, screenMat('game')); scr.position.set(x, 1.55, -10.94); scr.rotation.x = -.18; ag.add(scr);
    const mq = box(.85, .22, .1, glow(col, 2.2), x, 2.0, -10.92, ag); mq.castShadow = false;
    box(.85, .08, .35, mat('#22223a', .5, .3), x, 1.08, -10.85, ag);
    [-.15, .15].forEach(dx => { const k = cyl(.035, .035, .07, glow(dx < 0 ? '#ff3b55' : '#ffd36b', 2)); k.position.set(x + dx, 1.15, -10.8); ag.add(k); });
  });
  UCOL.arcade = [[3.1, -11.8, 5.25, -10.85]];
  // gaming battlestation
  const dg = ugroup('desk');
  box(2.1, .06, .8, mat('#151518', .35, .4), 3.2, .9, -8.5, dg); [[2.2, -8.85], [4.2, -8.85], [2.2, -8.15], [4.2, -8.15]].forEach(([x, z]) => box(.05, .75, .05, mat('#222', .4, .6), x, .52, z, dg));
  [[-.68, .4], [0, 0], [.68, -.4]].forEach(([dx, ry]) => { const m = new THREE.Group(); m.position.set(3.2 + dx, 1.32, -8.7 + Math.abs(dx) * .2); m.rotation.y = ry; dg.add(m); box(.66, .4, .03, mat('#0a0a0c', .3, .4), 0, 0, -.02, m); const sc = plane(.62, .36, screenMat(dx ? 'code' : 'game')); sc.position.z = .0; m.add(sc); });
  const tower = box(.25, .5, .5, mat('#141417', .3, .5), 4.0, 1.18, -8.55, dg); const tg2 = new THREE.MeshBasicMaterial({ color: '#ff00ff' }); UANIM.rgb.push(tg2); box(.01, .44, .44, tg2, 3.87, 1.18, -8.55, dg).castShadow = false;
  const chair = new THREE.Group(); chair.position.set(3.2, 0, -7.75); dg.add(chair); box(.55, .1, .55, mat('#c43a3a', .6, .1), 0, .6, 0, chair); box(.55, .75, .1, mat('#c43a3a', .6, .1), 0, 1.05, .27, chair); box(.06, .45, .06, mat('#222', .4, .6), 0, .35, 0, chair);
  UCOL.desk = [[2.1, -8.95, 4.3, -7.45]];
  // server rack
  const rg = ugroup('rack');
  box(.7, 2.3, .8, mat('#111216', .35, .6), 6.4, 1.3, -6.9, rg);
  const ledG = new THREE.BoxGeometry(.03, .03, .02);
  for (let i = 0; i < 48; i++) { const m = new THREE.MeshBasicMaterial({ color: i % 5 ? '#5ef0b5' : '#ffb347' }); const l = new THREE.Mesh(ledG, m); l.position.set(6.04, .4 + Math.floor(i / 6) * .26, -7.2 + (i % 6) * .1); rg.add(l); UANIM.leds.push(m); }
  UCOL.rack = [[6.0, -7.35, 7, -6.45]];
  // hologram
  const og = ugroup('holo');
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(.45, .13, 120, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color('#5fd8ff').multiplyScalar(2), wireframe: true, transparent: true, opacity: .8 })); knot.position.set(0, 3.35, -11); og.add(knot); UANIM.knot = knot;
  const beam = new THREE.Mesh(new THREE.ConeGeometry(.7, 2.1, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#5fd8ff', transparent: true, opacity: .08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); beam.position.set(0, 2.3, -11); beam.rotation.x = Math.PI; og.add(beam);
}
const ucolAdded = {};
function drawFame() {
  const F = UANIM.fame; if (!F) return; const g = F.c.getContext('2d'), w = F.c.width, h = F.c.height;
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2a1240'); gr.addColorStop(1, '#0b2a3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffd36b'; g.font = '700 40px "Chakra Petch"'; g.fillText('🏆 HALL OF FAME', 24, 56);
  g.fillStyle = '#fff'; g.font = '600 30px Barlow';
  [[`PCs delivered`, S.done], [`Cash earned`, fmt(S.cash)], [`Karma`, num(S.karma)], [`Today’s daily`, D.result ? D.result.score + ' / 100' : '—']].forEach(([a, b], i) => { g.globalAlpha = .7; g.fillText(a, 24, 110 + i * 46); g.globalAlpha = 1; g.fillText(String(b), 300, 110 + i * 46); });
  F.t.needsUpdate = true;
}
function applyUpgrades() {
  for (const u of UPG) {
    const own = !!S.upg[u.id]; UG[u.id].visible = own;
    if (own && UCOL[u.id] && !ucolAdded[u.id]) { UCOL[u.id].forEach(r => colliders.push(r)); ucolAdded[u.id] = true; }
    if (!own && ucolAdded[u.id]) { UCOL[u.id].forEach(r => { const i = colliders.indexOf(r); if (i >= 0) colliders.splice(i, 1); }); ucolAdded[u.id] = false; }
  }
  drawFame();
}
function buyUpgrade(id) {
  const u = UPG.find(x => x.id === id); if (!u || S.upg[id]) return;
  if (S.cash < u.price) { sfx.err(); toast(`Need ${fmt(u.price - S.cash)} more. Finish some contracts.`, 'bad'); return; }
  S.cash -= u.price; S.upg[id] = true; save(); applyUpgrades(); refresh(); sfx.cash(); toast(`${u.icon} ${u.name} installed in your shop!`, 'ok');
}
let scrTick = 0;
function animBase(dt) {
  const hue = (T * .08) % 1;
  UANIM.rgb.forEach((m, i) => { m.color.setHSL((hue + i * .12) % 1, 1, .55).multiplyScalar(2.2); });
  if (UANIM.floorM) UANIM.floorM.opacity = .28 + Math.sin(T * 2) * .08;
  if (UANIM.knot) { UANIM.knot.rotation.y += dt * .8; UANIM.knot.rotation.x += dt * .3; UANIM.knot.position.y = 3.35 + Math.sin(T * 1.5) * .08; }
  if (S.upg.rack) UANIM.leds.forEach((m, i) => { if (Math.random() < dt * 6) m.color.set(Math.random() < .8 ? '#5ef0b5' : Math.random() < .5 ? '#ffb347' : '#0a1a12').multiplyScalar(2); });
  if (++scrTick % 4) return;
  for (const s2 of UANIM.screens) {
    s2.f++; const g = s2.g, w = 256, h = 144, f = s2.f;
    if (s2.kind === 'game') { g.fillStyle = '#0a0018'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff3fb4'; for (let i = 0; i < 8; i++) g.fillRect(((i * 40 - f * 6) % (w + 40) + w + 40) % (w + 40) - 20, 100, 24, 6); g.fillStyle = '#5fd8ff'; g.fillRect(40, 70 + Math.sin(f * .3) * 18, 18, 18); g.fillStyle = '#ffd36b'; g.font = '700 16px monospace'; g.fillText('SCORE ' + (f * 10 % 99999), 10, 20); g.fillText(f % 20 < 10 ? 'INSERT COIN' : '', 80, 135); }
    else if (s2.kind === 'viz') { g.fillStyle = '#05040c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 24; i++) { const v = (Math.sin(f * .25 + i * .7) * .5 + .5) * (Math.sin(f * .07 + i) * .3 + .7); g.fillStyle = `hsl(${(i * 12 + f * 3) % 360},90%,60%)`; g.fillRect(8 + i * 10, h - v * 120, 7, v * 120); } }
    else { g.fillStyle = '#0b1020'; g.fillRect(0, 0, w, h); g.font = '12px monospace'; for (let i = 0; i < 10; i++) { g.fillStyle = ['#5ef0b5', '#5fd8ff', '#ffd36b', '#c99bff'][(i + f) % 4]; g.fillText('const rig = build(' + ((i * 7 + f) % 97) + ');'.slice(0, 10 + (i * 3 + f) % 20), 8, 14 + i * 13); } }
    s2.t.needsUpdate = true;
  }
}

// bench marker ring
const ring = new THREE.Mesh(new THREE.RingGeometry(.9, 1.1, 40), glow('#ff6a2b', 2)); ring.rotation.x = -Math.PI / 2; ring.position.set(0, .17, -9.4); W.add(ring);
const BENCH_POS = new THREE.Vector3(0, 0, -9.6);
const WARDROBE_POS = new THREE.Vector3(-5.5, 0, -1.25);

// street lamps
const lampPost = (x, z, ry, withLight) => {
  wbox(.14, 6, .14, mat('#2a2c33', .5, .7), x, 3, z);
  const arm = wbox(1.4, .1, .1, mat('#2a2c33', .5, .7), x + Math.sin(ry) * .7, 5.95, z + Math.cos(ry) * .7); arm.rotation.y = ry + Math.PI / 2;
  const hx = x + Math.sin(ry) * 1.3, hz = z + Math.cos(ry) * 1.3;
  wbox(.5, .14, .3, mat('#1a1b20', .5, .5), hx, 5.85, hz);
  const bulb = box(.4, .04, .22, glow('#ffd9a0', 4), hx, 5.77, hz, W); bulb.castShadow = false;
  if (withLight) { const l = new THREE.PointLight('#ffcf8a', 9, 16, 1.3); l.position.set(hx, 5.5, hz); W.add(l); const cone = new THREE.Mesh(new THREE.ConeGeometry(2.6, 5.6, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#ffcf8a', transparent: true, opacity: .045, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); cone.position.set(hx, 2.95, hz); W.add(cone); }
  solid(x - .15, z - .15, x + .15, z + .15);
};
[-26, -10, 10, 26].forEach(x => lampPost(x, 3.6, 0, true));
[-18, 2, 22, 40, -38].forEach((x, i) => lampPost(x, 14.4, Math.PI, i < 2));
// bus stop + props
{
  const bx = -8, bz = 16.6;
  wbox(4, .1, 1.6, mat('#2a2c33', .5, .6), bx, 2.6, bz); wbox(4, 2.4, .06, new THREE.MeshPhysicalMaterial({ color: '#8ac', transparent: true, opacity: .2, roughness: .1 }), bx, 1.4, bz + .75);
  [-1.9, 1.9].forEach(dx => wbox(.08, 2.5, .08, mat('#2a2c33', .5, .6), bx + dx, 1.35, bz + .75));
  wbox(2.6, .1, .5, mat('#555', .5, .4), bx, .6, bz + .45);
  const ad = box(1.2, 2, .08, new THREE.MeshBasicMaterial({ map: canvasTex((g, w, h) => { g.fillStyle = '#ff6a2b'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a0a03'; g.font = '700 40px "Chakra Petch"'; g.fillText('RIG', 20, 70); g.fillText('RUSH', 20, 112); g.font = '600 20px Barlow'; g.fillText('Builds in 2 minutes.', 20, 160); g.fillText('Across the street.', 20, 186); }, 256, 420) }), bx + 2.05, 1.4, bz + .2, W);
  ad.material.color.setScalar(1.4); ad.rotation.y = Math.PI / 2;
  solid(bx - 2, bz + .6, bx + 2.2, bz + .9);
  const tree = (x, z) => { const t = cyl(.12, .16, 2.4, mat('#3a2a1e', .8, 0)); t.position.set(x, 1.35, z); W.add(t); const f = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3, 1), mat('#1f4a2c', .85, 0)); f.position.set(x, 3.2, z); f.castShadow = true; W.add(f); wbox(1.2, .3, 1.2, mat('#3b3d44', .7, .1), x, .3, z); solid(x - .6, z - .6, x + .6, z + .6); };
  [[-20, 3.2], [18, 3.2], [-30, 15], [12, 15], [32, 15]].forEach(([x, z]) => tree(x, z));
  [[-4, 3.4], [8.3, 15.2]].forEach(([x, z]) => { wbox(.6, .9, .6, mat('#245a3a', .6, .3), x, .6, z); solid(x - .3, z - .3, x + .3, z + .3); });
  const hyd = cyl(.15, .18, .7, mat('#b8322a', .5, .3)); hyd.position.set(-2.4, .5, 3.5); W.add(hyd); solid(-2.6, 3.3, -2.2, 3.7);
}
// cars
const cars = [];
function makeCar(col) {
  const g = new THREE.Group(), body = mat(col, .25, .6);
  box(4.2, .65, 1.85, body, 0, .6, 0, g); const cab = box(2.3, .6, 1.65, mat('#0b0d12', .1, .6), -.2, 1.2, 0, g); cab.material.envMapIntensity = 2;
  box(2.35, .06, 1.7, body, -.2, 1.52, 0, g);
  [[-1.35, .9], [1.35, .9], [-1.35, -.9], [1.35, -.9]].forEach(([x, z]) => { const w = cyl(.36, .36, .26, mat('#0a0a0a', .8, 0), 'z', 18); w.position.set(x, .36, z); g.add(w); });
  [.6, -.6].forEach(z => { box(.06, .16, .4, glow('#fff4dd', 5), 2.11, .7, z, g).castShadow = false; box(.06, .14, .45, glow('#ff2a2a', 3), -2.11, .72, z, g).castShadow = false; });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.6, 9, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff1d0', transparent: true, opacity: .05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  beam.rotation.z = Math.PI / 2; beam.position.set(6.6, .6, 0); g.add(beam);
  W.add(g); return g;
}
['#c43a3a', '#2f6fd1', '#e8e4da', '#1f1f24', '#e0a128'].forEach((c, i) => { const g = makeCar(c); const dir = i % 2 ? -1 : 1; const z = dir > 0 ? 6.5 : 11.5; g.rotation.y = dir > 0 ? 0 : Math.PI; cars.push({ g, dir, z, x: -45 + i * 20, v: 9 + Math.random() * 4, vmax: 9 + Math.random() * 4, honk: 0, snd: null }); g.position.set(-45 + i * 20, 0, z); });
// rain
/* delivery truck */
const truck = (() => {
  const g = new THREE.Group(), body = mat('#e8e4da', .35, .3);
  box(2.0, 1.7, 2.1, mat('#ff6a2b', .35, .4), 2.6, 1.25, 0, g); // cab
  box(1.2, .7, 1.95, mat('#0b0d12', .1, .6), 3.1, 1.6, 0, g); // windscreen
  const cargo = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.6, 2.3), [body, body, body, body, label('RIG RUSH LOGISTICS', 'PC PARTS · SAME DAY', '#e8e4da', '#1a0a03', '#ff6a2b', 1024, 256), label('RIG RUSH LOGISTICS', 'PC PARTS · SAME DAY', '#e8e4da', '#1a0a03', '#ff6a2b', 1024, 256)]);
  cargo.position.set(-1.3, 1.75, 0); cargo.castShadow = true; g.add(cargo);
  [[-3, 1], [-1.6, 1], [2.5, 1], [-3, -1], [-1.6, -1], [2.5, -1]].forEach(([x, z]) => { const w = cyl(.45, .45, .3, mat('#0a0a0a', .8, 0), 'z', 18); w.position.set(x, .45, z * 1.02); g.add(w); });
  [.6, -.6].forEach(z => { box(.06, .2, .45, glow('#fff4dd', 5), 3.62, 1.0, z, g).castShadow = false; box(.06, .2, .4, glow('#ff2a2a', 3), -3.92, .9, z * 1.4, g).castShadow = false; });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.8, 10, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff1d0', transparent: true, opacity: .05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); beam.rotation.z = Math.PI / 2; beam.position.set(8.6, 1, 0); g.add(beam);
  g.position.set(-80, 0, 6.5); g.visible = false; W.add(g);
  return { g, state: 'idle', t: 0, boxes: [] };
})();
const RN = isTouch ? 900 : 1800, rainPos = new Float32Array(RN * 6), rainGeo = new THREE.BufferGeometry();
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#9fb4d8', transparent: true, opacity: .35 })); rain.frustumCulled = false; W.add(rain);
const inShop = (x, z, m = 0) => x > -7 - m && x < 7 + m && z > -12 - m && z < .2 + m;
function dropAt(i, px, pz, top) {
  let x, z, n = 0; do { x = px + (Math.random() - .5) * 50; z = pz + (Math.random() - .5) * 50; n++; } while (inShop(x, z, .3) && n < 6);
  const y = top ? 18 + Math.random() * 4 : Math.random() * 20; const o = i * 6;
  rainPos[o] = x; rainPos[o + 1] = y; rainPos[o + 2] = z; rainPos[o + 3] = x + .05; rainPos[o + 4] = y - .5; rainPos[o + 5] = z;
}
for (let i = 0; i < RN; i++) dropAt(i, 0, 5, false);

/* people */
function makePerson(o) {
  const g = new THREE.Group(), tumble = new THREE.Group(); tumble.position.y = .9; g.add(tumble);
  const M = (c, r = .75) => mat(c, r, 0);
  const shirt = M(o.shirt), jacket = o.jacket ? M(o.jacket, .6) : shirt, pants = M(o.pants, .85), skin = M(o.skin, .55), hairM = M(o.hair, .9), shoeM = M(o.shoes || '#e8e8e8', .5);
  const hips = new THREE.Group(); hips.position.y = .05; tumble.add(hips);
  const cap = (r, len, Mt, x, y, z, sx = 1, sz = 1, parent = hips) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, 12), Mt); m.position.set(x, y, z); m.scale.set(sx, 1, sz); m.castShadow = true; parent.add(m); return m; };
  const sph = (r, Mt, x, y, z, parent = hips, sc = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), Mt); m.position.set(x, y, z); m.scale.set(...sc); m.castShadow = true; parent.add(m); return m; };
  cap(.15, .08, pants, 0, .02, 0, 1.25, .85);
  cap(.15, .14, jacket, 0, .2, 0, 1.15, .8);
  cap(.18, .2, jacket, 0, .4, 0, 1.25, .78);
  sph(.075, jacket, -.22, .53, 0); sph(.075, jacket, .22, .53, 0);
  if (o.jacket) { box(.12, .4, .02, shirt, 0, .33, .135, hips).castShadow = false; box(.015, .4, .025, M('#d8d8d8', .3), 0, .33, .14, hips).castShadow = false; }
  if (o.pack) { box(.3, .36, .14, M(o.pack, .7), 0, .36, -.2, hips); }
  if (o.hood) sph(.11, jacket, 0, .6, -.12, hips, [1.5, .7, .9]);
  const neck = cyl(.055, .06, .12, skin); neck.position.y = .62; hips.add(neck);
  const head = new THREE.Group(); head.position.y = .79; hips.add(head);
  sph(.12, skin, 0, 0, 0, head, [.92, 1.08, 1]);
  sph(.06, skin, 0, -.065, .03, head, [1.25, .8, 1.1]);
  [-1, 1].forEach(sd => {
    sph(.025, skin, sd * .11, 0, 0, head, [.6, 1, 1]);
    sph(.021, M('#f4f4f4', .3), sd * .042, .015, .1, head); sph(.012, M('#1a1410', .2), sd * .042, .015, .118, head);
    const br = box(.045, .011, .012, hairM, sd * .043, .052, .112, head); br.rotation.z = -sd * .12; br.castShadow = false;
  });
  sph(.018, skin, 0, -.015, .123, head, [1, 1.1, 1.3]);
  box(.045, .008, .01, M('#7a3a36', .5), 0, -.056, .113, head).castShadow = false;
  const st = o.style || 'short';
  if (st === 'beanie') { const bm = M(o.beanie || '#ff6a2b', .9); const bn = new THREE.Mesh(new THREE.SphereGeometry(.132, 16, 10, 0, Math.PI * 2, 0, Math.PI * .52), bm); bn.position.y = .02; head.add(bn); const t = new THREE.Mesh(new THREE.TorusGeometry(.124, .024, 8, 24), bm); t.rotation.x = Math.PI / 2; t.position.y = .03; head.add(t); }
  else if (st !== 'bald') {
    const h = new THREE.Mesh(new THREE.SphereGeometry(.128, 16, 10, 0, Math.PI * 2, 0, Math.PI * .5), hairM); h.position.set(0, .015, -.008); h.scale.set(1, st === 'fade' ? .75 : 1.05, 1.05); head.add(h);
    if (st === 'long') cap(.1, .16, hairM, 0, -.09, -.07, 1.15, .6, head);
    if (st === 'bun') sph(.06, hairM, 0, .1, -.08, head);
    if (st === 'curly') for (let i = 0; i < 9; i++) sph(.045, hairM, Math.cos(i * .7) * .09, .06 + Math.sin(i * 1.3) * .02, Math.sin(i * .7) * .09 - .02, head);
  }
  const limb = (x, y, l1, l2, r, M1, M2, end) => {
    const up = new THREE.Group(); up.position.set(x, y, 0); hips.add(up);
    cap(r, l1 - r, M1, 0, -l1 / 2, 0, 1, 1, up);
    const low = new THREE.Group(); low.position.y = -l1; up.add(low);
    cap(r * .85, l2 - r, M2, 0, -l2 / 2, 0, 1, 1, low);
    end(low, -l2); return [up, low];
  };
  const foot = (p, y) => { box(.11, .07, .25, shoeM, 0, y - .02, .05, p); box(.115, .022, .26, M('#f2f2f2', .6), 0, y - .055, .05, p).castShadow = false; };
  const hand = (p, y) => sph(.045, skin, 0, y - .02, 0, p, [1, 1.2, .8]);
  const [legL, kneeL] = limb(-.095, 0, .45, .45, .072, pants, pants, foot), [legR, kneeR] = limb(.095, 0, .45, .45, .072, pants, pants, foot);
  const [armL, elbowL] = limb(-.25, .52, .28, .25, .055, jacket, o.tee ? skin : jacket, hand), [armR, elbowR] = limb(.25, .52, .28, .25, .055, jacket, o.tee ? skin : jacket, hand);
  g.scale.setScalar(o.h || 1);
  W.add(g);
  return { g, tumble, hips, legL, legR, kneeL, kneeR, armL, armR, elbowL, elbowR, head, phase: Math.random() * 6 };
}
function animPerson(p, speed, dt) {
  const k = Math.min(1, speed / 1.6), run = clamp((speed - 3) / 3, 0, 1); p.phase += dt * (3 + speed * 2.2);
  const sn = Math.sin(p.phase), cs = Math.cos(p.phase), a = sn * (k * .55 + run * .35);
  p.legL.rotation.x = a; p.legR.rotation.x = -a;
  p.kneeL.rotation.x = Math.max(0, cs) * (k * .8 + run * .7); p.kneeR.rotation.x = Math.max(0, -cs) * (k * .8 + run * .7);
  p.armL.rotation.x = -a * .9; p.armR.rotation.x = a * .9; p.armL.rotation.z = -.08; p.armR.rotation.z = .08;
  p.elbowL.rotation.x = p.elbowR.rotation.x = -(.2 + k * .2 + run * .8);
  p.hips.position.y = .05 + Math.abs(cs) * .04 * k + (speed < .1 ? Math.sin(p.phase * .5) * .005 : 0);
  p.hips.rotation.y = sn * .07 * k; p.hips.rotation.x = run * .12;
  p.head.rotation.y = speed < .1 ? Math.sin(p.phase * .23) * .35 : 0;
}
const SKIN = ['#f1c7a5', '#d9a07a', '#a86b48', '#6e4630', '#f4d3b8'], HAIR = ['#1b1410', '#3a2618', '#c9a15a', '#0e0e10', '#7a2b22', '#d8d8d8'];
const SHIRT = ['#3a5bd1', '#2d8a62', '#c43a3a', '#f0f0f0', '#7a3fd1', '#e0a128', '#222', '#d2588f'];
const randLook = shirt => { const j = Math.random() < .5; return { shirt: j ? pick(['#f0f0f0', '#222', '#d8d0c0']) : (shirt || pick(SHIRT)), jacket: j ? (shirt || pick(SHIRT)) : null, tee: !j && Math.random() < .6, pants: pick(['#22293a', '#2b3a5a', '#3a3a40', '#4a3a2a', '#1a1a1e']), skin: pick(SKIN), hair: pick(HAIR), shoes: pick(['#e8e8e8', '#222', '#b33', '#2f6fd1']), hood: !j && Math.random() < .3, pack: Math.random() < .25 ? pick(['#2a2a30', '#6a3a2a', '#2f5a3a']) : null, style: pick(['short', 'short', 'long', 'bun', 'fade', 'curly', 'beanie', 'bald']), beanie: pick(['#c43a3a', '#e0a128', '#2f6fd1', '#222']), h: .93 + Math.random() * .14 }; };

// player
const LOOK_KEY = 'rigrush.look';
const DEFAULT_LOOK = { shirt: '#1d2333', jacket: '#ff6a2b', pants: '#2a3550', skin: '#d9a07a', hair: '#1b1410', shoes: '#f0f0f0', style: 'beanie', beanie: '#1d2333', hood: false, pack: null, tee: false };
S.look = (() => { try { return { ...DEFAULT_LOOK, ...(JSON.parse(localStorage.getItem(LOOK_KEY)) || {}) }; } catch (e) { return { ...DEFAULT_LOOK }; } })();
let player = makePerson(S.look);
const playerBox = box(.55, .4, .45, mat('#b98a5a', .85, 0), 0, .2, .38, player.tumble); playerBox.visible = false;
const P = { pos: new THREE.Vector3(0, 0, -6), yaw: 0, pitch: .32, vel: new THREE.Vector3(), face: 0, speed: 0, wasIn: true, stepPhase: 0 };
player.g.position.copy(P.pos);
function rebuildPlayer() {
  const old = player; W.remove(old.g); old.tumble.remove(playerBox);
  player = makePerson(S.look); player.tumble.add(playerBox);
  player.g.position.copy(P.pos); player.g.rotation.y = P.face;
  try { localStorage.setItem(LOOK_KEY, JSON.stringify(S.look)); } catch (e) {}
}
function placePlayerAtBench() { P.pos.set(0, 0, -8.6); P.yaw = 0; P.face = 0; player.g.rotation.y = 0; }

// NPCs
const npcs = [];
const SPAWNS = [[-14, 2.6], [12, 2.6], [-30, 2.7], [30, 2.6], [-17, 15.5], [4.5, 15.4], [24, 15.6], [-40, 15.5], [40, 2.6]];
const markTex = (sym, c) => spriteTex((g, w, h) => { g.fillStyle = c; g.beginPath(); g.arc(w / 2, h / 2, w * .42, 0, 7); g.fill(); g.fillStyle = '#1a0a03'; g.font = `700 ${w * .62}px "Chakra Petch"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sym, w / 2, h / 2 + 4); });
let MT;
function addMarker(n, kind) {
  if (n.mark) { n.p.g.remove(n.mark); n.mark = null; }
  if (!kind) return;
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: MT[kind], depthTest: false, transparent: true })); m.material.color.setScalar(1.8);
  m.scale.setScalar(.55); m.position.y = 2.25; n.p.g.add(m); n.mark = m;
}
function spawnWalker() {
  const lane = pick([1.4, 2.9, 15.1, 16.7]), x = -44 + Math.random() * 88;
  const n = { kind: 'walker', p: makePerson(randLook()), name: pick(NAMES), dir: Math.random() < .5 ? 1 : -1, lane, speed: 1.1 + Math.random() * .5, pause: 0, talk: 0, voice: 160 + Math.random() * 220 };
  n.p.g.position.set(x, .15, lane); npcs.push(n);
}
for (let i = 0; i < (isTouch ? 6 : 9); i++) spawnWalker();
function spawnCustomer(job, idx) {
  const used = npcs.filter(n => n.kind === 'customer' && n.state !== 'leave').map(n => n.spot);
  const spots = SPAWNS.map((s, i) => i).filter(i => !used.includes(i));
  const spot = idx != null ? idx : pick(spots);
  const [x, z] = SPAWNS[spot];
  const n = { kind: 'customer', job, spot, p: makePerson(randLook(job.c)), name: 'u/' + job.u, talk: 0, voice: 180 + Math.random() * 200, home: new THREE.Vector3(x, .15, z), path: [] };
  n.p.g.position.set(x, .15, z); n.p.g.rotation.y = z < 9 ? Math.PI : 0; addMarker(n, 'job'); npcs.push(n);
  return n;
}
function spawnDaily() {
  const n = { kind: 'customer', job: DAILY, spot: -1, p: makePerson({ ...randLook('#ffd36b'), jacket: '#ffd36b' }), name: 'u/' + DAILY.u, talk: 0, voice: 210, home: new THREE.Vector3(4.6, .15, 2.4), path: [] };
  n.p.g.position.copy(n.home); n.p.g.rotation.y = Math.PI; addMarker(n, 'daily'); npcs.push(n);
}
function refillOffers() {
  const open = () => npcs.filter(n => n.kind === 'customer' && !n.job.daily && n.state !== 'leave' && !(S.job && S.job.npc === n));
  const ex = open().map(n => n.job.u).concat(S.job ? [S.job.u] : [], [DAILY.u]);
  while (open().length < 3) { const j = makeJob(ex); ex.push(j.u); spawnCustomer(j); if (S.booted) notify('💼', 'New contract', `u/${j.u} · ${fmt(j.budget)} budget`); }
}

/* =================== MODES, HUD, INPUT =================== */
const rp = new RenderPass(W, wcam);
const composer = new EffectComposer(renderer);
composer.addPass(rp);
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .75, .5, .85); composer.addPass(bloom);
composer.addPass(new OutputPass());
function setMode(m) {
  S.mode = m; document.body.className = 'm-' + m;
  controls.enabled = m === 'build';
  rp.scene = m === 'build' ? scene : W; rp.camera = m === 'build' ? camera : wcam;
  bloom.strength = m === 'build' ? .45 : .8; bloom.threshold = m === 'build' ? .92 : .8;
  if (m !== 'walk') { $('#prompt').classList.remove('on'); if (typeof phone === 'function') { phone(false); closeWardrobe(); } }
  resize(); refresh(); updateObjective();
}
function fadeTo(fn) { const f = $('#fade'); f.classList.add('on'); setTimeout(() => { fn(); setTimeout(() => f.classList.remove('on'), 60); }, 360); }
function updateObjective() {
  const J = S.job; let t, d;
  if (!J) { t = D.result ? 'Find a customer' : 'Take the Daily Contract'; d = D.result ? 'Daily done. People with an orange ! still want PCs built (career jobs).' : `The gold ★ outside your shop is today’s ranked job (u/${DAILY.u}). Orange ! customers are practice/career jobs.`; }
  else if (J.state === 'build') { t = `Build u/${J.u}’s PC`; d = 'Go to the glowing workbench at the back of your shop and press E.'; }
  else { t = `Deliver to u/${J.u}`; d = 'They’re waiting where you met them. Green dot on your map.'; }
  $('#objT').textContent = t; $('#objD').textContent = d;
}
const keys = {};
addEventListener('keydown', e => {
  if (e.repeat && e.code === 'KeyE') return;
  keys[e.code] = true;
  if (S.mode === 'walk') {
    if (e.code === 'KeyE' && !$('#talk').classList.contains('on')) interact();
    else if ((e.code === 'KeyE' || e.code === 'Enter') && $('#talk').classList.contains('on')) { const b = $('#talk .pri'); if (b) b.click(); }
    if (e.code === 'Escape') { closeTalk(); closeWardrobe(); phone(false); }
    if (e.code === 'KeyP' && !$('#talk').classList.contains('on')) phone(!PH.on);
  }
  if (S.mode === 'build') {
    if (e.key === 'Escape' && S.sel) clearSel();
    if (e.key === 'Enter' && S.sel && document.activeElement === document.body) install(S.sel.cat, S.sel.item);
  }
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
// look drag (walk mode)
let look = null;
canvas.addEventListener('pointerdown', e => {
  if (S.mode === 'walk') { look = { id: e.pointerId, x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); }
});
canvas.addEventListener('pointermove', e => {
  if (S.mode === 'walk' && look && e.pointerId === look.id) {
    const sens = isTouch ? .006 : .0045;
    P.yaw -= (e.clientX - look.x) * sens; P.pitch = clamp(P.pitch + (e.clientY - look.y) * sens * .8, -.05, .95); look.x = e.clientX; look.y = e.clientY;
  }
});
canvas.addEventListener('pointerup', e => { if (look && e.pointerId === look.id) look = null; });
canvas.addEventListener('wheel', e => { if (S.mode === 'walk') camDist = clamp(camDist + e.deltaY * .004, 2.2, 7); }, { passive: true });
let camDist = 4.4;
// joystick
const joy = { x: 0, y: 0, id: null };
{
  const el = $('#joy'), kn = $('#knob');
  const set = e => { const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2); const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } joy.x = dx; joy.y = dy; kn.style.transform = `translate(${dx * 38}px,${dy * 38}px)`; };
  el.addEventListener('pointerdown', e => { joy.id = e.pointerId; el.setPointerCapture(e.pointerId); set(e); ac(); });
  el.addEventListener('pointermove', e => { if (e.pointerId === joy.id) set(e); });
  const end = () => { joy.id = null; joy.x = joy.y = 0; kn.style.transform = ''; };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
}
$('#prompt').onclick = () => interact();

// interaction
let near = null;
function findNear() {
  let best = null, bd = 2.6;
  for (const n of npcs) { const d = n.p.g.position.distanceTo(P.pos); if (d < bd && n.state !== 'leave') { bd = d; best = { t: 'npc', n }; } }
  if (P.pos.distanceTo(BENCH_POS) < 2.4) best = { t: 'bench' };
  if (P.pos.distanceTo(WARDROBE_POS) < 1.6) best = { t: 'wardrobe' };
  return best;
}
function promptText(o) {
  if (!o) return '';
  if (o.t === 'wardrobe') return 'Open wardrobe';
  if (o.t === 'bench') return !S.job ? 'Workbench (no job yet)' : S.job.state === 'build' ? `Start building for u/${S.job.u}` : 'Workbench';
  const n = o.n;
  if (n.kind === 'customer') { if (S.job && S.job.id === n.job.id) return S.job.state === 'deliver' ? `Deliver PC to ${n.name}` : `Talk to ${n.name}`; return `Talk to ${n.name}`; }
  return `Chat with ${n.name}`;
}
function bubble(n, text, ms = 3200) {
  if (!n.bub) { n.bub = document.createElement('div'); n.bub.className = 'bub'; $('#bubbles').append(n.bub); }
  n.bub.innerHTML = `<small>${esc(n.name)}</small>${esc(text)}`; n.bub.style.display = 'block'; n.bubT = performance.now() + ms;
}
function interact() {
  if (!near || S.mode !== 'walk' || P.ko) return; ac();
  if (near.t === 'wardrobe') { openWardrobe(); return; }
  if (near.t === 'bench') {
    if (!S.job) { sfx.err(); toast('No commission yet. Find someone with an orange ! outside.', 'bad'); return; }
    if (S.job.state !== 'build') { toast(`Deliver u/${S.job.u}’s PC first.`); return; }
    sfx.click(); fadeTo(() => { camera.position.copy(HOME.pos); controls.target.copy(HOME.tgt); setMode('build'); });
    return;
  }
  const n = near.n; n.talk = 4; face(n, P.pos);
  if (n.kind === 'walker') { const t = pick(CHAT); bubble(n, t); blips(n, t); return; }
  if (S.job && S.job.id === n.job.id) {
    if (S.job.state === 'deliver') deliver(n);
    else { const t = pick(['How’s my build going?', 'Take your time. Actually, don’t.', 'Remember the thermal paste!']); bubble(n, t); blips(n, t); }
    return;
  }
  openTalk(n);
}
function blips(n, t) { const k = Math.min(14, Math.floor(t.length / 4)); for (let i = 0; i < k; i++) setTimeout(() => sfx.blip(n.voice), i * 55); }
function face(n, v) { const d = v.clone().sub(n.p.g.position); n.p.g.rotation.y = Math.atan2(d.x, d.z); }
let typing = null;
function openTalk(n) {
  const J = n.job, os = OSES.find(o => o.id === J.os), busy = !!S.job, dDone = J.daily && D.result;
  const chips = (J.daily ? [`${TWIST.icon} ${TWIST.name}`] : []).concat([`Budget ${fmt(J.budget)}`, `RigMark ${num(J.min)}+`, `${J.ram} GB RAM`, `${gbTxt(J.ssd)} SSD`, os.name].concat(J.plat ? [J.plat + ' only'] : [], J.cpu ? [`CPU score ${J.cpu}+`] : [], J.rgb ? ['2+ RGB parts'] : []));
  $('#talk').innerHTML = `<div class="av" style="background:${J.c}">${esc(J.u[0].toUpperCase())}</div><div style="flex:1"><b>${esc(n.name)}</b>${J.daily ? '<span class="dtag">★ DAILY · RANKED · ONE TRY</span>' : ''} <span style="color:var(--mute);font-size:13px">pays ${fmt(Math.round(J.budget * .12 + 60))} + speed bonus</span><p id="tText"></p><div class="tchips">${chips.map(c => `<span>${esc(c)}</span>`).join('')}</div><div class="row2">${busy ? `<button class="btn" disabled>Finish u/${esc(S.job.u)}’s build first</button>` : dDone ? `<button class="btn" disabled>Done today · ${D.result.score}/100</button>` : `<button class="btn pri" id="tYes">${J.daily ? 'Take the Daily Contract' : 'Take the job'}</button>`}<button class="btn" id="tNo">Later</button></div></div>`;
  $('#talk').classList.add('on');
  const txt = `${J.daily ? 'Everyone in town is building my PC today, so make yours the best. ' : 'Hey! '}${J.t} Budget’s ${fmt(J.budget)}, ${os.name} on it please.`; let i = 0; clearInterval(typing);
  typing = setInterval(() => { i += 2; $('#tText').textContent = txt.slice(0, i); if (i % 6 === 0) sfx.blip(n.voice); if (i >= txt.length) clearInterval(typing); }, 22);
  if (!busy && !dDone) $('#tYes').onclick = () => { clearInterval(typing); acceptJob(n); };
  $('#tNo').onclick = closeTalk;
}
function closeTalk() { clearInterval(typing); $('#talk').classList.remove('on'); }
function acceptJob(n) {
  closeTalk(); S.job = n.job; S.job.state = 'build'; S.job.npc = n; addMarker(n, null); sfx.ok();
  bubble(n, 'Deal! I’ll wait right here.'); toast(`Job taken: u/${n.job.u}. Head to your workbench.`, 'ok');
  updateObjective(); refresh();
}
function deliver(n) {
  const C = S.carry, J = S.job;
  S.cash += C.total; S.karma += C.kd; S.done++;
  C.repay = 0; if (S.debt > 0 && C.total > 0) { C.repay = Math.min(S.debt, Math.round(C.total * .25)); S.debt -= C.repay; S.cash -= C.repay; }
  save(); playerBox.visible = false; sfx.cash();
  const pool = REVIEWS[C.stars] || REVIEWS[3], txt = pick(pool);
  bubble(n, txt, 5000); blips(n, txt);
  $('#rT').textContent = C.passed ? (C.stars === 5 ? 'Flawless delivery' : 'Delivered') : 'Customer unhappy';
  $('#rStars').innerHTML = [1, 2, 3, 4, 5].map(i => `<span class="${i <= C.stars ? '' : 'off'}">★</span>`).join('');
  const ups = C.passed ? Math.round(C.stars * C.stars * 17 + Math.random() * 40) : Math.round(Math.random() * 6);
  $('#rRev').innerHTML = `<div class="rh"><b>u/${esc(J.u)}</b> · left a review just now</div><p>${esc(txt)}</p><div class="up">▲ ${ups} points</div>`;
  const rows = [['RigMark', `${num(C.final)} <span style="color:var(--mute)">/ ${num(J.min)}</span>`], ['Parts + OS cost', `${fmt(C.cost)} <span style="color:var(--mute)">/ ${fmt(J.budget)}</span>`], ['Bench time', mmss(C.secs)], ['OS', esc(C.os)]];
  if (C.miss.length) rows.push(['Missed', `<span class="neg">${esc(C.miss.join(', '))}</span>`]);
  rows.push(['Labour fee', `<span class="pos">+${fmt(C.fee)}</span>`], ['Speed bonus', `<span class="pos">+${fmt(C.speed)}</span>`]);
  if (C.pen) rows.push([`Failed POSTs ×${C.strikes}`, `<span class="neg">−${fmt(C.pen)}</span>`]);
  if (C.supplied) rows.push(['Parts from your stock (retail)', `<span class="pos">+${fmt(C.supplied)}</span>`]);
  rows.push(['Karma', `<span class="${C.kd >= 0 ? 'pos' : 'neg'}">${C.kd >= 0 ? '+' : ''}${C.kd}</span>`]);
  if (C.repay) rows.push(['Loan repayment (25%)', `<span class="neg">−${fmt(C.repay)}</span>`]);
  $('#rTbl').innerHTML = rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('') + `<tr class="tot"><td>Payout${C.repay ? ' (after loan)' : ''}</td><td class="${C.total - C.repay >= 0 ? 'pos' : 'neg'}">${C.total - C.repay >= 0 ? '+' : ''}${fmt(C.total - C.repay)}</td></tr>`;
  S.last = { final: C.final, secs: C.secs, stars: C.stars, user: J.u }; S.lastDaily = !!J.daily;
  $('#rDaily').hidden = !J.daily; if (J.daily) finishDaily(C, J);
  $('#mRes').classList.add('on');
  // customer walks off happy
  addMarker(n, null); n.state = 'leave'; n.leaveX = n.p.g.position.x < 0 ? -50 : 50;
  S.job = null; S.carry = null; updateObjective(); refresh();
  drawFame();
  setTimeout(refillOffers, 2500);
}

/* =================== WARDROBE =================== */
const WOPT = {
  jacket: [null, '#ff6a2b', '#1d2333', '#c43a3a', '#2f6fd1', '#2d8a62', '#7a3fd1', '#e0a128', '#f0f0f0', '#222222', '#ff3fb4', '#5fd8ff'],
  shirt: ['#1d2333', '#f0f0f0', '#222222', '#3a5bd1', '#2d8a62', '#c43a3a', '#7a3fd1', '#e0a128', '#d2588f', '#7ee0c3'],
  pants: ['#2a3550', '#22293a', '#3a3a40', '#4a3a2a', '#1a1a1e', '#6b4a2a', '#2f5a3a', '#8a8a90', '#c9b28a'],
  shoes: ['#f0f0f0', '#222222', '#bb3333', '#2f6fd1', '#e0a128', '#ff6a2b'],
  style: ['short', 'long', 'bun', 'fade', 'curly', 'beanie', 'bald'],
  hair: ['#1b1410', '#3a2618', '#c9a15a', '#0e0e10', '#7a2b22', '#d8d8d8', '#ff3fb4', '#5fd8ff'],
  beanie: ['#1d2333', '#c43a3a', '#e0a128', '#2f6fd1', '#ff6a2b', '#222222', '#f0f0f0'],
  skin: ['#f4d3b8', '#f1c7a5', '#d9a07a', '#a86b48', '#6e4630'],
  pack: [null, '#2a2a30', '#6a3a2a', '#2f5a3a', '#ff6a2b'],
};
const WLBL = { jacket: 'Jacket', shirt: 'Top', pants: 'Pants', shoes: 'Shoes', style: 'Hair style', hair: 'Hair colour', beanie: 'Beanie colour', skin: 'Skin tone', pack: 'Backpack' };
function openWardrobe() {
  if (S.mode !== 'walk') return; phone(false); closeTalk();
  const d = WARDROBE_POS.clone().sub(P.pos); d.y = 0; if (d.lengthSq() < .01) d.set(1, 0, 0); d.normalize().multiplyScalar(-1);
  S.wardrobe = { dir: P.pos.distanceTo(WARDROBE_POS) < 3 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(Math.sin(P.yaw), 0, Math.cos(P.yaw)) };
  sfx.click(); renderWardrobe(); $('#wardrobe').classList.add('on');
}
function closeWardrobe() { if (!S.wardrobe) return; S.wardrobe = null; $('#wardrobe').classList.remove('on'); }
function renderWardrobe() {
  const L = S.look, sw = (k, v) => {
    const on = L[k] === v;
    if (k === 'style') return `<button class="txt ${on ? 'on' : ''}" data-k="${k}" data-v="${v}">${v}</button>`;
    if (v === null) return `<button class="txt ${on ? 'on' : ''}" data-k="${k}" data-v="null">none</button>`;
    return `<button class="${on ? 'on' : ''}" style="background:${v}" data-k="${k}" data-v="${v}" aria-label="${WLBL[k]} ${v}"></button>`;
  };
  $('#wardrobe').innerHTML = `<h3>👕 Wardrobe</h3><p class="note" style="margin:0">Changes save automatically.</p>
    ${Object.keys(WOPT).filter(k => k !== 'beanie' || L.style === 'beanie').map(k => `<div class="wsec">${WLBL[k]}</div><div class="sw">${WOPT[k].map(v => sw(k, v)).join('')}</div>`).join('')}
    <div class="wsec">Extras</div><div class="sw"><button class="txt ${L.hood ? 'on' : ''}" data-t="hood">Hoodie hood</button><button class="txt ${L.tee ? 'on' : ''}" data-t="tee">Short sleeves</button></div>
    <div class="row2" style="margin-top:16px"><button class="btn" id="wRand">🎲 Random</button><button class="btn pri" id="wDone">Done</button></div>`;
}
$('#wardrobe').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'wDone') { closeWardrobe(); sfx.ok(); return; }
  if (b.id === 'wRand') { for (const k in WOPT) S.look[k] = pick(WOPT[k]); S.look.hood = Math.random() < .3; S.look.tee = Math.random() < .4; }
  else if (b.dataset.t) S.look[b.dataset.t] = !S.look[b.dataset.t];
  else if (b.dataset.k) { const v = b.dataset.v === 'null' ? null : b.dataset.v; S.look[b.dataset.k] = v; }
  else return;
  sfx.pop(); rebuildPlayer(); renderWardrobe();
});

/* =================== PHONE (GTA style) =================== */
const PH = { on: false, app: 'home' };
const beacon = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, 40, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#ffd36b', transparent: true, opacity: .22, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
beacon.visible = false; W.add(beacon);
function gpsTarget() {
  const g = S.gps; if (!g) return null;
  if (g.t === 'npc') { if (!npcs.includes(g.n) || g.n.state === 'leave') { S.gps = null; return null; } return g.n.p.g.position; }
  return g.t === 'bench' ? BENCH_POS : WARDROBE_POS;
}
function updateGps() {
  const t = gpsTarget(); beacon.visible = !!t;
  if (!t) return;
  beacon.position.set(t.x, 20, t.z); beacon.material.opacity = .16 + Math.sin(T * 4) * .08;
  if (P.pos.distanceTo(t) < 2.2) { S.gps = null; beacon.visible = false; sfx.chime(); toast('You’ve arrived.', 'ok'); }
}
function setGps(g, what) { S.gps = g; sfx.click(); toast(`GPS set: ${what}. Follow the gold beam.`, 'ok'); phone(false); }
function phone(on) {
  if (on && S.mode !== 'walk') return;
  PH.on = on; $('#phone').classList.toggle('on', on);
  if (on) { closeTalk(); PH.app = 'home'; renderPhone(); sfx.tone ? 0 : tone(1500, .05, 'sine', .04); }
}
const openJobs = () => npcs.filter(n => n.kind === 'customer' && n.state !== 'leave' && !(S.job && S.job.npc === n));
function renderPhone() {
  const now = new Date(); $('#phClock').textContent = now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0');
  const sc = $('#phScreen');
  if (PH.app === 'home') {
    const n = openJobs().length, owned = UPG.filter(u => S.upg[u.id]).length;
    const icon = (app, bg, ic, label, badge) => `<button class="app" data-app="${app}"><i style="background:${bg}">${ic}</i>${badge ? `<span class="badge">${badge}</span>` : ''}<span>${label}</span></button>`;
    sc.innerHTML = `<div class="ph-time">${$('#phClock').textContent}</div><div class="ph-date">${now.toDateString()}</div>
      <div class="widgets"><div class="wdg"><small>Neon City</small><b>🌧 14°</b><small>Rain all night</small></div><div class="wdg"><small>Balance</small><b>${fmt(S.cash)}</b><small>${S.done} builds · ${owned}/9 upgrades</small></div></div>
      <div class="apps">
        ${icon('jobs', 'linear-gradient(135deg,#ff6a2b,#ffb347)', '💼', 'Contracts', n)}
        ${icon('daily', 'linear-gradient(135deg,#ffd36b,#ff9f1a)', '★', 'Daily', D.result ? '' : '1')}
        ${icon('base', 'linear-gradient(135deg,#5ef0b5,#1f8a62)', '🏠', 'Base', '')}
        ${icon('store', 'linear-gradient(135deg,#3aa0ff,#1b3fa0)', '🛒', 'Store', Object.keys(CART).length || '')}
        ${icon('wardrobe', 'linear-gradient(135deg,#ff3fb4,#7a3fd1)', '👕', 'Wardrobe', '')}
        ${icon('gps', 'linear-gradient(135deg,#5fd8ff,#2f6fd1)', '📍', 'GPS', '')}
        ${icon('stats', 'linear-gradient(135deg,#c9ced6,#5a6070)', '💰', 'Bank', '')}
      </div>
      <div class="dock">
        ${icon('sound', 'linear-gradient(135deg,#9aa0b5,#4a4f63)', S.mute ? '🔇' : '🔊', 'Sound', '')}
        ${icon('gfx', 'linear-gradient(135deg,#76b900,#1f5c3a)', '✨', S.ultra ? 'Ultra' : 'Balanced', '')}
        ${icon('close', 'linear-gradient(135deg,#3a3f52,#1b1e2a)', '✕', 'Close', '')}
      </div>`;
    return;
  }
  const head = t => `<div class="ph-head"><button data-app="home" aria-label="Back">‹</button><b>${t}</b></div>`;
  if (PH.app === 'jobs') {
    const cur = S.job ? `<div class="jobc ${S.job.daily ? 'gold' : ''}"><b>Current: u/${esc(S.job.u)}</b>${S.job.daily ? '<span class="dtag">★ DAILY</span>' : ''}<p>${S.job.state === 'build' ? 'Build it at your workbench.' : 'Deliver the boxed PC.'}</p><div class="row2"><button class="btn pri" data-gps="${S.job.state === 'build' ? 'bench' : 'cur'}">📍 GPS</button></div></div>` : '';
    const list = openJobs().sort((a, b) => (b.job.daily ? 1 : 0) - (a.job.daily ? 1 : 0)).map(n => {
      const J = n.job, os = OSES.find(o => o.id === J.os), d = Math.round(n.p.g.position.distanceTo(P.pos));
      const dDone = J.daily && D.result;
      return `<div class="jobc ${J.daily ? 'gold' : ''}"><b>u/${esc(J.u)}</b>${J.daily ? '<span class="dtag">★ RANKED</span>' : ''}<p>${esc(J.t)}</p>
        <div class="tchips"><span>${fmt(J.budget)}</span><span>RigMark ${num(J.min)}+</span><span>${J.ram} GB</span><span>${esc(os.name.split(' ')[0])}</span><span>${d} m</span></div>
        <div class="row2"><button class="btn" data-gps-n="${npcs.indexOf(n)}">📍 GPS</button>${S.job || dDone ? '' : `<button class="btn pri" data-acc="${npcs.indexOf(n)}">Accept</button>`}</div></div>`;
    }).join('');
    sc.innerHTML = head('Contracts') + cur + (list || '<p class="note">No open contracts right now. Check back soon.</p>');
  } else if (PH.app === 'daily') {
    sc.innerHTML = head('Daily Contract') + `<div id="phDaily"></div>`;
    if (D.result) renderDaily($('#phDaily'), true);
    else { const os = OSES.find(o => o.id === DAILY.os); $('#phDaily').innerHTML = `<div class="daily"><div class="dh">★ #${DAY} · not played yet</div><p><b>u/${esc(DAILY.u)}</b>: “${esc(DAILY.t)}”</p><p style="margin-top:6px">${fmt(DAILY.budget)} · RigMark ${num(DAILY.min)}+ · ${esc(os.name)}. One try, ranked.</p>${twistHtml()}</div>`; }
  } else if (PH.app === 'gps') {
    sc.innerHTML = head('GPS') + `<div class="jobc"><b>🔧 Workbench</b><div class="row2" style="margin-top:6px"><button class="btn" data-gps="bench">Set route</button></div></div><div class="jobc"><b>👕 Wardrobe</b><div class="row2" style="margin-top:6px"><button class="btn" data-gps="wardrobe">Set route</button></div></div>${S.gps ? '<button class="btn" data-gps="clear" style="width:100%">Clear route</button>' : ''}`;
  } else if (PH.app === 'base') {
    sc.innerHTML = head('Base upgrades') + `<p class="note" style="margin:0 0 8px">Balance <b style="color:#5ef0b5">${fmt(S.cash)}</b>. Buy upgrades and they appear in your shop.</p>` + UPG.map(u => `<div class="jobc ${S.upg[u.id] ? 'owned' : ''}"><div style="display:flex;gap:10px;align-items:center"><span style="font-size:26px">${u.icon}</span><div style="flex:1"><b>${u.name}</b><p style="margin:2px 0 0">${u.desc}</p></div></div>
      <div class="row2" style="margin-top:6px">${S.upg[u.id] ? '<button class="btn" disabled>✓ Installed</button>' : `<button class="btn ${S.cash >= u.price ? 'pri' : ''}" data-buy="${u.id}">Buy · ${fmt(u.price)}</button>`}</div></div>`).join('');
  } else if (PH.app === 'store') {
    PH.cat = PH.cat || 'gpu';
    const list = PARTS[PH.cat].slice().sort((a, b) => a.price - b.price);
    const tr = truck.state === 'idle' ? (S.orders.length ? 'Truck loading…' : '') : truck.state === 'out' ? 'Truck leaving' : '🚚 Truck on the way!';
    sc.innerHTML = head('PartsMart') + `<p class="note" style="margin:0 0 6px">Wholesale <b style="color:#5ef0b5">15% off</b>. Delivered by truck to your stockroom. Use stock in builds and the customer pays you full retail.</p>
      ${tr ? `<div class="jobc gold" style="padding:8px">${tr}</div>` : ''}
      <div class="sortbar" style="flex-wrap:wrap">${CATS.map(c => `<button class="${PH.cat === c.k ? 'on' : ''}" data-scat="${c.k}">${c.n}</button>`).join('')}</div>
      ${list.map(p => { const k = PH.cat + ':' + p.id, q = CART[k] || 0, own = S.inv[k] || 0; return `<div class="jobc storec"><span class="thumb">${artFor(PH.cat, p)}</span><div style="flex:1;min-width:0"><b style="font-size:13.5px">${esc(p.name)}</b><p style="margin:2px 0"><s style="color:var(--mute)">${fmt(p.price)}</s> <b style="color:#5ef0b5">${fmt(Math.round(p.price * WHOLESALE))}</b>${own ? ` · 📦 ${own}` : ''}</p>
        <div class="qty"><button data-q="${k}" data-d="-1">−</button><span>${q}</span><button data-q="${k}" data-d="1">+</button></div></div></div>`; }).join('')}
      <div class="cartbar"><span>${Object.values(CART).reduce((a, b) => a + b, 0)} items · <b>${fmt(cartTotal())}</b></span><button class="btn pri" data-checkout="1" ${Object.keys(CART).length ? '' : 'disabled'}>Order 🚚</button></div>`;
  } else if (PH.app === 'stats') {
    sc.innerHTML = head('Bank') + `<div class="jobc"><b style="font:700 30px 'Chakra Petch'">${fmt(S.cash)}</b><p>Balance · ${invCount()} parts in stock</p></div>
      ${S.debt ? `<div class="jobc" style="border-color:rgba(255,84,112,.5)"><b>Loan owed: ${fmt(S.debt)}</b><p>25% of every payout goes to the bank until it’s paid.</p><div class="row2"><button class="btn pri" data-repay="1">Repay ${fmt(Math.min(S.debt, Math.max(0, S.cash)))}</button></div></div>` : ''}
      <div class="wsec" style="margin-top:6px">Loans</div>
      ${LOANS.map((L, i) => `<div class="jobc"><b>${fmt(L.amt)} loan</b><p>Repay ${fmt(Math.round(L.amt * (1 + L.rate)))} (${L.rate * 100}% interest)${L.need ? ` · needs ${L.need} deliveries` : ''}</p><div class="row2"><button class="btn ${S.debt || S.done < L.need ? '' : 'pri'}" data-loan="${i}" ${S.debt || S.done < L.need ? 'disabled' : ''}>Borrow</button></div></div>`).join('')}
      <div class="jobc"><b>${S.done}</b> PCs delivered<br><b>${num(S.karma)}</b> karma</div>`;
  }
}
$('#phScreen').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.app) {
    if (b.dataset.app === 'wardrobe') { openWardrobe(); return; }
    if (b.dataset.app === 'close') { phone(false); return; }
    if (b.dataset.app === 'sound') { $('#bMute').click(); renderPhone(); return; }
    if (b.dataset.app === 'gfx') { S.ultra = !S.ultra; applyGfx(); toast(S.ultra ? 'Ultra graphics: sharper, stronger glow, softer shadows.' : 'Balanced graphics: smoother on phones.', 'ok'); renderPhone(); return; }
    PH.app = b.dataset.app; sfx.click(); renderPhone(); return;
  }
  if (b.dataset.buy) { buyUpgrade(b.dataset.buy); renderPhone(); return; }
  if (b.dataset.scat) { PH.cat = b.dataset.scat; sfx.click(); renderPhone(); return; }
  if (b.dataset.q) { const k = b.dataset.q; CART[k] = Math.max(0, (CART[k] || 0) + +b.dataset.d); if (!CART[k]) delete CART[k]; sfx.click(); const st = $('#phScreen').scrollTop; renderPhone(); $('#phScreen').scrollTop = st; return; }
  if (b.dataset.checkout) { checkout(); renderPhone(); return; }
  if (b.dataset.loan) { takeLoan(+b.dataset.loan); renderPhone(); return; }
  if (b.dataset.repay) { repayLoan(); renderPhone(); return; }
  if (b.dataset.acc) { const n = npcs[+b.dataset.acc]; if (n) { acceptJob(n); renderPhone(); } return; }
  if (b.dataset.gpsN) { const n = npcs[+b.dataset.gpsN]; if (n) setGps({ t: 'npc', n }, 'u/' + n.job.u); return; }
  if (b.dataset.gps) {
    const g = b.dataset.gps;
    if (g === 'clear') { S.gps = null; renderPhone(); return; }
    if (g === 'cur' && S.job) return setGps({ t: 'npc', n: S.job.npc }, 'u/' + S.job.u);
    setGps({ t: g }, g === 'bench' ? 'workbench' : 'wardrobe');
  }
});
function applyGfx() {
  const pr = S.ultra ? Math.min(devicePixelRatio, 2) : PR;
  renderer.setPixelRatio(pr); composer.setPixelRatio(pr);
  moon.shadow.mapSize.set(S.ultra ? 4096 : 2048, S.ultra ? 4096 : 2048); if (moon.shadow.map) { moon.shadow.map.dispose(); moon.shadow.map = null; }
  renderer.toneMappingExposure = S.ultra ? 1.12 : 1.05;
  resize(); setMode(S.mode);
  if (S.ultra) bloom.strength *= 1.25;
}
$('#phHome').onclick = () => { if (PH.app === 'home') phone(false); else { PH.app = 'home'; renderPhone(); } };
$('#bPhone').onclick = () => { ac(); phone(!PH.on); };

/* =================== STORE + TRUCK + LOANS =================== */
const WHOLESALE = .85, CART = {};
const partOf = key => { const [c, id] = key.split(':'); return { cat: c, p: PARTS[c].find(x => x.id === id) }; };
const cartTotal = () => Object.entries(CART).reduce((a, [k, q]) => a + Math.round(partOf(k).p.price * WHOLESALE) * q, 0);
const invCount = () => Object.values(S.inv).reduce((a, b) => a + b, 0);
function checkout() {
  const tot = cartTotal(), items = Object.entries(CART);
  if (!items.length) return;
  if (S.cash < tot) { sfx.err(); toast(`Not enough cash. Need ${fmt(tot - S.cash)} more. Try a bank loan.`, 'bad'); return; }
  S.cash -= tot; S.orders.push(...items.map(([k, q]) => ({ k, q }))); for (const k in CART) delete CART[k];
  save(); refresh(); sfx.cash(); dispatchTruck();
  toast('Order placed! The delivery truck is on its way.', 'ok');
}
function dispatchTruck() { if (truck.state === 'idle' && S.orders.length) { truck.state = 'in'; truck.g.visible = true; truck.g.position.x = -80; notify('🚚', 'Delivery on the way', `${S.orders.reduce((a, o) => a + o.q, 0)} part(s) heading to your shop`); } }
function stepTruck(dt) {
  const T2 = truck;
  if (T2.state === 'in') { const d = 1.5 - T2.g.position.x; T2.g.position.x += Math.min(d, Math.max(2, Math.min(14, d * 1.2)) * dt); if (d < .05) { T2.state = 'drop'; T2.t = 0; sfx.honk(); } }
  else if (T2.state === 'drop') {
    T2.t += dt;
    if (T2.t > .6 && T2.boxes.length < Math.min(6, S.orders.reduce((a, o) => a + o.q, 0)) && T2.t > .6 + T2.boxes.length * .35) {
      const b = box(.6, .45, .55, label('PARTS', 'FRAGILE', '#b98a5a', '#1a0a03', '#ff6a2b', 256, 128), -.5 + T2.boxes.length * .7 - 2, .38, 3.0 + (T2.boxes.length % 2) * .4, W); T2.boxes.push(b); sfx.place();
    }
    if (T2.t > 4.2) {
      let n = 0; for (const o of S.orders) { S.inv[o.k] = (S.inv[o.k] || 0) + o.q; n += o.q; } S.orders = []; save(); refresh();
      T2.boxes.forEach(b => W.remove(b)); T2.boxes = [];
      notify('📦', 'Delivery arrived', `${n} part(s) are in your stockroom`); sfx.ok();
      T2.state = 'out';
    }
  } else if (T2.state === 'out') { T2.g.position.x += dt * 12; if (T2.g.position.x > 80) { T2.state = 'idle'; T2.g.visible = false; dispatchTruck(); } }
}
const LOANS = [{ amt: 500, rate: .15, need: 0 }, { amt: 1500, rate: .2, need: 2 }, { amt: 4000, rate: .25, need: 5 }];
function takeLoan(i) {
  const L = LOANS[i]; if (S.debt > 0) { sfx.err(); toast('Pay off your current loan first.', 'bad'); return; }
  if (S.done < L.need) { sfx.err(); toast(`The bank wants ${L.need} delivered PCs first.`, 'bad'); return; }
  S.cash += L.amt; S.debt = Math.round(L.amt * (1 + L.rate)); save(); refresh(); sfx.cash(); toast(`Loan approved: +${fmt(L.amt)}. You owe ${fmt(S.debt)}.`, 'ok');
}
function repayLoan() {
  if (!S.debt) return; const pay = Math.min(S.debt, S.cash);
  if (pay <= 0) { sfx.err(); toast('No cash to repay with.', 'bad'); return; }
  S.cash -= pay; S.debt -= pay; save(); refresh(); sfx.cash(); toast(S.debt ? `Paid ${fmt(pay)}. Still owe ${fmt(S.debt)}.` : 'Loan fully repaid. The bank loves you.', 'ok');
}

/* =================== BENCH UI =================== */
const STEPS = [
  ['mobo', 'Mount the motherboard', () => !!I.mobo], ['cpu', 'Seat the CPU', () => !!I.cpu], ['paste', 'Thermal paste', () => S.paste],
  ['cooler', 'Fit the CPU cooler', () => !!I.cooler], ['ram', 'Click in the RAM', () => !!I.ram], ['ssd', 'Install the M.2 SSD', () => !!I.ssd],
  ['gpu', 'Slot the graphics card', () => !!I.gpu], ['psu', 'Drop in the PSU', () => !!I.psu],
  ['screws', 'Tighten every screw', () => ['mobo', 'ssd', 'gpu', 'psu'].every(k => I[k]) && looseCount() === 0, () => { const r = reqScrews(); return r.length ? `${r.length - looseCount()}/${r.length}` : ''; }],
  ['cables', 'Plug in every cable', () => ['mobo', 'gpu', 'psu'].every(k => I[k]) && unplugged().length === 0, () => { const r = reqCables(); return `${r.length - unplugged().length}/${r.length}`; }],
  ['fans', 'Case fans (optional)', () => !!I.fans],
];
function refresh() {
  $('#hDay').textContent = S.done; $('#hCash').textContent = fmt(S.cash); $('#hKarma').textContent = num(S.karma);
  for (const h of HOT) { const a = hotActive(h); h.sp.visible = a && S.mode === 'build'; h.hit.visible = a; if (h.screw) h.screw.visible = !!I[h.part]; }
  ring.visible = !!(S.job && S.job.state === 'build');
  const J = S.job; if (!J || S.mode !== 'build') return;
  const c = cost();
  $('#ticket').innerHTML = `<div class="who"><div class="av" style="background:${J.c}">${esc(J.u[0].toUpperCase())}</div><div><b>u/${esc(J.u)}</b><small>Pays ${fmt(Math.round(J.budget * .12 + 60))} + speed bonus</small></div></div>
    <p class="req-text">“${esc(J.t)}”</p>${J.daily ? twistHtml() : ''}
    <div class="reqs">${reqs().map(r => `<div class="rq ${r.s}"><i>${r.s === 'ok' ? '✓' : r.s === 'bad' ? '!' : ''}</i>${esc(r.l)}<em>${esc(r.v)}</em></div>`).join('')}</div>
    <div class="meter" title="Parts cost against budget"><b class="${c > J.budget ? 'over' : ''}" style="width:${Math.min(100, c / J.budget * 100)}%"></b></div>`;
  $('#tabs').innerHTML = CATS.map(k => `<button class="tab ${S.tab === k.k ? 'on' : ''}" data-tab="${k.k}">${I[k.k] ? '<span class="dot"></span>' : ''}${k.n}</button>`).join('');
  const locked = needMissing(S.tab);
  const SORTS = { price: (a, b) => a.price - b.price, priceD: (a, b) => b.price - a.price, best: (a, b) => (b.g || b.c || b.cap || b.gb || b.watt || b.cool || b.mul || 0) - (a.g || a.c || a.cap || a.gb || a.watt || a.cool || a.mul || 0) };
  S.sort = S.sort || 'price';
  const list = PARTS[S.tab].slice().sort(SORTS[S.sort]);
  $('#shop').innerHTML = `<div class="sortbar"><span>${list.length} items · sort</span>${[['price', '$ ↑'], ['priceD', '$ ↓'], ['best', 'Best']].map(([k, t]) => `<button class="${S.sort === k ? 'on' : ''}" data-sort="${k}">${t}</button>`).join('')}</div>` + (locked ? `<p class="note" style="color:var(--warn)">Needs a ${CATN[locked].n.toLowerCase()} installed first.</p>` : '') + list.map(p => {
    const on = I[S.tab] && I[S.tab].id === p.id, sel = S.sel && S.sel.item.id === p.id;
    return `<button class="card ${on ? 'inst' : ''} ${sel ? 'sel' : ''} ${locked ? 'lock' : ''}" data-id="${p.id}"><span class="thumb">${artFor(S.tab, p)}</span><span class="cn">${esc(p.name)}</span><span class="pr">${fmt(p.price)}</span><span class="sp">${S.inv[S.tab + ':' + p.id] ? `<span class="tag stock">📦 In stock ×${S.inv[S.tab + ':' + p.id]}</span>` : ''}${SPEC[S.tab](p)}</span></button>`;
  }).join('') + '<p class="note">Real product names, prices approximate.</p>';
  const nextIdx = STEPS.findIndex(s => !s[2]());
  $('#steps').innerHTML = STEPS.map((s, i) => `<li class="${s[2]() ? 'done' : ''} ${i === nextIdx ? 'next' : ''}"><button data-step="${s[0]}"><i>${s[2]() ? '✓' : i + 1}</i>${s[1]}${s[3] ? `<span>${s[3]()}</span>` : ''}</button></li>`).join('');
  const dw = draw(), pw = I.psu ? I.psu.watt : 0;
  $('#sW').textContent = `${dw} W${pw ? ' / ' + pw + ' W' : ''}`;
  const wb = $('#sWb'); wb.style.width = (pw ? Math.min(100, dw / pw * 100) : Math.min(100, dw / 10)) + '%'; wb.className = pw && dw > pw ? 'bad' : pw && dw > pw * .85 ? 'warn' : '';
  const b = bench(), mx = 110000;
  $('#sB').textContent = b ? num(b) : '–';
  const bb = $('#sBb'); bb.style.width = (b / mx * 100) + '%'; bb.className = b && b < J.min ? 'warn' : '';
  $('#sBm').style.left = (J.min / mx * 100) + '%';
  const warns = [];
  if (I.cpu && I.mobo && I.cpu.socket !== I.mobo.socket) warns.push('That CPU didn’t click in quite right…');
  if (I.ram && I.mobo && (I.ram.ddr || 5) !== (I.mobo.ddr || 5)) warns.push('Those RAM sticks needed a LOT of force…');
  if (throttles()) warns.push(`Cooler handles ${Math.round(coolCap())} W, CPU makes ${Math.round(cpuHeat())} W. It will throttle.`);
  if (pw && dw > pw) warns.push('PSU is too weak for this load.');
  $('#warn').textContent = warns.join(' ');
  $('#bPaste').disabled = !I.cpu || !!I.cooler || S.paste;
  $('#bPower').disabled = S.busy;
  for (const k in GHOST) GHOST[k].visible = !!(S.sel && S.sel.cat === k);
  const h = $('#hint');
  if (S.busy) h.style.display = 'none';
  else {
    h.style.display = '';
    if (S.sel) { h.className = 'hint panel'; h.innerHTML = `<p>Click the glowing slot to install <b>${esc(S.sel.item.name)}</b></p><button class="btn pri" id="hPlace">Place it</button><button class="btn" id="hCancel">Cancel</button>`; }
    else {
      h.className = 'hint panel solo'; const n = STEPS[nextIdx];
      const msg = !n ? 'Everything’s in. Hit <b>POWER ON</b>.' : n[0] === 'paste' ? 'Next: click the CPU or <b>Apply thermal paste</b>.' : n[0] === 'screws' ? 'Next: click each glowing <b>orange screw</b> to tighten it.' : n[0] === 'cables' ? 'Next: click each glowing <b>blue socket</b> to plug its cable.' : n[0] === 'fans' ? 'Ready to <b>POWER ON</b>. Fans are optional.' : `Next: ${n[1].toLowerCase()}. Pick one in the <b>${CATN[n[0]].n}</b> tab.`;
      h.innerHTML = `<p>${msg}</p>`;
    }
  }
}
$('#tabs').addEventListener('click', e => { const t = e.target.closest('[data-tab]'); if (!t) return; S.tab = t.dataset.tab; sfx.click(); refresh(); });
$('#shop').addEventListener('click', e => { const so = e.target.closest('[data-sort]'); if (so) { S.sort = so.dataset.sort; sfx.click(); refresh(); return; } const t = e.target.closest('[data-id]'); if (!t) return; selectPart(S.tab, PARTS[S.tab].find(x => x.id === t.dataset.id)); });
$('#steps').addEventListener('click', e => { const t = e.target.closest('[data-step]'); if (!t) return; const k = t.dataset.step; if (k === 'paste') applyPaste(); else if (k === 'screws') focusNext('screw'); else if (k === 'cables') focusNext('cable'); else { S.tab = k; sfx.click(); refresh(); } });
$('#hint').addEventListener('click', e => { if (e.target.id === 'hPlace' && S.sel) install(S.sel.cat, S.sel.item); if (e.target.id === 'hCancel') clearSel(); });
$('#bPaste').onclick = applyPaste; $('#bPower').onclick = powerOn; $('#bBox').onclick = boxItUp;
$('#bWalk').onclick = () => { if (S.busy) return; sfx.click(); S.sel = null; fadeTo(() => { setMode('walk'); placePlayerAtBench(); }); };
$('#bMute').onclick = () => { S.mute = !S.mute; ac(); if (master) master.gain.value = S.mute ? 0 : 1; $('#mWave').style.display = S.mute ? 'none' : ''; };
$('#bFail').onclick = () => { $('#mFail').classList.remove('on'); S.busy = false; refresh(); };
$('#bNext').onclick = () => { sfx.click(); $('#mRes').classList.remove('on'); };
$('#bCopy').onclick = async () => { const L = S.last; if (!L) return; const t = S.lastDaily && D.result ? shareDaily(D.result) : `I built a ${num(L.final)} RigMark PC for u/${L.user} in ${mmss(L.secs)} on Rig Rush ${'★'.repeat(L.stars)}${'☆'.repeat(5 - L.stars)}`; try { await navigator.clipboard.writeText(t); toast('Copied. Go flex in the comments.', 'ok'); } catch (e) { toast(t); } };
$('#bStart').onclick = () => { ac(); startAmbience(); $('#mStart').classList.remove('on'); sfx.chime(); setMode('walk'); toast('Customers are waiting. Check your minimap.'); };
$('#bReset').onclick = () => { S.done = 0; S.cash = 0; S.karma = 0; S.upg = {}; S.inv = {}; S.orders = []; S.debt = 0; save(); applyUpgrades(); $('#bStart').click(); };
if (S.done > 0) { $('#bStart').textContent = 'Continue career'; $('#bReset').hidden = false; $('#stBest').textContent = `So far: ${S.done} PCs delivered, ${fmt(S.cash)} earned, ${num(S.karma)} karma.`; }

// bench picking
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null;
function setPtr(e) { const r = canvas.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, camera); }
canvas.addEventListener('pointerdown', e => { if (S.mode === 'build') down = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', e => {
  if (S.mode !== 'build' || !down) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null; if (moved > 7 || S.busy) return;
  setPtr(e);
  const hotHits = ray.intersectObjects(HOT.filter(hotActive).map(h => h.hit), false);
  if (hotHits.length) { const h = hotHits[0].object.userData.hot; if (h.k === 'screw') tighten(h); else plug(h); return; }
  if (S.sel && ray.intersectObject(GHOST[S.sel.cat], false).length) { install(S.sel.cat, S.sel.item); return; }
  const hits = ray.intersectObjects(Object.values(S.groups), true);
  if (hits.length) {
    let o = hits[0].object; while (o && !(o.userData && o.userData.cat)) o = o.parent; if (!o) return;
    const cat = o.userData.cat;
    if (cat === 'cpu' && !I.cooler && !S.paste) { applyPaste(); return; }
    S.tab = cat; toast(`${I[cat].name} · tap its card to remove`); sfx.click(); refresh();
  }
});
canvas.addEventListener('pointermove', e => {
  if (S.mode !== 'build' || e.buttons) { if (S.mode === 'build') canvas.style.cursor = ''; return; }
  setPtr(e);
  const over = ray.intersectObjects(HOT.filter(hotActive).map(h => h.hit), false).length || (S.sel && ray.intersectObject(GHOST[S.sel.cat], false).length);
  canvas.style.cursor = over ? 'pointer' : '';
});

/* minimap */
const mapC = $('#map'), mg = mapC.getContext('2d');
const MX = x => (x + 48) / 96 * mapC.width, MZ = z => (z + 17) / 52 * mapC.height;
function drawMap() {
  const w = mapC.width, h = mapC.height; mg.clearRect(0, 0, w, h);
  mg.fillStyle = '#10121c'; mg.fillRect(0, 0, w, h);
  mg.fillStyle = '#23252f'; mg.fillRect(0, MZ(4), w, MZ(14) - MZ(4));
  mg.fillStyle = '#3a3c48'; mg.fillRect(0, MZ(0), w, MZ(4) - MZ(0)); mg.fillRect(0, MZ(14), w, MZ(18) - MZ(14));
  mg.fillStyle = '#1b1d28'; mg.fillRect(0, 0, w, MZ(0)); mg.fillRect(0, MZ(18), w, h - MZ(18));
  mg.fillStyle = '#5a2a14'; mg.fillRect(MX(-7), MZ(-12), MX(7) - MX(-7), MZ(0) - MZ(-12));
  mg.strokeStyle = '#ff6a2b'; mg.lineWidth = 3; mg.strokeRect(MX(-7), MZ(-12), MX(7) - MX(-7), MZ(0) - MZ(-12));
  const dot = (x, z, c, r = 6) => { mg.fillStyle = c; mg.beginPath(); mg.arc(MX(x), MZ(z), r, 0, 7); mg.fill(); };
  for (const n of npcs) { const p = n.p.g.position; if (n.kind === 'walker') dot(p.x, p.z, '#6c7089', 3.5); else if (S.job && S.job.npc === n) dot(p.x, p.z, S.job.state === 'deliver' ? '#5ef0b5' : '#8d93ad', 8); else if (n.state !== 'leave') dot(p.x, p.z, n.job.daily ? '#ffd36b' : '#ff6a2b', n.job.daily ? 10 : 8); }
  if (S.job && S.job.state === 'build') dot(0, -9.6, '#ffd36b', 7 + Math.sin(performance.now() / 200) * 2);
  const gp = gpsTarget();
  if (gp) { mg.strokeStyle = '#ffd36b'; mg.lineWidth = 3; mg.setLineDash([8, 6]); mg.beginPath(); mg.moveTo(MX(P.pos.x), MZ(P.pos.z)); mg.lineTo(MX(gp.x), MZ(gp.z)); mg.stroke(); mg.setLineDash([]); dot(gp.x, gp.z, '#ffd36b', 5); }
  mg.save(); mg.translate(MX(P.pos.x), MZ(P.pos.z)); mg.rotate(-P.face + Math.PI); mg.fillStyle = '#fff'; mg.beginPath(); mg.moveTo(0, -11); mg.lineTo(8, 8); mg.lineTo(0, 4); mg.lineTo(-8, 8); mg.fill(); mg.restore();
}

/* resize */
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h);
  camera.aspect = w / h; const narrow = w <= 860;
  camera.setViewOffset(w, h, narrow ? 0 : -(360 - 286) / 2, narrow ? h * .2 : 0, w, h);
  camera.fov = narrow ? (w < h ? 52 : 44) : 38; camera.updateProjectionMatrix();
  wcam.aspect = w / h; wcam.fov = w < h ? 70 : 60; wcam.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

/* =================== LOOP =================== */
let last = performance.now(), T = 0, lastSec = -1;
const hsl = new THREE.Color(), tmp = new THREE.Vector3(), camRay = new THREE.Raycaster();
function collide(p, R = .35) {
  for (let it = 0; it < 2; it++) for (const r of colliders) {
    if (p.x > r[0] - R && p.x < r[2] + R && p.z > r[1] - R && p.z < r[3] + R) {
      const dl = p.x - (r[0] - R), dr = (r[2] + R) - p.x, dt = p.z - (r[1] - R), db = (r[3] + R) - p.z, m = Math.min(dl, dr, dt, db);
      if (m === dl) p.x = r[0] - R; else if (m === dr) p.x = r[2] + R; else if (m === dt) p.z = r[1] - R; else p.z = r[3] + R;
    }
  }
  p.x = clamp(p.x, -47, 47); p.z = clamp(p.z, -11.6, 17.6);
}
const groundY = (x, z) => (z > 4.1 && z < 13.9 && !inShop(x, z)) ? 0 : .15;
function stepWorld(dt) {
  const talking = $('#talk').classList.contains('on') || $('#mRes').classList.contains('on') || !!S.wardrobe;
  if (S.wardrobe) P.face += dt * .7;
  if (P.ko) koStep(dt); else {
  let fx = 0, sx = 0;
  if (keys.KeyW || keys.ArrowUp) fx += 1; if (keys.KeyS || keys.ArrowDown) fx -= 1;
  if (keys.KeyA || keys.ArrowLeft) sx -= 1; if (keys.KeyD || keys.ArrowRight) sx += 1;
  if (joy.id != null) { fx = -joy.y; sx = joy.x; }
  if (talking) fx = sx = 0;
  const run = keys.ShiftLeft || keys.ShiftRight || (joy.id != null && Math.hypot(joy.x, joy.y) > .92);
  const fwd = new THREE.Vector3(Math.sin(P.yaw), 0, Math.cos(P.yaw)), right = new THREE.Vector3(-Math.cos(P.yaw), 0, Math.sin(P.yaw));
  const dir = fwd.multiplyScalar(fx).add(right.multiplyScalar(sx)); const mag = Math.min(1, dir.length());
  const target = mag > .05 ? dir.normalize().multiplyScalar((run ? 6.2 : 3.1) * mag) : new THREE.Vector3();
  P.vel.lerp(target, Math.min(1, dt * 10));
  P.pos.addScaledVector(P.vel, dt); collide(P.pos);
  P.pos.y += (groundY(P.pos.x, P.pos.z) - P.pos.y) * Math.min(1, dt * 14);
  P.speed = P.vel.length();
  if (P.speed > .2) { const want = Math.atan2(P.vel.x, P.vel.z); let d = want - P.face; d = Math.atan2(Math.sin(d), Math.cos(d)); P.face += d * Math.min(1, dt * 12); }
  player.g.position.copy(P.pos); player.g.rotation.y = P.face; animPerson(player, P.speed, dt);
  if (playerBox.visible) { player.armL.rotation.x = player.armR.rotation.x = -1.2; player.elbowL.rotation.x = player.elbowR.rotation.x = -.3; }
  }
  const inside = inShop(P.pos.x, P.pos.z);
  if (!P.ko && P.speed > .5) { const ph = Math.floor(player.phase / Math.PI); if (ph !== P.stepPhase) { P.stepPhase = ph; sfx.step(inside); } }
  if (inside !== P.wasIn && Math.abs(P.pos.x) < 1.6) sfx.chime(); P.wasIn = inside;
  // camera
  const head = P.pos.clone().add(new THREE.Vector3(0, 1.55, 0));
  const want = new THREE.Vector3(-Math.sin(P.yaw) * Math.cos(P.pitch), Math.sin(P.pitch), -Math.cos(P.yaw) * Math.cos(P.pitch));
  let dist = inside ? Math.min(camDist, 3.6) : camDist;
  camRay.set(head, want); camRay.far = dist;
  const hit = camRay.intersectObjects(occluders, false)[0]; if (hit) dist = Math.max(.6, hit.distance - .25);
  const cpos = head.clone().addScaledVector(want, dist); cpos.y = Math.max(.4, cpos.y);
  if (S.wardrobe) { const d = S.wardrobe.dir; cpos.set(P.pos.x + d.x * 2.5, P.pos.y + 1.35, P.pos.z + d.z * 2.5); wcam.position.lerp(cpos, Math.min(1, dt * 6)); wcam.lookAt(P.pos.x, P.pos.y + 1.0, P.pos.z); }
  else { wcam.position.lerp(cpos, Math.min(1, dt * 12)); wcam.lookAt(head.x, head.y - .1, head.z); }
  updateGps();
  if (S.shake > 0) { S.shake -= dt; wcam.position.x += (Math.random() - .5) * S.shake * .7; wcam.position.y += (Math.random() - .5) * S.shake * .7; }
  // NPCs
  for (let i = npcs.length - 1; i >= 0; i--) {
    const n = npcs[i], g = n.p.g; let spd = 0;
    if (n.talk > 0) { n.talk -= dt; }
    else if (n.kind === 'walker') {
      if (n.pause > 0) n.pause -= dt;
      else { g.position.x += n.dir * n.speed * dt; spd = n.speed; g.rotation.y = n.dir > 0 ? Math.PI / 2 : -Math.PI / 2; if (Math.abs(g.position.x) > 46) n.dir *= -1; if (Math.random() < dt * .04) n.pause = 2 + Math.random() * 3; }
      if (P.pos.distanceTo(g.position) < 1.1 && spd) { n.dir *= -1; }
    } else if (n.state === 'leave') {
      const d = n.leaveX - g.position.x; spd = 1.4; g.position.x += Math.sign(d) * spd * dt; g.rotation.y = Math.sign(d) * Math.PI / 2;
      if (Math.abs(d) < .5) { W.remove(g); if (n.bub) n.bub.remove(); npcs.splice(i, 1); continue; }
    } else { const d = P.pos.distanceTo(g.position); if (d < 6) { const want2 = Math.atan2(P.pos.x - g.position.x, P.pos.z - g.position.z); let dd = want2 - g.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); g.rotation.y += dd * Math.min(1, dt * 3); } }
    g.position.y = groundY(g.position.x, g.position.z);
    animPerson(n.p, spd, dt);
    if (n.mark) n.mark.position.y = 2.25 + Math.sin(T * 3 + i) * .08;
    if (n.bub && n.bub.style.display === 'block') {
      if (performance.now() > n.bubT) n.bub.style.display = 'none';
      else { tmp.copy(g.position).add(new THREE.Vector3(0, 2.05, 0)).project(wcam); if (tmp.z > 1) n.bub.style.display = 'none'; else { n.bub.style.left = ((tmp.x + 1) / 2 * innerWidth) + 'px'; n.bub.style.top = ((1 - tmp.y) / 2 * innerHeight) + 'px'; } }
    }
  }
  // ambient chatter
  if (Math.random() < dt * .25) { const n = pick(npcs.filter(x => x.kind === 'walker' && x.p.g.position.distanceTo(P.pos) < 9)); if (n && !(n.bub && n.bub.style.display === 'block')) bubble(n, pick(['What a night.', 'Is it ever not raining here?', 'That shop builds PCs, right?', 'Noodles or tacos…', 'My frames are dropping. Again.', 'Hey!']), 2600); }
  // cars
  for (const c of cars) {
    const ahead = (P.pos.x - c.g.position.x) * c.dir, inLane = Math.abs(P.pos.z - c.z) < 1.4 && ahead > 0 && ahead < 14;
    c.v += (c.vmax - c.v) * Math.min(1, dt * .8);
    if (inLane && c.honk <= 0 && !P.ko) { sfx.honk(); c.honk = 3; } c.honk -= dt;
    c.g.position.x += c.dir * c.v * dt;
    if (!P.ko && Math.abs(P.pos.x - c.g.position.x) < 2.3 && Math.abs(P.pos.z - c.z) < 1.05 && P.pos.y < 1 && c.v > 3) hitPlayer(c);
    if (c.g.position.x > 60) c.g.position.x = -60; if (c.g.position.x < -60) c.g.position.x = 60;
    if (amb && !c.snd) c.snd = carVoice();
    if (c.snd) { const d = c.g.position.distanceTo(P.pos); c.snd.gain.value = (.12 / (1 + d * d * .02)) * (c.v / 12) * (inside ? .3 : 1); }
  }
  // rain
  const fall = 20 * dt;
  for (let i = 0; i < RN; i++) { const o = i * 6; rainPos[o + 1] -= fall; rainPos[o + 4] -= fall; if (rainPos[o + 4] < 0 || Math.abs(rainPos[o] - P.pos.x) > 26 || Math.abs(rainPos[o + 2] - P.pos.z) > 26) dropAt(i, P.pos.x, P.pos.z, true); }
  rainGeo.attributes.position.needsUpdate = true;
  // audio mix
  if (amb) { const a = AC.currentTime; amb.rain.gain.setTargetAtTime(inside ? .012 : .045, a, .3); amb.city.gain.setTargetAtTime(inside ? .03 : .07, a, .3); const md = Math.max(0, Math.hypot(P.pos.x, P.pos.z + 6) - 6); musicGain.gain.setTargetAtTime(inside ? .55 : Math.max(0, .3 - md * .03), a, .4); amb.mf.frequency.setTargetAtTime(inside ? 2400 : 700, a, .3); }
  // prompt
  near = talking ? null : findNear();
  const pr = $('#prompt'); if (near) { $('#promptT').textContent = promptText(near); pr.classList.add('on'); } else pr.classList.remove('on');
  ring.material.color.setScalar(1.5 + Math.sin(T * 4) * .8);
  animBase(dt); lightning(dt);
  drawMap();
}
const LT = { next: 12 + Math.random() * 20, flash: 0 };
function lightning(dt) {
  LT.next -= dt;
  if (LT.next <= 0) { LT.next = 18 + Math.random() * 35; LT.flash = 1; LT.double = Math.random() < .6; setTimeout(() => { const a = ac(); if (a && !S.mute) { burst(90, 2.6, .9, 'lowpass'); burst(220, 1.2, .35, 'lowpass', a.currentTime + .15); } }, 400 + Math.random() * 900); }
  if (LT.flash > 0) {
    LT.flash -= dt * 3.2; const k = Math.max(0, LT.flash) * (LT.double && LT.flash < .55 && LT.flash > .35 ? .2 : 1);
    wHemi.intensity = .45 + k * 3.5; sky.material.color.setScalar(1 + k * 2.2);
  } else if (wHemi.intensity !== .45) { wHemi.intensity = .45; sky.material.color.setScalar(1); }
}
function notify(icon, title, body) {
  const n = document.createElement('div'); n.className = 'notif';
  n.innerHTML = `<i>${icon}</i><div><b>${esc(title)}</b><span>${esc(body)}</span></div>`;
  $('#notifs').append(n); tone(1760, .07, 'sine', .04); setTimeout(() => tone(2350, .09, 'sine', .035), 90);
  setTimeout(() => n.classList.add('out'), 3600); setTimeout(() => n.remove(), 4200);
  const b = $('#bPhone'); b.classList.add('ping'); setTimeout(() => b.classList.remove('ping'), 3000);
}
function hitPlayer(c) {
  const side = Math.sign(P.pos.z - c.z) || 1;
  P.ko = { t: 0, air: true, v: new THREE.Vector3(c.dir * c.v * .75, 6.5 + c.v * .25, side * 3), spin: (Math.random() < .5 ? -1 : 1) * (7 + Math.random() * 4), lie: 0, b: 0, lieTo: -Math.PI / 2 };
  P.vel.set(0, 0, 0); S.shake = .7; sfx.thud(); sfx.oof(); closeTalk();
  const w = npcs.filter(n => n.p.g.position.distanceTo(P.pos) < 20);
  if (w.length) { const n = pick(w); setTimeout(() => bubble(n, pick(['WHOA! You okay?!', 'Use the crosswalk!', 'Bro got launched.', 'Somebody call a medic!', 'That car didn’t even stop!'])), 700); }
  toast(S.carry ? 'Ouch. The PC box survived. Barely.' : 'Ouch! Watch the road.', 'bad');
}
function koStep(dt) {
  const k = P.ko, tb = player.tumble; k.t += dt;
  if (k.air) {
    k.v.y -= 22 * dt; P.pos.addScaledVector(k.v, dt); tb.rotation.x += k.spin * dt;
    player.armL.rotation.z = -2.3 + Math.sin(T * 22) * .4; player.armR.rotation.z = 2.3 + Math.sin(T * 25) * .4;
    player.legL.rotation.x = Math.sin(T * 18) * .8; player.legR.rotation.x = -Math.sin(T * 18) * .8;
    const gy = groundY(P.pos.x, P.pos.z);
    if (P.pos.y <= gy && k.v.y < 0) {
      P.pos.y = gy; sfx.thud(); S.shake = .35;
      if (k.b < 1 && k.v.y < -5) { k.v.y *= -.32; k.v.x *= .45; k.v.z *= .45; k.spin *= .4; k.b++; }
      else { k.air = false; let r = tb.rotation.x % (Math.PI * 2); if (r > Math.PI) r -= Math.PI * 2; if (r < -Math.PI) r += Math.PI * 2; tb.rotation.x = r; k.lieTo = r > 0 ? Math.PI / 2 : -Math.PI / 2; player.legL.rotation.x = .15; player.legR.rotation.x = -.1; }
    }
  } else {
    k.lie += dt; P.pos.y = groundY(P.pos.x, P.pos.z);
    const e = Math.min(1, dt * 10);
    if (k.lie < 1.6) { tb.rotation.x += (k.lieTo - tb.rotation.x) * e; tb.position.y += (.2 - tb.position.y) * e; player.armL.rotation.z = -1.3; player.armR.rotation.z = 1.3; }
    else { const e2 = Math.min(1, dt * 6); tb.rotation.x += (0 - tb.rotation.x) * e2; tb.position.y += (.9 - tb.position.y) * e2; if (k.lie > 2.4) { tb.rotation.x = 0; tb.position.y = .9; P.ko = null; } }
  }
  collide(P.pos);
  player.g.position.copy(P.pos);
}
function stepBench(dt, rdt = dt) {
  if (S.focus) { controls.target.lerp(S.focus.tgt, .09); camera.position.lerp(S.focus.pos, .09); if (controls.target.distanceTo(S.focus.tgt) < .01 && camera.position.distanceTo(S.focus.pos) < .02) S.focus = null; }
  controls.target.x = clamp(controls.target.x, -4, 4); controls.target.y = clamp(controls.target.y, .3, 5.5); controls.target.z = clamp(controls.target.z, -2, 3);
  controls.update();
  ghostMat.opacity = .14 + Math.sin(T * 5) * .1 + .08;
  const pulse = 1 + Math.sin(T * 6) * .18; for (const h of HOT) if (h.sp.visible) h.sp.scale.setScalar((h.k === 'screw' ? .42 : .55) * pulse);
  const anyRgb = Object.values(S.groups).some(g => g.userData.rgb.length);
  for (const [cat, g] of Object.entries(S.groups)) {
    const spins = S.powered && (cat !== 'fans' || S.plugs.cfan);
    if (spins) for (const s of g.userData.spin) s.rotation.z += dt * 22;
    g.userData.rgb.forEach((m, i) => { if (S.powered) { hsl.setHSL((T * .12 + i * .07) % 1, 1, .55); m.emissive.copy(hsl); m.emissiveIntensity = 2.2; } else m.emissiveIntensity = 0; });
  }
  if (S.powered) { if (anyRgb) { hsl.setHSL((T * .12) % 1, .9, .55); inner.color.copy(hsl); inner.intensity = 3.2; } else { inner.color.set('#cfe8ff'); inner.intensity = 1.4; } }
  if (S.job && !S.busy) { S.elapsed += Math.min(1, rdt); const s = Math.floor(S.elapsed); if (s !== lastSec) { lastSec = s; $('#hTime').textContent = mmss(s); } }
}
// adaptive quality: if the device can't keep up, step quality down (only when the tab is visible)
const AQ = { acc: 0, n: 0, level: 0 };
function adaptQuality(ms) {
  if (S.ultra || document.hidden || S.mode === 'menu') return;
  AQ.acc += ms; AQ.n++;
  if (AQ.n < 90) return;
  const avg = AQ.acc / AQ.n; AQ.acc = 0; AQ.n = 0;
  if (avg > 40 && AQ.level < 2) {
    AQ.level++;
    if (AQ.level === 1) { renderer.setPixelRatio(1); composer.setPixelRatio(1); resize(); }
    if (AQ.level === 2) { renderer.shadowMap.enabled = false; rain.visible = false; bloom.enabled = false; W.traverse(o => { if (o.material && o.material.needsUpdate !== undefined) o.material.needsUpdate = true; }); }
    toast('Lowered graphics to keep it smooth.');
  }
}
function loop(now) {
  requestAnimationFrame(loop);
  adaptQuality(now - last);
  const rdt = (now - last) / 1000, dt = Math.min(.05, rdt); last = now; T += dt;
  stepTruck(dt);
  for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]; tw.t += dt; const k = Math.min(1, tw.t / tw.dur); tw.fn(k); if (k >= 1) { tweens.splice(i, 1); tw.done && tw.done(); } }
  if (S.mode === 'build') stepBench(dt, rdt);
  else if (S.mode === 'walk') stepWorld(dt);
  else { // menu: slow orbit over the street
    const a = T * .05; wcam.position.set(Math.sin(a) * 22, 9, 8 + Math.cos(a) * 14); wcam.lookAt(0, 2, 0);
    for (const c of cars) { c.g.position.x += c.dir * c.v * dt; if (Math.abs(c.g.position.x) > 60) c.g.position.x = -Math.sign(c.g.position.x) * 60; }
    for (const n of npcs) { if (n.kind === 'walker') { n.p.g.position.x += n.dir * n.speed * dt; if (Math.abs(n.p.g.position.x) > 46) n.dir *= -1; n.p.g.rotation.y = n.dir > 0 ? Math.PI / 2 : -Math.PI / 2; animPerson(n.p, n.speed, dt); } }
    const fall = 20 * dt; for (let i = 0; i < RN; i++) { const o = i * 6; rainPos[o + 1] -= fall; rainPos[o + 4] -= fall; if (rainPos[o + 4] < 0) dropAt(i, 0, 5, true); } rainGeo.attributes.position.needsUpdate = true;
  }
  composer.render();
}
if (/[?&]debug/.test(location.search)) window.RR = { truck, CART, checkout, takeLoan, repayLoan, buyUpgrade, applyUpgrades, UPG, LT, notify, renderer, composer, W, scene, wcam, bloom, THREE, S, I, HOT, PARTS, npcs, P, tighten, plug, install, applyPaste, powerOn, boxItUp, acceptJob, interact, reqScrews, reqCables, setMode, openWardrobe, phone, D, DAILY, get near() { return near; } };
(document.fonts ? document.fonts.ready : Promise.resolve()).then(async () => {
  MT = { job: markTex('!', '#ff6a2b'), daily: markTex('★', '#ffd36b') };
  const init = await api('init');
  if (init) D.server = { username: init.username, top: init.top, rank: init.rank, players: init.players };
  const done = (init && init.result) || dstore.get('rr:daily:' + DAY);
  if (done) D.result = done;
  if (!D.result) spawnDaily();
  refillOffers();
  for (const n of npcs) if (n.kind === 'customer') addMarker(n, n.job.daily ? 'daily' : 'job');
  fillStartDaily(); updateObjective(); applyUpgrades(); S.booted = true; if (S.orders.length) setTimeout(dispatchTruck, 3000);
  $('#boot').classList.add('gone');
  requestAnimationFrame(loop);
});
updateObjective();
