import { backPlace } from '../design-system/layout/coveredEdges';
import {
  safeHeight,
  type EdgeInsets,
  type ScreenGeometry,
  type ScreenLayout,
} from '../design-system/layout/ScreenLayout';
import { spacing, type TextStyleToken } from '../design-system/tokens/tokens';
import {
  descriptionToContent,
  type ScreenDensity,
  type ScreenHeights,
  type ScreenPlan,
  type ShownPicture,
} from './ScreenPlan';
import { titleEnd, titleStyle, type ScreenPicture } from './ScreenPicture';

/** Custom properties that `scaffold.css` reads. A test checks that it reads no other. */
export type Styles = Readonly<Record<`--${string}`, string>>;

export interface Box {
  readonly top: number;
  readonly height: number;
}

/** From the last line of the title to the lower edge of the road under it. The title moves up by it, so the scene never moves the content. */
const ROAD_UNDER_TITLE = 14;

const px = (value: number): string => `${String(value)}px`;
const font = (style: TextStyleToken): string => `var(--text-${style})`;

/** Everything that decides how the words wrap, so it has to be in place before anything is measured. */
export function layoutStyles(
  layout: ScreenLayout,
  geometry: ScreenGeometry,
  picture: ScreenPicture,
  density: ScreenDensity,
): Styles {
  const column = layout.contentColumn(geometry);
  const title = layout.titleColumn(geometry);
  const style = titleStyle(picture, layout);
  const flowStart =
    layout.arrangement === 'split' ? geometry.window.width / 2 : 0;
  return {
    '--title-font': font(style),
    '--title-tracking': `var(--tracking-${style})`,
    '--title-end': px(titleEnd(picture, layout)),
    '--title-column-start': px(title.start),
    '--title-column-width': px(title.width),
    '--description-font': font(layout.descriptionStyle),
    '--description-to-content': px(descriptionToContent(density)),
    '--flow-start': px(flowStart),
    '--column-start': px(column.start - flowStart),
    '--column-width': px(column.width),
  };
}

/** The part of the window for the content and the buttons: below the bars, or below a picture across the top. */
export function flowBox(plan: ScreenPlan, geometry: ScreenGeometry): Box {
  const { picture } = plan;
  const { insets } = geometry;
  const across =
    picture.kind === 'sceneAcrossTop' ||
    picture.kind === 'illustrationAcrossTop'
      ? Math.max(0, picture.height - insets.top)
      : 0;
  return {
    top: insets.top + across,
    height: Math.max(0, safeHeight(geometry) - across),
  };
}

/** Where the one picture stands, measured from the top of the window. */
export function pictureBox(
  plan: ScreenPlan,
  geometry: ScreenGeometry,
  heights: ScreenHeights & { readonly title: number },
): Box {
  const { picture } = plan;
  switch (picture.kind) {
    case 'none':
      return { top: 0, height: 0 };
    case 'besideControls':
      return { top: 0, height: geometry.window.height };
    case 'behindTitle':
      return {
        top: 0,
        height: geometry.insets.top + plan.contentTop + heights.title,
      };
    case 'sceneAcrossTop':
    case 'illustrationAcrossTop':
      return { top: 0, height: picture.height };
    case 'aboveTitle':
      return { top: geometry.insets.top, height: picture.height };
    case 'aboveButtons': {
      const flow = flowBox(plan, geometry);
      const below =
        picture.bottom +
        plan.contentToButtons +
        heights.buttons +
        plan.buttonsToSafeArea;
      return {
        top: flow.top + flow.height - below - picture.height,
        height: picture.height,
      };
    }
  }
}

/** The height a title beside a picture has before it scrolls. */
export function titleColumnHeight(
  plan: ScreenPlan,
  geometry: ScreenGeometry,
): number {
  return Math.max(
    0,
    safeHeight(geometry) - plan.titleTop - spacing.screenEdge,
  );
}

/** The content starts below an illustration above it, which only shows while nothing scrolls. */
const heightInContent = (picture: ShownPicture): number =>
  picture.kind === 'aboveTitle' ? picture.height : 0;

/** Where everything stands once the plan is made. Nothing here changes how the words wrap. */
export function placeStyles(
  plan: ScreenPlan,
  geometry: ScreenGeometry,
  edges: EdgeInsets,
  heights: ScreenHeights & { readonly title: number },
): Styles {
  const flow = flowBox(plan, geometry);
  const picture = pictureBox(plan, geometry, heights);
  return {
    '--flow-top': px(flow.top),
    '--flow-height': px(flow.height),
    '--content-top': px(heightInContent(plan.picture) + plan.contentTop),
    '--content-to-buttons': px(plan.contentToButtons),
    '--buttons-to-safe-area': px(plan.buttonsToSafeArea),
    '--title-column-top': px(geometry.insets.top + plan.titleTop),
    '--title-column-height': px(titleColumnHeight(plan, geometry)),
    '--title-shift': px(
      plan.picture.kind === 'behindTitle' ? -ROAD_UNDER_TITLE : 0,
    ),
    '--picture-top': px(picture.top),
    '--picture-height': px(picture.height),
    '--picture-width': px(
      plan.picture.kind === 'besideControls'
        ? geometry.window.width / 2
        : geometry.window.width,
    ),
    '--back-start': px(edges.start + backPlace.start),
    '--back-top': px(edges.top + backPlace.top),
    // The sun of a scene stays clear of the bars.
    '--scene-inset-top': px(edges.top),
    '--scene-inset-end': px(edges.end),
  };
}
