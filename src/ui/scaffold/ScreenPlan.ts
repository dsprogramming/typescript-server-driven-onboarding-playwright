import {
  emptyTopAt,
  heightAt,
  type Illustration,
} from '../design-system/artwork/Illustration';
import {
  safeHeight,
  type ScreenGeometry,
  type ScreenLayout,
} from '../design-system/layout/ScreenLayout';
import { spacing } from '../design-system/tokens/tokens';
import {
  standsBehindTitle,
  type Placement,
  type ScreenPicture,
} from './ScreenPicture';

/** The picture that shows, which is never more than one. */
export type ShownPicture =
  | { readonly kind: 'none' }
  /** The scene on the leading half, with the title over it. */
  | { readonly kind: 'besideControls' }
  | { readonly kind: 'behindTitle' }
  /** Across the top, with the height measured from the very edge of the window. */
  | { readonly kind: 'sceneAcrossTop'; readonly height: number }
  | {
      readonly kind: 'illustrationAcrossTop' | 'aboveTitle';
      readonly illustration: Illustration;
      readonly height: number;
    }
  /** Over the free end of the content, at a distance from its lower edge. */
  | {
      readonly kind: 'aboveButtons';
      readonly illustration: Illustration;
      readonly height: number;
      readonly bottom: number;
    };

/** How much air a screen keeps: `compact` for one with an information card, `tight` for the plan, which has the most to fit. */
export type ScreenDensity = 'regular' | 'compact' | 'tight';

/**
 * The natural heights of the two parts of a screen, without the space around them.
 *
 * The content covers the title, the description, and the content of the step; beside a picture it covers the content alone.
 */
export interface ScreenHeights {
  readonly content: number;
  readonly buttons: number;
}

export type ButtonsPlace =
  /** At the bottom, while the content scrolls above them. */
  | 'fixed'
  /** Under a short content beside a picture, in the middle of the height. */
  | 'followContent'
  /** After the content, in a window too low for both, where scrolling reaches them. */
  | 'scrollWithContent';

/**
 * Where everything on a screen goes, decided in one place from the window and from the size of the content.
 *
 * A plan never depends on an earlier plan: the measured heights leave out every distance the plan itself adds.
 * The same window and the same content therefore always give the same screen, whatever was shown before.
 */
export interface ScreenPlan {
  readonly layout: ScreenLayout;
  readonly picture: ShownPicture;
  /** Between the upper safe edge, or the picture above, and the title. */
  readonly titleTop: number;
  /** Above the first thing in the scrolling content. Beside a picture the title is not a part of it. */
  readonly contentTop: number;
  readonly buttons: ButtonsPlace;
  readonly contentToButtons: number;
  readonly buttonsToSafeArea: number;
}

export interface ScreenPlanInput {
  readonly layout: ScreenLayout;
  /** The upper inset covers the Back control too, where a screen shows one. */
  readonly geometry: ScreenGeometry;
  readonly picture: ScreenPicture;
  readonly density: ScreenDensity;
  readonly heights: ScreenHeights;
}

const NO_PICTURE: ShownPicture = { kind: 'none' };

/** A scene across the top of one column takes the free height between these two. */
const SMALLEST_TOP_SCENE = 140;
const LARGEST_TOP_SCENE = 188;

/** The share of its height an illustration above the title keeps at least. It may shrink, because it does not have to reach the edges. */
const SMALLEST_SHARE_ABOVE_TITLE = 0.6;

/** One field with its label and a message. With less than this for the content, the buttons give up their place. */
const SMALLEST_CONTENT = 120;

export function descriptionToContent(density: ScreenDensity): number {
  return density === 'regular'
    ? spacing.descriptionToContent
    : spacing.descriptionToContentCompact;
}

function plainTitleTop(density: ScreenDensity): number {
  return density === 'tight' ? spacing.titleTopCompact : spacing.titleTop;
}

/** What the text, the content, and the buttons need when nothing scrolls. */
function neededHeight(input: ScreenPlanInput, titleTop: number): number {
  const { heights, layout } = input;
  return (
    titleTop +
    heights.content +
    spacing.contentToButtons +
    heights.buttons +
    layout.buttonsToSafeArea
  );
}

/** Negative when the content has to scroll. */
function freeHeight(input: ScreenPlanInput, titleTop: number): number {
  return safeHeight(input.geometry) - neededHeight(input, titleTop);
}

/** One rule for each place an illustration can have in one column. */
const illustrationIn: Readonly<
  Record<
    Placement,
    (
      illustration: Illustration,
      height: number,
      input: ScreenPlanInput,
    ) => ShownPicture
  >
> = {
  acrossTop: (illustration, height, input) => {
    const available =
      freeHeight(input, spacing.titleTop) + input.geometry.insets.top;
    if (available >= height) {
      return { kind: 'illustrationAcrossTop', illustration, height };
    }
    return available >= SMALLEST_TOP_SCENE
      ? {
          kind: 'sceneAcrossTop',
          height: Math.min(available, LARGEST_TOP_SCENE),
        }
      : NO_PICTURE;
  },
  aboveTitle: (illustration, height, input) => {
    const available = freeHeight(input, spacing.illustrationToTitle);
    return available >= height * SMALLEST_SHARE_ABOVE_TITLE
      ? {
          kind: 'aboveTitle',
          illustration,
          height: Math.min(height, available),
        }
      : NO_PICTURE;
  },
  aboveButtons: (illustration, height, input) => {
    // The free space already ends some distance above the buttons, so only the rest is added here.
    const bottom = spacing.illustrationToButtons - spacing.contentToButtons;
    const visible =
      height - emptyTopAt(illustration, input.geometry.window.width);
    return freeHeight(input, plainTitleTop(input.density)) >=
      visible + bottom + spacing.illustrationClearance
      ? { kind: 'aboveButtons', illustration, height, bottom }
      : NO_PICTURE;
  },
  inFreeSpace: (illustration, height, input) => {
    const available = freeHeight(input, plainTitleTop(input.density));
    return available >= height + 2 * spacing.illustrationClearance
      ? {
          kind: 'aboveButtons',
          illustration,
          height,
          bottom: (available - height) / 2,
        }
      : NO_PICTURE;
  },
};

function pictureInColumn(input: ScreenPlanInput): ShownPicture {
  const { picture, layout, geometry, density } = input;
  switch (picture.inColumn.kind) {
    case 'none':
      return NO_PICTURE;
    case 'sceneBehindTitle':
      return standsBehindTitle(picture, layout) &&
        freeHeight(input, plainTitleTop(density)) >= 0
        ? { kind: 'behindTitle' }
        : NO_PICTURE;
    case 'illustration': {
      const { illustration, placement } = picture.inColumn;
      const height = heightAt(illustration, geometry.window.width);
      return illustrationIn[placement](illustration, height, input);
    }
  }
}

function shownPicture(input: ScreenPlanInput): ShownPicture {
  switch (input.layout.arrangement) {
    case 'split':
      return { kind: 'besideControls' };
    case 'stacked':
      return {
        kind: 'sceneAcrossTop',
        height: input.layout.pictureHeight(
          input.geometry,
          neededHeight(input, spacing.titleTop),
        ),
      };
    case 'column':
    case 'shortColumn':
      return pictureInColumn(input);
  }
}

function titleTopUnder(picture: ShownPicture, density: ScreenDensity): number {
  switch (picture.kind) {
    case 'sceneAcrossTop':
    case 'illustrationAcrossTop':
      return spacing.titleTop;
    case 'aboveTitle':
      return spacing.illustrationToTitle;
    case 'none':
    case 'besideControls':
    case 'behindTitle':
    case 'aboveButtons':
      return plainTitleTop(density);
  }
}

/** The height that is left for the content when the buttons stand at the bottom. */
function heightAboveButtons(
  input: ScreenPlanInput,
  picture: ShownPicture,
): number {
  const { geometry, heights, layout } = input;
  const top =
    picture.kind === 'sceneAcrossTop' || picture.kind === 'illustrationAcrossTop'
      ? Math.max(0, picture.height - geometry.insets.top)
      : 0;
  return (
    safeHeight(geometry) -
    top -
    spacing.contentToButtons -
    heights.buttons -
    layout.buttonsToSafeArea
  );
}

function buttonsPlace(
  input: ScreenPlanInput,
  picture: ShownPicture,
  contentHeight: number,
): ButtonsPlace {
  const { geometry, heights, layout } = input;
  if (
    layout.letsButtonsFollow(contentHeight, heights.buttons, safeHeight(geometry))
  ) {
    return 'followContent';
  }
  const enough = Math.min(contentHeight, SMALLEST_CONTENT);
  return heightAboveButtons(input, picture) >= enough
    ? 'fixed'
    : 'scrollWithContent';
}

export function screenPlan(input: ScreenPlanInput): ScreenPlan {
  const { density, heights, layout } = input;
  const picture = shownPicture(input);
  const titleTop = titleTopUnder(picture, density);
  const contentTop =
    picture.kind === 'besideControls'
      ? spacing.contentToButtonsBesidePicture
      : titleTop;
  const buttons = buttonsPlace(input, picture, contentTop + heights.content);
  const follows = buttons === 'followContent';
  return {
    layout,
    picture,
    titleTop,
    contentTop,
    buttons,
    contentToButtons: follows
      ? spacing.contentToButtonsBesidePicture
      : spacing.contentToButtons,
    buttonsToSafeArea: follows
      ? spacing.contentToButtonsBesidePicture
      : layout.buttonsToSafeArea,
  };
}

/** Whether a picture reaches the corner where the Back control stands. */
export function isUnderBack(picture: ShownPicture): boolean {
  switch (picture.kind) {
    case 'besideControls':
    case 'behindTitle':
    case 'sceneAcrossTop':
    case 'illustrationAcrossTop':
      return true;
    case 'none':
    case 'aboveTitle':
    case 'aboveButtons':
      return false;
  }
}
