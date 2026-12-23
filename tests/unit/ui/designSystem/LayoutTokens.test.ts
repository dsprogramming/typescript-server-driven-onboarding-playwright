import { describe, expect, it } from 'vitest';
import {
  iconCircle,
  motion,
  radius,
  size,
  spacing,
  textStyle,
  type TextStyleToken,
} from '../../../../src/ui/design-system/tokens/tokens';

/** Section 3 of the iOS `DESIGN-SYSTEM.md`: size, line height, weight, and tracking. */
const typography: readonly (readonly [
  TextStyleToken,
  number,
  number,
  number,
  number,
])[] = [
  ['screenTitle', 34, 40, 800, -0.4],
  ['screenTitleSmall', 30, 36, 800, -0.4],
  ['screenTitleMedium', 36, 42, 800, -0.4],
  ['screenTitleLarge', 44, 52, 800, -0.4],
  ['screenTitleExtraLarge', 46, 54, 800, -0.4],
  ['description', 18, 25, 400, 0],
  ['descriptionLarge', 20, 28, 400, 0],
  ['cardLabel', 20, 26, 700, 0],
  ['button', 19, 24, 700, 0],
  ['bigNumber', 38, 48, 800, -0.6],
  ['inputValue', 28, 34, 800, 0],
  ['rowValue', 17, 22, 700, 0],
  ['rowLabel', 17, 22, 400, 0],
  ['cardCaption', 15, 20, 400, 0],
  ['note', 14, 19, 400, 0],
  ['smallLabel', 14, 19, 700, 0],
];

describe('Typography and sizes', () => {
  it.each(typography)(
    '%s matches the design',
    (token, fontSize, lineHeight, weight, tracking) => {
      expect(textStyle[token]).toEqual({
        fontSize,
        lineHeight,
        weight,
        tracking,
      });
    },
  );

  it('names exactly the text styles of the design', () => {
    expect(Object.keys(textStyle)).toEqual(typography.map(([token]) => token));
  });

  it('matches every distance of the design', () => {
    expect(spacing).toEqual({
      screenEdge: 24,
      titleTop: 24,
      illustrationToTitle: 14,
      titleTopCompact: 18,
      titleToDescription: 8,
      descriptionToContent: 24,
      descriptionToContentCompact: 16,
      betweenCards: 14,
      betweenSections: 12,
      betweenButtons: 12,
      contentToButtonsBesidePicture: 24,
      besideFold: 36,
      contentToButtons: 12,
      buttonsToSafeArea: 16,
      illustrationToButtons: 24,
      illustrationClearance: 16,
      iconToLabel: 14,
      iconToLabelCompact: 12,
      cardLeading: 16,
      cardTrailing: 18,
      infoCard: 16,
      highlightCard: 20,
      noteInset: 4,
      labelToField: 6,
      cardRowsVertical: 8,
    });
  });

  it('matches every radius, control size, and icon circle of the design', () => {
    expect(radius).toEqual({ card: 28, button: 30 });
    expect(size).toEqual({
      minimumTouchTarget: 44,
      button: 60,
      selectionCard: 92,
      highlightCard: 112,
      featureRow: 60,
      summaryRow: 50,
      selectionMark: 26,
      backIcon: 24,
      spinner: 34,
      spinnerLine: 3,
      selectionBorder: 2,
      divider: 1,
    });
    expect(iconCircle).toEqual({
      large: { diameter: 60, icon: 34 },
      medium: { diameter: 44, icon: 26 },
      small: { diameter: 34, icon: 21 },
    });
  });

  it('matches the feedback for a selection and a press', () => {
    expect(motion).toEqual({
      selectionSeconds: 0.15,
      pressedOpacity: 0.8,
      spinSeconds: 0.8,
      stepSeconds: 0.2,
    });
  });

  it('makes a button a full capsule at its lowest height', () => {
    expect(radius.button).toBe(size.button / 2);
  });
});
