// Daily Exhibit: one date-seeded replay a day. The calendar date picks the
// exhibit and a seeded subset of its changes, so everyone who opens the
// atlas on the same day restores the same seven spots — and tomorrow the
// route map offers a different page. Pure functions, no DOM, so the logic
// tests can pin the seed behaviour in Node.
import { SCENES } from './differences.js';

export const DAILY_CHANGE_COUNT = 7;

/** 'YYYY-MM-DD' for a Date, in local time (the player's calendar day). */
export function dateKeyOf(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** FNV-1a hash of the date key, so nearby days land far apart. */
export function dailySeed(dateKey) {
  let h = 0x811c9dc5;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32: tiny deterministic PRNG, same stream for the same seed. */
function rngFrom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Today's exhibit: { dateKey, sceneIndex, active, timeLimit } where
 * `active` is the seeded subset of difference indexes in play (the rest
 * of the painting is already true to the original). Accepts a Date or a
 * 'YYYY-MM-DD' key, so tests and screenshots can name a fixed day.
 */
export function dailyExhibit(when = new Date()) {
  const dateKey = typeof when === 'string' ? when : dateKeyOf(when);
  const rng = rngFrom(dailySeed(dateKey));
  const sceneIndex = Math.floor(rng() * SCENES.length);
  const scene = SCENES[sceneIndex];
  const order = scene.differences.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const active = order.slice(0, Math.min(DAILY_CHANGE_COUNT, order.length));
  return {
    dateKey,
    sceneIndex,
    active,
    // seven changes earn a slightly tighter hourglass than the full exhibit
    timeLimit: Math.round(scene.timeLimit * 0.8),
  };
}
