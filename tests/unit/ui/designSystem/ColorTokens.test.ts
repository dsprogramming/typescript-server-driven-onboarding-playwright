import { describe, expect, it } from 'vitest';
import {
  color,
  type ColorToken,
} from '../../../../src/ui/design-system/tokens/tokens';
import { contrastRatio } from './contrastRatio';

/** Section 2 of the iOS `DESIGN-SYSTEM.md`, typed again so a slip in the tokens cannot repeat itself here. */
const specification: readonly (readonly [ColorToken, string, string])[] = [
  ['background', '#E9F5F3', '#0D2422'],
  ['card', '#FFFFFF', '#17332F'],
  ['selectionBorder', '#0B6E69', '#7FDCCB'],
  ['textPrimary', '#12302E', '#EAF7F4'],
  ['textSecondary', '#456462', '#A5C2BE'],
  ['placeholder', '#5E7977', '#8FAFAA'],
  ['iconBackground', '#FFE3D8', '#4A2B21'],
  ['icon', '#B23A14', '#FFB59C'],
  ['iconBackgroundSelected', '#FF8A66', '#FF8A66'],
  ['iconSelected', '#3A1206', '#3A1206'],
  ['radioBorder', '#7B9694', '#7F9F9A'],
  ['accent', '#0B6E69', '#7FDCCB'],
  ['buttonPrimary', '#0B6E69', '#7FDCCB'],
  ['buttonPrimaryText', '#FFFFFF', '#0D2422'],
  ['buttonDisabled', '#CDDFDC', '#1F3B37'],
  ['buttonDisabledText', '#5F7C79', '#7F9F9A'],
  ['highlight', '#0B6E69', '#7FDCCB'],
  ['highlightText', '#FFFFFF', '#0D2422'],
  ['highlightSecondary', '#D5F0EB', '#1F4A44'],
  ['divider', '#E3EEEC', '#26463F'],
  ['sceneSky', '#CFE9E4', '#143431'],
  ['sceneRoad', '#12302E', '#06110F'],
  ['sceneRoadMarking', '#FFFFFF', '#7FDCCB'],
  ['sceneBubble', '#FFFFFF', '#256059'],
  ['launchBackground', '#0B6E69', '#0D2422'],
];

/** Text and the surface it is drawn on. WCAG 1.4.3 exempts disabled controls, so they are left out. */
const textPairs: readonly (readonly [ColorToken, ColorToken])[] = [
  ['textPrimary', 'background'],
  ['textPrimary', 'card'],
  ['textSecondary', 'background'],
  ['textSecondary', 'card'],
  ['textPrimary', 'sceneSky'],
  ['textSecondary', 'sceneSky'],
  ['placeholder', 'card'],
  ['icon', 'background'],
  ['buttonPrimaryText', 'buttonPrimary'],
  ['highlightText', 'highlight'],
  ['highlightSecondary', 'highlight'],
];

/** Icons, borders, and marks, with the surface that has to set them off. */
const graphicPairs: readonly (readonly [ColorToken, ColorToken])[] = [
  ['icon', 'iconBackground'],
  ['icon', 'sceneBubble'],
  ['iconSelected', 'iconBackgroundSelected'],
  ['radioBorder', 'card'],
  ['selectionBorder', 'card'],
  ['selectionBorder', 'background'],
  ['selectionBorder', 'sceneSky'],
  ['accent', 'card'],
  ['textPrimary', 'sceneBubble'],
];

describe('Color tokens', () => {
  it.each(specification)(
    '%s matches the design in light and dark',
    (token, light, dark) => {
      expect(color[token]).toEqual({ light, dark });
    },
  );

  it('names exactly the colors of the design', () => {
    expect(Object.keys(color)).toEqual(specification.map(([token]) => token));
  });

  it.each(textPairs)(
    '%s on %s keeps the 4.5:1 of text in both appearances',
    (text, surface) => {
      expect(
        contrastRatio(color[text].light, color[surface].light),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(color[text].dark, color[surface].dark),
      ).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each(graphicPairs)(
    '%s on %s keeps the 3:1 of graphics in both appearances',
    (graphic, surface) => {
      expect(
        contrastRatio(color[graphic].light, color[surface].light),
      ).toBeGreaterThanOrEqual(3);
      expect(
        contrastRatio(color[graphic].dark, color[surface].dark),
      ).toBeGreaterThanOrEqual(3);
    },
  );
});
