import { describe, expect, it } from 'vitest';
import { Illustration } from '../../../../src/ui/design-system/artwork/Illustration';
import {
  NO_INSETS,
  ScreenLayout,
  type EdgeInsets,
} from '../../../../src/ui/design-system/layout/ScreenLayout';
import { SceneSubject } from '../../../../src/ui/design-system/scene/SceneSubject';
import type { TextSize } from '../../../../src/ui/design-system/typeset';
import {
  titleEnd,
  titleStyle,
  type ColumnPicture,
  type Placement,
  type ScreenPicture,
} from '../../../../src/ui/scaffold/ScreenPicture';
import {
  descriptionToContent,
  isUnderBack,
  screenPlan,
  type ScreenDensity,
  type ScreenHeights,
  type ScreenPlan,
} from '../../../../src/ui/scaffold/ScreenPlan';

interface PlanOptions {
  readonly width: number;
  readonly height: number;
  readonly heights?: ScreenHeights;
  readonly insets?: Partial<EdgeInsets>;
  readonly density?: ScreenDensity;
  readonly textSize?: TextSize;
}

function plan(picture: ScreenPicture, options: PlanOptions): ScreenPlan {
  const window = { width: options.width, height: options.height };
  return screenPlan({
    layout: new ScreenLayout(window, options.textSize ?? 'default'),
    geometry: { window, insets: { ...NO_INSETS, ...options.insets } },
    picture,
    density: options.density ?? 'regular',
    heights: options.heights ?? { content: 300, buttons: 60 },
  });
}

/** A tall phone with exactly this much height left after the title, the content, the buttons, and the space around them. */
function phonePlan(
  picture: ScreenPicture,
  free: number,
  titleTop: number,
  textSize: TextSize = 'default',
): ScreenPlan {
  const height = 1200;
  const buttons = 60;
  const content = height - free - buttons - titleTop - 12 - 16;
  return plan(picture, { width: 390, height, heights: { content, buttons }, textSize });
}

const drawn = (
  illustration: Illustration,
  placement: Placement,
): ScreenPicture => ({
  scene: SceneSubject.town,
  inColumn: { kind: 'illustration', illustration, placement },
});

const pictures = {
  completion: drawn(Illustration.ready, 'aboveTitle'),
  serviceArea: drawn(Illustration.serviceArea, 'aboveButtons'),
  weeklyHours: drawn(Illustration.availability, 'inFreeSpace'),
  welcome: drawn(Illustration.welcome, 'acrossTop'),
} as const;

const behindTitle: ScreenPicture = {
  scene: SceneSubject.car,
  inColumn: { kind: 'sceneBehindTitle' },
};
const noPicture: ScreenPicture = {
  scene: SceneSubject.town,
  inColumn: { kind: 'none' },
};

function illustrationHeight({ picture }: ScreenPlan): number | null {
  return 'illustration' in picture ? picture.height : null;
}

/** An illustration on a phone 390 wide: the title space, the least free height that keeps it, its height there, and its height in the design. */
const cases: readonly (readonly [
  name: keyof typeof pictures,
  titleTop: number,
  needed: number,
  shown: number,
  full: number,
])[] = [
  // It may shrink to 60% of its 230.
  ['completion', 14, 138, 138, 230],
  // 150 without the 40 empty ones at its top, with 12 more above the buttons and 16 of clearance.
  ['serviceArea', 24, 138, 150, 150],
  // 190 and 16 of clearance on both sides.
  ['weeklyHours', 24, 222, 190, 190],
  ['welcome', 24, 300, 300, 300],
];

describe('Screen plan, the cases of the iOS ScreenPlanTests', () => {
  it.each(cases)(
    'the illustration of %s shows while it fits and goes one pixel below that',
    (name, titleTop, needed, shown) => {
      const fitting = phonePlan(pictures[name], needed, titleTop);
      expect(illustrationHeight(fitting)).toBeCloseTo(shown, 5);
      expect(fitting.titleTop).toBe(titleTop);
      expect(illustrationHeight(phonePlan(pictures[name], needed - 1, titleTop))).toBeNull();
    },
  );

  it.each(cases)(
    'more free space never makes the illustration of %s larger than its design',
    (name, titleTop, _needed, _shown, full) => {
      expect(illustrationHeight(phonePlan(pictures[name], 900, titleTop))).toBe(full);
    },
  );

  it.each([
    [299, 188],
    [150, 150],
    [140, 140],
    [139, null],
  ])(
    'a lower scene replaces a top illustration that does not fit whole: %d free gives %s',
    (free, height) => {
      expect(phonePlan(pictures.welcome, free, 24).picture).toEqual(
        height === null ? { kind: 'none' } : { kind: 'sceneAcrossTop', height },
      );
    },
  );

  it('a scene stands behind the title until the content has to scroll, and never moves it', () => {
    const fitting = phonePlan(behindTitle, 0, 24);
    const scrolling = phonePlan(behindTitle, -1, 24);
    expect(fitting.picture).toEqual({ kind: 'behindTitle' });
    expect(scrolling.picture).toEqual({ kind: 'none' });
    expect(fitting.contentTop).toBe(scrolling.contentTop);
    expect(titleEnd(behindTitle, fitting.layout)).toBe(112);
  });

  it('larger text leaves the whole line to the title, without a scene behind it', () => {
    const larger = phonePlan(behindTitle, 300, 24, 'larger');
    expect(larger.picture).toEqual({ kind: 'none' });
    expect(titleEnd(behindTitle, larger.layout)).toBe(0);
  });

  it.each<ColumnPicture>([
    { kind: 'none' },
    { kind: 'sceneBehindTitle' },
    { kind: 'illustration', illustration: Illustration.ready, placement: 'aboveTitle' },
  ])('a wide window shows the scene whatever one column would show: $kind', (inColumn) => {
    const picture: ScreenPicture = { scene: SceneSubject.ready, inColumn };
    expect(plan(picture, { width: 1210, height: 834 }).picture).toEqual({ kind: 'besideControls' });
    expect(plan(picture, { width: 834, height: 1210 }).picture.kind).toBe('sceneAcrossTop');
  });

  it('beside a picture the buttons follow a short list and stay at the bottom under a long one', () => {
    const window = { width: 951, height: 600 };
    // 24 above the content, 396 of it, 132 of buttons, and 24 on both sides of them.
    const short = plan(noPicture, { ...window, heights: { content: 396, buttons: 132 } });
    const long = plan(noPicture, { ...window, heights: { content: 397, buttons: 132 } });
    expect(short).toMatchObject({ buttons: 'followContent', contentTop: 24, contentToButtons: 24, buttonsToSafeArea: 24 });
    expect(long).toMatchObject({ buttons: 'fixed', contentTop: 24, contentToButtons: 12, buttonsToSafeArea: 16 });
  });

  it('only a short phone gives a smaller title to a screen with an illustration above it', () => {
    const shortPhone = new ScreenLayout({ width: 375, height: 667 }, 'default');
    const phone = new ScreenLayout({ width: 390, height: 844 }, 'default');
    const lowWideWindow = new ScreenLayout({ width: 951, height: 669 }, 'accessibility');
    expect(titleStyle(pictures.completion, shortPhone)).toBe('screenTitleSmall');
    expect(titleStyle(pictures.completion, phone)).toBe('screenTitle');
    expect(titleStyle(pictures.completion, lowWideWindow)).toBe('screenTitleMedium');
    expect(titleStyle(noPicture, shortPhone)).toBe('screenTitle');
    expect(titleStyle(pictures.welcome, shortPhone)).toBe('screenTitle');
  });
});

describe('Screen plan, what the other ports added', () => {
  it('an illustration in the free space stands in its middle', () => {
    expect(phonePlan(pictures.weeklyHours, 400, 24).picture).toEqual({
      kind: 'aboveButtons',
      illustration: Illustration.availability,
      height: 190,
      bottom: 105,
    });
  });

  it('an illustration above the buttons stands 24 from them', () => {
    // 12 of the 24 are already between the content and the buttons.
    expect(phonePlan(pictures.serviceArea, 400, 24).picture).toMatchObject({ bottom: 12 });
  });

  it('a picture at the very top also uses the space under the upper inset', () => {
    // 844 - 40 - 24 - 432 - 12 - 60 - 16 leaves 260, and the inset adds 40.
    const shown = plan(pictures.welcome, {
      width: 390,
      height: 844,
      insets: { top: 40 },
      heights: { content: 432, buttons: 60 },
    });
    expect(shown.picture).toEqual({
      kind: 'illustrationAcrossTop',
      illustration: Illustration.welcome,
      height: 300,
    });
  });

  it('accessibility text in a wide window gets one column without a scene beside it', () => {
    const shown = plan(noPicture, { width: 1210, height: 834, textSize: 'accessibility' });
    expect(shown.picture).toEqual({ kind: 'none' });
    expect(shown.buttons).toBe('fixed');
  });

  it('the plan keeps less space above its title', () => {
    const titleTop = (density: ScreenDensity): number =>
      plan(noPicture, { width: 390, height: 844, density }).titleTop;
    expect(titleTop('tight')).toBe(18);
    expect(titleTop('compact')).toBe(24);
  });

  it('a screen with an information card keeps less space above it', () => {
    expect(descriptionToContent('regular')).toBe(24);
    expect(descriptionToContent('compact')).toBe(16);
    expect(descriptionToContent('tight')).toBe(16);
  });

  it('knows which pictures reach the place of the Back control', () => {
    const illustration = Illustration.ready;
    expect(isUnderBack({ kind: 'besideControls' })).toBe(true);
    expect(isUnderBack({ kind: 'behindTitle' })).toBe(true);
    expect(isUnderBack({ kind: 'sceneAcrossTop', height: 188 })).toBe(true);
    expect(isUnderBack({ kind: 'illustrationAcrossTop', illustration, height: 188 })).toBe(true);
    expect(isUnderBack({ kind: 'none' })).toBe(false);
    expect(isUnderBack({ kind: 'aboveTitle', illustration, height: 188 })).toBe(false);
    expect(isUnderBack({ kind: 'aboveButtons', illustration, height: 188, bottom: 12 })).toBe(false);
  });
});

describe('Screen plan, a low window on the web', () => {
  // Below the inset stand the content, 12, the buttons of 60, and 16.
  it.each([
    [46 + 120 + 88, 'fixed'],
    [46 + 119 + 88, 'scrollWithContent'],
  ] as const)(
    'in a window %d high the buttons are %s, because the content keeps at least 120',
    (height, buttons) => {
      expect(plan(noPicture, { width: 640, height, insets: { top: 46 } }).buttons).toBe(buttons);
    },
  );

  it('an on-screen keyboard moves the buttons up while the content keeps its room', () => {
    const typing = (keyboard: number): string =>
      plan(noPicture, { width: 390, height: 844, insets: { top: 46, bottom: keyboard } }).buttons;
    expect(typing(336)).toBe('fixed');
    expect(typing(844 - 46 - 119 - 88)).toBe('scrollWithContent');
  });

  it('buttons stay fixed over a content that fits in less than 120', () => {
    const options = { width: 640, height: 200, heights: { content: 40, buttons: 60 } };
    // 200 - 88 leaves 112, and the title space and the content take 64 of it.
    expect(plan(noPicture, options).buttons).toBe('fixed');
  });

  it('counts the picture across the top of a stacked window', () => {
    // The picture keeps 22% of 1000, so 780 - 48 - 12 - 60 is left for the content.
    const stacked = (keyboard: number, top = 0): string =>
      plan(noPicture, {
        width: 800,
        height: 1000,
        insets: { bottom: keyboard, top },
        heights: { content: 900, buttons: 60 },
      }).buttons;
    expect(stacked(540)).toBe('fixed');
    expect(stacked(541)).toBe('scrollWithContent');
    // The picture starts at the very edge, so an upper inset takes nothing more.
    expect(stacked(540, 40)).toBe('fixed');
  });
});
