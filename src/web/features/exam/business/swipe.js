const MIN_ACROSS = 50;
const SCREEN_EDGE = 24;

/** What a finger moving `from` → `to` asks for: 1 the next question (leftwards), -1 the previous one, 0 neither: too short, a scroll, or the phone's own back gesture from the screen edge. */
export function swipeStep(from, to, screenWidth) {
  const across = to.x - from.x;
  const fromEdge = from.x < SCREEN_EDGE || from.x > screenWidth - SCREEN_EDGE;
  if (fromEdge || Math.abs(across) < MIN_ACROSS || Math.abs(across) <= 2 * Math.abs(to.y - from.y)) return 0;
  return across < 0 ? 1 : -1;
}
