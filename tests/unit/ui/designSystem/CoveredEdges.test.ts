import { describe, expect, it } from 'vitest';
import {
  belowBack,
  coveredEdges,
} from '../../../../src/ui/design-system/layout/coveredEdges';
import { NO_INSETS } from '../../../../src/ui/design-system/layout/ScreenLayout';

const phone = { width: 390, height: 844 };
const safeArea = { top: 47, end: 0, bottom: 34, start: 0 };

describe('Covered edges', () => {
  it('are the safe area while the whole window is visible', () => {
    const visible = { height: 844, offsetTop: 0, scale: 1 };
    expect(coveredEdges(phone, safeArea, visible)).toEqual(safeArea);
    expect(coveredEdges(phone, safeArea, null)).toEqual(safeArea);
  });

  it('take in an on-screen keyboard, which also covers the lower bar', () => {
    const visible = { height: 508, offsetTop: 0, scale: 1 };
    expect(coveredEdges(phone, safeArea, visible)).toEqual({ ...safeArea, bottom: 336 });
  });

  it('follow a page that the browser moved up for the focused field', () => {
    const visible = { height: 508, offsetTop: 100, scale: 1 };
    expect(coveredEdges(phone, safeArea, visible)).toEqual({ ...safeArea, top: 100, bottom: 236 });
  });

  it('ignore pinch zoom, with a keyboard and without one', () => {
    expect(coveredEdges(phone, NO_INSETS, { height: 422, offsetTop: 200, scale: 2 })).toEqual(NO_INSETS);
    expect(coveredEdges(phone, NO_INSETS, { height: 254, offsetTop: 200, scale: 2 })).toEqual({ ...NO_INSETS, bottom: 336 });
  });

  it('do not take a fraction of a pixel for a keyboard', () => {
    expect(coveredEdges(phone, NO_INSETS, { height: 843.2, offsetTop: 0, scale: 1 })).toEqual(NO_INSETS);
  });

  it('cover the 44 of Back and the 2 above it where a screen shows it', () => {
    expect(belowBack(safeArea)).toEqual({ ...safeArea, top: 93 });
  });
});
