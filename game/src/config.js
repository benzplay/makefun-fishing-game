// Emberwater Ledger — the lake's cast of characters, spots and gear.
// Every species has a depth band it patrols, a temperament in the fight,
// and a price per kilogram at the dockside ledger.

export const VIEW = { w: 1280, h: 720, waterY: 300, floorY: 668 };

export const SPECIES = [
  { id: 'minnow',  name: 'Copper Minnow',  kg: [0.08, 0.4],  priceKg: 14,  depth: [0.08, 0.35], speed: 46,  strength: 0.25, body: '#e8a04c', fin: '#c46a24', belly: '#ffe3b3', stripe: '#9c4a12', spots: 0, rare: 0 },
  { id: 'perch',   name: 'Reed Perch',     kg: [0.3, 1.6],   priceKg: 22,  depth: [0.2, 0.55],  speed: 52,  strength: 0.45, body: '#7fae4e', fin: '#e07840', belly: '#eef3c8', stripe: '#3f6b2a', spots: 0, rare: 0 },
  { id: 'trout',   name: 'Ember Trout',    kg: [0.6, 3.2],   priceKg: 38,  depth: [0.3, 0.7],   speed: 78,  strength: 0.8,  body: '#c96f4a', fin: '#8a3b22', belly: '#ffd9a8', stripe: '#7a2f18', spots: 26, rare: 1 },
  { id: 'pike',    name: 'Long Pike',      kg: [1.2, 6.5],   priceKg: 34,  depth: [0.35, 0.8],  speed: 96,  strength: 1.15, body: '#5d7d5a', fin: '#40543e', belly: '#dfe8c9', stripe: '#2f442c', spots: 14, rare: 1, long: 1.7 },
  { id: 'catfish', name: 'Mud Catfish',    kg: [1.5, 9.0],   priceKg: 26,  depth: [0.7, 0.97],  speed: 40,  strength: 1.35, body: '#5a5f78', fin: '#3c405a', belly: '#c9cbdd', stripe: '#343850', spots: 0, rare: 1, whiskers: true },
  { id: 'koi',     name: 'Lantern Koi',    kg: [0.8, 4.2],   priceKg: 95,  depth: [0.15, 0.5],  speed: 58,  strength: 0.9,  body: '#f4f0e6', fin: '#e2543e', belly: '#ffffff', stripe: '#e2543e', spots: 7, rare: 3, patches: true },
  { id: 'sturgeon',name: 'Old Sturgeon',   kg: [6.0, 22.0],  priceKg: 60,  depth: [0.75, 0.98], speed: 48,  strength: 2.1,  body: '#6b7c8c', fin: '#46545f', belly: '#d7e0e6', stripe: '#39464f', spots: 0, rare: 4, long: 1.9, plates: true },
  { id: 'gold',    name: 'Gilded Carp',    kg: [1.0, 5.0],   priceKg: 180, depth: [0.25, 0.65], speed: 88,  strength: 1.25, body: '#f2c230', fin: '#d18f10', belly: '#fff3c4', stripe: '#a86e06', spots: 10, rare: 5, glow: true },
];

export const SPOTS = [
  { id: 'dock',  name: 'Old Dock',    key: '1', blurb: 'Minnows and perch under the planks', table: { minnow: 34, perch: 30, trout: 16, catfish: 10, koi: 5, gold: 1, pike: 4 } },
  { id: 'reeds', name: 'Reed Beds',   key: '2', blurb: 'Pike wait in the green shadows',    table: { perch: 24, pike: 26, trout: 20, minnow: 12, koi: 8, catfish: 7, gold: 2, sturgeon: 1 } },
  { id: 'rocks', name: 'Deep Rocks',  key: '3', blurb: 'Cold, deep, and something old',      table: { trout: 24, catfish: 22, sturgeon: 14, pike: 16, perch: 10, koi: 6, gold: 4, minnow: 4 } },
];

export const RODS = [
  { name: 'Willow Wand',    cast: 1.0,  line: 1.0,  price: 0 },
  { name: 'Ashwood Rod',    cast: 1.18, line: 1.35, price: 120 },
  { name: 'Carbon Ledger',  cast: 1.38, line: 1.8,  price: 340 },
  { name: 'Emberglass Pro', cast: 1.62, line: 2.5,  price: 820 },
];

export const BAITS = [
  { name: 'Bread Crumb',  rareBoost: 0,    bite: 1.0,  price: 0 },
  { name: 'Glow Worm',    rareBoost: 1.6,  bite: 1.25, price: 90 },
  { name: 'Ember Moth',   rareBoost: 3.2,  bite: 1.5,  price: 260 },
];

export const PHASES = [
  { id: 'dawn',  name: 'Dawn',  from: 0.0,  sky: ['#2e4a72', '#e8906a', '#ffd9a0'], sun: '#ffb37a', water: ['#2a5a74', '#123243'], biteMul: 1.35 },
  { id: 'noon',  name: 'Noon',  from: 0.28, sky: ['#5fa8d8', '#a8d4ec', '#e8f4f8'], sun: '#fff3c4', water: ['#2e7d9b', '#14425c'], biteMul: 0.8 },
  { id: 'dusk',  name: 'Dusk',  from: 0.62, sky: ['#3a2f63', '#c65a6e', '#ffb37a'], sun: '#ff9a5c', water: ['#33506e', '#16283e'], biteMul: 1.5 },
  { id: 'night', name: 'Night', from: 0.86, sky: ['#0a1428', '#16263f', '#243a55'], sun: '#e8eef8', water: ['#16324a', '#081a2a'], biteMul: 1.1 },
];

export const DAY_SECONDS = 420; // one full day of fishing, dawn to night
