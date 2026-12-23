import { describe, expect, it } from 'vitest';
import {
  NO_INSETS,
  safeHeight,
  ScreenLayout,
  type Arrangement,
} from '../../../../src/ui/design-system/layout/ScreenLayout';
import type { TextStyleToken } from '../../../../src/ui/design-system/tokens/tokens';

/** The windows of the iOS `ScreenLayoutTests`, and the web limits of decision D27. */
const windows: readonly (readonly [
  name: string,
  width: number,
  height: number,
  arrangement: Arrangement,
  titleStyle: TextStyleToken,
])[] = [
  ['phone', 390, 844, 'column', 'screenTitle'],
  ['small phone', 375, 667, 'shortColumn', 'screenTitle'],
  ['folded phone', 466, 678, 'shortColumn', 'screenTitle'],
  ['unfolded phone', 951, 669, 'split', 'screenTitleMedium'],
  ['unfolded phone, upright', 669, 951, 'stacked', 'screenTitleMedium'],
  ['tablet', 1210, 834, 'split', 'screenTitleExtraLarge'],
  ['tablet, upright', 834, 1210, 'stacked', 'screenTitleLarge'],
  ['phone on its side', 914, 411, 'shortColumn', 'screenTitle'],
  ['desktop window at 200-percent zoom', 640, 360, 'shortColumn', 'screenTitle'],
  ['just narrower than regular', 599, 900, 'column', 'screenTitle'],
  ['just regular', 600, 480, 'split', 'screenTitleMedium'],
  ['just lower than regular', 600, 479, 'shortColumn', 'screenTitle'],
  ['just tall enough for a column', 390, 700, 'column', 'screenTitle'],
  ['just too short for a column', 390, 699, 'shortColumn', 'screenTitle'],
  ['just roomy', 701, 700, 'split', 'screenTitleExtraLarge'],
  ['just not roomy', 701, 699, 'split', 'screenTitleMedium'],
  ['a square', 700, 700, 'stacked', 'screenTitleLarge'],
];

describe('Screen layout', () => {
  it.each(windows)(
    'a %s of %d x %d gives %s and %s',
    (_, width, height, arrangement, titleStyle) => {
      const layout = new ScreenLayout({ width, height }, 'default');
      expect(layout.arrangement).toBe(arrangement);
      expect(layout.titleStyle).toBe(titleStyle);
      expect(layout.putsButtonsSideBySide).toBe(arrangement === 'shortColumn');
      expect(layout.reservesSceneBehindTitle).toBe(arrangement === 'column');
    },
  );

  it.each(windows)(
    'larger text in a %s of %d x %d takes the room of the scene and a whole line for each button',
    (_, width, height, arrangement) => {
      const layout = new ScreenLayout({ width, height }, 'larger');
      expect(layout.arrangement).toBe(arrangement);
      expect(layout.putsButtonsSideBySide).toBe(false);
      expect(layout.reservesSceneBehindTitle).toBe(false);
    },
  );

  it.each(windows)(
    'accessibility text in a %s of %d x %d gets one column and keeps the title of the window',
    (_, width, height, _arrangement, titleStyle) => {
      const layout = new ScreenLayout({ width, height }, 'accessibility');
      expect(layout.arrangement).toBe(height < 700 ? 'shortColumn' : 'column');
      expect(layout.titleStyle).toBe(titleStyle);
    },
  );

  it('gives a roomy window a larger description', () => {
    const descriptionIn = (width: number, height: number): string =>
      new ScreenLayout({ width, height }, 'default').descriptionStyle;
    expect(descriptionIn(1210, 834)).toBe('descriptionLarge');
    expect(descriptionIn(951, 669)).toBe('description');
    expect(descriptionIn(390, 844)).toBe('description');
  });

  it('keeps the buttons of a roomy stacked window further from the edge', () => {
    const distanceIn = (width: number, height: number): number =>
      new ScreenLayout({ width, height }, 'default').buttonsToSafeArea;
    expect(distanceIn(834, 1210)).toBe(48);
    expect(distanceIn(669, 951)).toBe(16);
    expect(distanceIn(1210, 834)).toBe(16);
  });

  it.each([
    [100, 390],
    [700, 300],
    [950, 220],
  ])(
    'the picture takes the free height within its limits: controls of %d leave %d',
    (controls, expected) => {
      const window = { width: 800, height: 1000 };
      const layout = new ScreenLayout(window, 'default');
      const geometry = { window, insets: { ...NO_INSETS, top: 60 } };
      expect(layout.pictureHeight(geometry, controls)).toBeCloseTo(expected, 5);
    },
  );

  // 420 of content, 132 of buttons, and 24 on both sides of the buttons fill 600 exactly.
  it.each([
    [200, true],
    [420, true],
    [421, false],
    [900, false],
  ])(
    'beside a picture the buttons follow a content of %d: %s',
    (content, follow) => {
      const layout = new ScreenLayout({ width: 951, height: 669 }, 'default');
      expect(layout.letsButtonsFollow(content, 132, 600)).toBe(follow);
    },
  );

  it.each(windows.filter(([, , , arrangement]) => arrangement !== 'split'))(
    'in a %s of %d x %d the buttons never follow the content',
    (_, width, height) => {
      const layout = new ScreenLayout({ width, height }, 'default');
      expect(layout.letsButtonsFollow(100, 132, 600)).toBe(false);
    },
  );

  it('an on-screen keyboard shrinks the safe height and leaves the window as it was', () => {
    const window = { width: 390, height: 844 };
    expect(
      safeHeight({ window, insets: { ...NO_INSETS, top: 47, bottom: 34 } }),
    ).toBe(763);
    expect(
      safeHeight({ window, insets: { ...NO_INSETS, top: 47, bottom: 336 } }),
    ).toBe(461);
    expect(safeHeight({ window, insets: { ...NO_INSETS, bottom: 900 } })).toBe(0);
  });

  it('stands the content column in the middle of its space', () => {
    const columnIn = (width: number, height: number, end = 0) => {
      const window = { width, height };
      return new ScreenLayout(window, 'default').contentColumn({
        window,
        insets: { ...NO_INSETS, end },
      });
    };
    expect(columnIn(390, 844)).toEqual({ start: 24, width: 342 });
    expect(columnIn(834, 1210)).toEqual({ start: 157, width: 520 });
    // The trailing half is 605 wide, and 533 of it are left between the margins.
    expect(columnIn(1210, 834)).toEqual({ start: 687.5, width: 440 });
    // A bar on one side counts as the margin of that side alone.
    expect(columnIn(466, 678, 84)).toEqual({ start: 24, width: 358 });
    expect(columnIn(40, 844).width).toBe(0);
  });

  it('stands the title on the leading half, clear of the middle', () => {
    const titleIn = (width: number, height: number, start = 0) => {
      const window = { width, height };
      return new ScreenLayout(window, 'default').titleColumn({
        window,
        insets: { ...NO_INSETS, start },
      });
    };
    expect(titleIn(1000, 669)).toEqual({ start: 40, width: 424 });
    expect(titleIn(1210, 834)).toEqual({ start: 56, width: 513 });
    expect(titleIn(1000, 669, 10)).toEqual({ start: 40, width: 424 });
    expect(titleIn(1000, 669, 50)).toEqual({ start: 50, width: 414 });
  });
});
