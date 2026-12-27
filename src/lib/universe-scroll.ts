/**
 * A tiny mutable bridge between the DOM scroll listener and the render loop
 * inside the R3F canvas. Keeping this outside React state avoids a re-render
 * on every scroll frame.
 */
export const universeScroll = {
  /** Whole-page scroll progress, 0 → 1. */
  progress: 0,
  /** How far the hero has scrolled out of view, 0 → 1. */
  hero: 0,
};

export function setUniverseScroll(progress: number, hero: number) {
  universeScroll.progress = progress;
  universeScroll.hero = hero;
}
