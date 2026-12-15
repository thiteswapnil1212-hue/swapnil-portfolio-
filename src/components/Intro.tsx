/**
 * Intro loader — REMOVED (client-fix audit, 2026-12-15).
 *
 * The old full-screen overlay covered the hero for ~1.6s on every visit,
 * which cost client visitors their first impression. Content now paints
 * immediately with nothing to skip and nothing blocking clicks or scroll.
 *
 * Kept as a no-op export so existing imports don't break; safe to delete
 * this file (and its import) in a later cleanup.
 */
export default function Intro() {
  return null;
}
