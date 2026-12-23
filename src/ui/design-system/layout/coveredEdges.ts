import type { EdgeInsets, WindowSize } from './ScreenLayout';
import { size } from '../tokens/tokens';

/** Where the circle of Back stands, measured from the safe edges. The design documents leave it to the system bar of iOS, so decision D25 records it. */
export const backPlace = { start: 16, top: 2 } as const;

/** The part of the page the person sees, as `VisualViewport` reports it. */
export interface VisibleArea {
  readonly height: number;
  readonly offsetTop: number;
  readonly scale: number;
}

/**
 * What covers the edges of the window right now: the parts the device reports, and an on-screen keyboard.
 *
 * A keyboard makes the visible area lower than the window. Pinch zoom does that too, so its scale is taken out first.
 */
export function coveredEdges(
  window: WindowSize,
  safeArea: EdgeInsets,
  visible: VisibleArea | null,
): EdgeInsets {
  if (visible === null) return safeArea;
  // A zoomed page moves under the finger, and following it would fight the person.
  const above = visible.scale === 1 ? Math.max(0, visible.offsetTop) : 0;
  const covered = window.height - visible.height * visible.scale - above;
  return {
    ...safeArea,
    top: Math.max(safeArea.top, above),
    // Less than one pixel is rounding, not a keyboard.
    bottom: covered < 1 ? safeArea.bottom : Math.max(safeArea.bottom, covered),
  };
}

/** The upper inset of a screen that draws Back covers the control too. */
export function belowBack(edges: EdgeInsets): EdgeInsets {
  return {
    ...edges,
    top: edges.top + backPlace.top + size.minimumTouchTarget,
  };
}
