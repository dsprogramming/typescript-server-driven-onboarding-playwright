import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Illustration } from '../../../../src/ui/design-system/artwork/Illustration';
import {
  belowBack,
} from '../../../../src/ui/design-system/layout/coveredEdges';
import {
  NO_INSETS,
  ScreenLayout,
} from '../../../../src/ui/design-system/layout/ScreenLayout';
import { SceneSubject } from '../../../../src/ui/design-system/scene/SceneSubject';
import {
  layoutStyles,
  placeStyles,
  type Styles,
} from '../../../../src/ui/scaffold/planStyles';
import type { ScreenPicture } from '../../../../src/ui/scaffold/ScreenPicture';
import {
  screenPlan,
  type ScreenHeights,
} from '../../../../src/ui/scaffold/ScreenPlan';

interface Situation {
  readonly width: number;
  readonly height: number;
  readonly picture: ScreenPicture;
  readonly heights?: ScreenHeights;
  readonly hasBack?: boolean;
}

/** Everything the scaffold writes for a screen with a bar of 20 at the top and 34 at the bottom. */
function styles(situation: Situation): Styles {
  const window = { width: situation.width, height: situation.height };
  const edges = { ...NO_INSETS, top: 20, bottom: 34 };
  const geometry = {
    window,
    insets: situation.hasBack === false ? edges : belowBack(edges),
  };
  const layout = new ScreenLayout(window, 'default');
  const heights = {
    title: 80,
    ...(situation.heights ?? { content: 300, buttons: 60 }),
  };
  const { picture } = situation;
  const plan = screenPlan({ layout, geometry, picture, density: 'regular', heights });
  return {
    ...layoutStyles(layout, geometry, picture, 'regular'),
    ...placeStyles(plan, geometry, edges, heights),
  };
}

const drawn = (
  illustration: Illustration,
  placement: 'acrossTop' | 'aboveTitle' | 'aboveButtons',
): ScreenPicture => ({
  scene: SceneSubject.town,
  inColumn: { kind: 'illustration', illustration, placement },
});
const behindTitle: ScreenPicture = {
  scene: SceneSubject.car,
  inColumn: { kind: 'sceneBehindTitle' },
};
const phone = { width: 390, height: 844 };

describe('Plan styles', () => {
  it('stand the content and the buttons between Back and the lower safe edge', () => {
    expect(styles({ ...phone, picture: behindTitle })).toMatchObject({
      '--back-top': '22px',
      '--back-start': '16px',
      '--flow-start': '0px',
      '--flow-top': '66px',
      '--flow-height': '744px',
      '--column-start': '24px',
      '--column-width': '342px',
      '--content-top': '24px',
      '--content-to-buttons': '12px',
      '--buttons-to-safe-area': '16px',
    });
  });

  it('end a scene behind the title at the last line, and move the title up from the road', () => {
    expect(styles({ ...phone, picture: behindTitle })).toMatchObject({
      '--picture-top': '0px',
      // 66 of the inset, 24, and the 80 of the title.
      '--picture-height': '170px',
      '--picture-width': '390px',
      '--title-end': '112px',
      '--title-shift': '-14px',
    });
  });

  it('start the content under a picture across the top', () => {
    expect(
      styles({ ...phone, picture: drawn(Illustration.welcome, 'acrossTop'), hasBack: false }),
    ).toMatchObject({
      '--picture-height': '300px',
      '--flow-top': '300px',
      '--flow-height': '510px',
      '--content-top': '24px',
      '--title-shift': '0px',
    });
  });

  it('start the title 14 under a picture above it', () => {
    expect(
      styles({ ...phone, picture: drawn(Illustration.ready, 'aboveTitle'), hasBack: false }),
    ).toMatchObject({
      '--picture-top': '20px',
      '--picture-height': '230px',
      '--flow-top': '20px',
      '--content-top': '244px',
    });
  });

  it('stand a picture 24 above the buttons', () => {
    // 844 - 34 - 16 - 60 is where the buttons begin, and the picture is 150 high.
    expect(
      styles({ ...phone, picture: drawn(Illustration.serviceArea, 'aboveButtons') }),
    ).toMatchObject({ '--picture-top': '560px', '--picture-height': '150px' });
  });

  it('give a split window one half for the title and one for the controls', () => {
    expect(styles({ width: 1210, height: 834, picture: behindTitle })).toMatchObject({
      '--picture-width': '605px',
      '--picture-height': '834px',
      '--title-column-start': '56px',
      '--title-column-width': '513px',
      '--title-column-top': '90px',
      '--flow-start': '605px',
      '--column-start': '82.5px',
      '--column-width': '440px',
      '--title-end': '0px',
      '--title-font': 'var(--text-screenTitleExtraLarge)',
      '--title-tracking': 'var(--tracking-screenTitleExtraLarge)',
      '--description-font': 'var(--text-descriptionLarge)',
    });
  });

  it('start the content of a stacked window under its scene', () => {
    // The scene takes at most 39% of 1210.
    expect(styles({ width: 834, height: 1210, picture: behindTitle })).toMatchObject({
      '--picture-height': '471.90000000000003px',
      '--flow-top': '471.90000000000003px',
      '--buttons-to-safe-area': '48px',
    });
  });

  it('are exactly the properties that the style sheet reads', () => {
    const css = readFileSync('src/ui/scaffold/scaffold.css', 'utf8');
    const tokens = readFileSync('src/ui/design-system/tokens/tokens.css', 'utf8');
    const scene = readFileSync('src/ui/design-system/scene/scene.css', 'utf8');
    const read = new Set(
      Array.from(css.matchAll(/var\((--[\w-]+)/g), ([, name]) => name).filter(
        (name) => name !== '--ring' && !tokens.includes(`${String(name)}:`),
      ),
    );
    for (const name of Object.keys(styles({ ...phone, picture: behindTitle }))) {
      if (name.startsWith('--scene-')) expect(scene).toContain(`var(${name},`);
      else expect(read.delete(name), `${name} is written and never read`).toBe(true);
    }
    expect([...read], 'read and never written').toEqual([]);
  });
});
