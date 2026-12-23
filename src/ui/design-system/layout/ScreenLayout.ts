import { spacing, type TextStyleToken } from '../tokens/tokens';
import type { TextSize } from '../typeset';

export interface WindowSize {
  readonly width: number;
  readonly height: number;
}

/** What covers each edge of the window, such as a notch, an on-screen keyboard, or the Back control. */
export interface EdgeInsets {
  readonly top: number;
  readonly end: number;
  readonly bottom: number;
  readonly start: number;
}

export const NO_INSETS: EdgeInsets = { top: 0, end: 0, bottom: 0, start: 0 };

/** The space a screen has right now. The window stays the same when a keyboard appears; its inset grows. */
export interface ScreenGeometry {
  readonly window: WindowSize;
  readonly insets: EdgeInsets;
}

export function safeHeight({ window, insets }: ScreenGeometry): number {
  return Math.max(0, window.height - insets.top - insets.bottom);
}

/** A place in the window, measured from its leading edge. */
export interface Column {
  readonly start: number;
  readonly width: number;
}

export type Arrangement =
  /** One column with stacked buttons, on most phones. */
  | 'column'
  /** One column with buttons side by side, for a window that is short. */
  | 'shortColumn'
  /** The picture and the title on the leading half, the controls on the trailing half. */
  | 'split'
  /** The picture across the top and a centered column under it. */
  | 'stacked';

/** Decision D27 records these limits, in CSS pixels. */
const REGULAR_WIDTH = 600;
const REGULAR_HEIGHT = 480;
const SHORT_WINDOW = 700;
const ROOMY_SIDE = 700;

const CONTENT_WIDTH = { split: 440, other: 520 } as const;
const TITLE_START = { roomy: 56, other: 40 } as const;
const BUTTONS_TO_SAFE_AREA_ROOMY = 48;

/** The shares of the window between which the picture of a stacked screen stays. */
const SMALLEST_PICTURE = 0.22;
const LARGEST_PICTURE = 0.39;

/** An inset on one side counts as a part of the margin of that side, and only the rest is added. */
const beyond = (margin: number, inset: number): number => Math.max(margin, inset);

function arrangementOf(
  window: WindowSize,
  isRegular: boolean,
  textSize: TextSize,
): Arrangement {
  // At accessibility sizes the words need the whole width, so the picture gives it up.
  if (isRegular && textSize !== 'accessibility') {
    return window.width > window.height ? 'split' : 'stacked';
  }
  return window.height < SHORT_WINDOW ? 'shortColumn' : 'column';
}

/** Follows the window and not the arrangement, so a title never gets smaller when large text removes the picture. */
function titleStyleOf(
  window: WindowSize,
  isRegular: boolean,
  isRoomy: boolean,
): TextStyleToken {
  if (!isRegular) return 'screenTitle';
  if (!isRoomy) return 'screenTitleMedium';
  return window.width > window.height
    ? 'screenTitleExtraLarge'
    : 'screenTitleLarge';
}

/**
 * How a screen arranges its picture, its text, and its controls in the window it has.
 *
 * The choice depends on the size of the window and of the text, never on a device or an orientation, so a resized window follows the same rules as a phone.
 */
export class ScreenLayout {
  readonly arrangement: Arrangement;
  readonly titleStyle: TextStyleToken;
  readonly descriptionStyle: TextStyleToken;
  /** Between the buttons and the lower safe edge. */
  readonly buttonsToSafeArea: number;
  /** Half a line is too narrow for a title in larger text. */
  readonly putsButtonsSideBySide: boolean;
  /** Whether a title leaves room for a scene behind it. In larger text the words would run into its subject. */
  readonly reservesSceneBehindTitle: boolean;
  readonly #isRoomy: boolean;

  constructor(window: WindowSize, textSize: TextSize) {
    const isRegular =
      window.width >= REGULAR_WIDTH && window.height >= REGULAR_HEIGHT;
    const isDefaultText = textSize === 'default';
    this.#isRoomy = Math.min(window.width, window.height) >= ROOMY_SIDE;
    this.arrangement = arrangementOf(window, isRegular, textSize);
    this.titleStyle = titleStyleOf(window, isRegular, this.#isRoomy);
    this.descriptionStyle = this.#isRoomy ? 'descriptionLarge' : 'description';
    this.buttonsToSafeArea =
      this.arrangement === 'stacked' && this.#isRoomy
        ? BUTTONS_TO_SAFE_AREA_ROOMY
        : spacing.buttonsToSafeArea;
    this.putsButtonsSideBySide =
      this.arrangement === 'shortColumn' && isDefaultText;
    this.reservesSceneBehindTitle =
      this.arrangement === 'column' && isDefaultText;
  }

  /** The column of the content and the buttons, in the middle of the window or of its trailing half. */
  contentColumn({ window, insets }: ScreenGeometry): Column {
    const isSplit = this.arrangement === 'split';
    const margin = isSplit ? spacing.besideFold : spacing.screenEdge;
    // Beside a picture the leading side is the middle of the window, which has no inset.
    const start = isSplit
      ? window.width / 2 + margin
      : beyond(margin, insets.start);
    const available = Math.max(
      0,
      window.width - beyond(margin, insets.end) - start,
    );
    const width = Math.min(
      isSplit ? CONTENT_WIDTH.split : CONTENT_WIDTH.other,
      available,
    );
    return { start: start + (available - width) / 2, width };
  }

  /** The column of the title on the leading half of a split screen. */
  titleColumn({ window, insets }: ScreenGeometry): Column {
    const start = beyond(
      this.#isRoomy ? TITLE_START.roomy : TITLE_START.other,
      insets.start,
    );
    const end = window.width / 2 - spacing.besideFold;
    return { start, width: Math.max(0, end - start) };
  }

  /** Beside a picture the buttons follow the content, until a long list would push them off the screen. */
  letsButtonsFollow(
    contentHeight: number,
    buttonsHeight: number,
    availableHeight: number,
  ): boolean {
    return (
      this.arrangement === 'split' &&
      contentHeight + buttonsHeight + 2 * spacing.contentToButtonsBesidePicture <=
        availableHeight
    );
  }

  /**
   * The height of the picture across the top of a stacked screen, measured from the top of the window.
   *
   * The picture takes what the text, the controls, and the buttons leave, between a small and a large share of the window.
   */
  pictureHeight(geometry: ScreenGeometry, controlsHeight: number): number {
    const { window, insets } = geometry;
    const free = insets.top + safeHeight(geometry) - controlsHeight;
    return Math.min(
      Math.max(free, window.height * SMALLEST_PICTURE),
      window.height * LARGEST_PICTURE,
    );
  }
}
