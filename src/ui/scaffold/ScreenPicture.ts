import type { Illustration } from '../design-system/artwork/Illustration';
import type { ScreenLayout } from '../design-system/layout/ScreenLayout';
import type { SceneSubject } from '../design-system/scene/SceneSubject';
import type { TextStyleToken } from '../design-system/tokens/tokens';

export type Placement =
  /** Edge to edge at the very top. A lower scene replaces an illustration that does not fit whole. */
  | 'acrossTop'
  /** At the top of the content. It may shrink a little. */
  | 'aboveTitle'
  /** Standing directly above the buttons. */
  | 'aboveButtons'
  /** In the middle of the space the content leaves free. */
  | 'inFreeSpace';

export type ColumnPicture =
  | { readonly kind: 'none' }
  /** The scene, low, behind the title. For a step that has no illustration of its own. */
  | { readonly kind: 'sceneBehindTitle' }
  | {
      readonly kind: 'illustration';
      readonly illustration: Illustration;
      readonly placement: Placement;
    };

/**
 * The one picture of a step, which is decoration in every arrangement.
 *
 * A wide window always shows the scene. One column has less room, so each step says what it shows there.
 */
export interface ScreenPicture {
  readonly scene: SceneSubject;
  readonly inColumn: ColumnPicture;
}

/** The width a title leaves free for the subject beside it. It is less than the subject takes, so a title keeps two lines on a narrow phone. */
const BESIDE_TITLE = 112;

/** Whether the scene shows behind the title when the content leaves room for it. */
export function standsBehindTitle(
  picture: ScreenPicture,
  layout: ScreenLayout,
): boolean {
  return (
    picture.inColumn.kind === 'sceneBehindTitle' &&
    layout.reservesSceneBehindTitle
  );
}

/**
 * The space a title keeps free at its end.
 *
 * It does not depend on whether the scene fits, because the title would otherwise wrap differently and change the answer.
 */
export function titleEnd(picture: ScreenPicture, layout: ScreenLayout): number {
  return standsBehindTitle(picture, layout) ? BESIDE_TITLE : 0;
}

/** An illustration above the title of a short phone leaves less room for the words. */
export function titleStyle(
  { inColumn }: ScreenPicture,
  layout: ScreenLayout,
): TextStyleToken {
  const isUnderIllustration =
    inColumn.kind === 'illustration' && inColumn.placement === 'aboveTitle';
  const isShortPhone =
    layout.arrangement === 'shortColumn' && layout.titleStyle === 'screenTitle';
  return isUnderIllustration && isShortPhone
    ? 'screenTitleSmall'
    : layout.titleStyle;
}
