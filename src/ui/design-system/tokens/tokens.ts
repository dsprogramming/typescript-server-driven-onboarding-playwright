/**
 * Every value of design 5.0, under the names the design gives them.
 *
 * This file is the only source. `npm run generate:tokens` writes `tokens.css` from it, and a unit test fails when the two differ.
 * Numbers are CSS pixels at the default text size.
 */

type HexColor = `#${string}`;

export interface ColorPair {
  readonly light: HexColor;
  readonly dark: HexColor;
}

export interface TextStyle {
  readonly fontSize: number;
  readonly lineHeight: number;
  readonly weight: 400 | 700 | 800;
  readonly tracking: number;
}

export const color = {
  background: { light: '#E9F5F3', dark: '#0D2422' },
  card: { light: '#FFFFFF', dark: '#17332F' },
  selectionBorder: { light: '#0B6E69', dark: '#7FDCCB' },
  textPrimary: { light: '#12302E', dark: '#EAF7F4' },
  textSecondary: { light: '#456462', dark: '#A5C2BE' },
  placeholder: { light: '#5E7977', dark: '#8FAFAA' },
  iconBackground: { light: '#FFE3D8', dark: '#4A2B21' },
  icon: { light: '#B23A14', dark: '#FFB59C' },
  iconBackgroundSelected: { light: '#FF8A66', dark: '#FF8A66' },
  iconSelected: { light: '#3A1206', dark: '#3A1206' },
  radioBorder: { light: '#7B9694', dark: '#7F9F9A' },
  accent: { light: '#0B6E69', dark: '#7FDCCB' },
  buttonPrimary: { light: '#0B6E69', dark: '#7FDCCB' },
  buttonPrimaryText: { light: '#FFFFFF', dark: '#0D2422' },
  buttonDisabled: { light: '#CDDFDC', dark: '#1F3B37' },
  buttonDisabledText: { light: '#5F7C79', dark: '#7F9F9A' },
  highlight: { light: '#0B6E69', dark: '#7FDCCB' },
  highlightText: { light: '#FFFFFF', dark: '#0D2422' },
  highlightSecondary: { light: '#D5F0EB', dark: '#1F4A44' },
  divider: { light: '#E3EEEC', dark: '#26463F' },
  sceneSky: { light: '#CFE9E4', dark: '#143431' },
  sceneRoad: { light: '#12302E', dark: '#06110F' },
  sceneRoadMarking: { light: '#FFFFFF', dark: '#7FDCCB' },
  /** The circle behind an icon in the sky, and behind Back over a scene. */
  sceneBubble: { light: '#FFFFFF', dark: '#256059' },
  /** The background of the site icon. */
  launchBackground: { light: '#0B6E69', dark: '#0D2422' },
} as const satisfies Record<string, ColorPair>;

export type ColorToken = keyof typeof color;

export const textStyle = {
  screenTitle: { fontSize: 34, lineHeight: 40, weight: 800, tracking: -0.4 },
  screenTitleSmall: { fontSize: 30, lineHeight: 36, weight: 800, tracking: -0.4 },
  screenTitleMedium: { fontSize: 36, lineHeight: 42, weight: 800, tracking: -0.4 },
  screenTitleLarge: { fontSize: 44, lineHeight: 52, weight: 800, tracking: -0.4 },
  screenTitleExtraLarge: { fontSize: 46, lineHeight: 54, weight: 800, tracking: -0.4 },
  description: { fontSize: 18, lineHeight: 25, weight: 400, tracking: 0 },
  descriptionLarge: { fontSize: 20, lineHeight: 28, weight: 400, tracking: 0 },
  cardLabel: { fontSize: 20, lineHeight: 26, weight: 700, tracking: 0 },
  button: { fontSize: 19, lineHeight: 24, weight: 700, tracking: 0 },
  bigNumber: { fontSize: 38, lineHeight: 48, weight: 800, tracking: -0.6 },
  inputValue: { fontSize: 28, lineHeight: 34, weight: 800, tracking: 0 },
  rowValue: { fontSize: 17, lineHeight: 22, weight: 700, tracking: 0 },
  rowLabel: { fontSize: 17, lineHeight: 22, weight: 400, tracking: 0 },
  cardCaption: { fontSize: 15, lineHeight: 20, weight: 400, tracking: 0 },
  note: { fontSize: 14, lineHeight: 19, weight: 400, tracking: 0 },
  smallLabel: { fontSize: 14, lineHeight: 19, weight: 700, tracking: 0 },
} as const satisfies Record<string, TextStyle>;

export type TextStyleToken = keyof typeof textStyle;

export const spacing = {
  screenEdge: 24,
  /** Between Back, or a picture across the top, and the title. */
  titleTop: 24,
  illustrationToTitle: 14,
  /** The same distance on the plan, which has the most content to fit. */
  titleTopCompact: 18,
  titleToDescription: 8,
  descriptionToContent: 24,
  /** The same distance on the screens that show an information card. */
  descriptionToContentCompact: 16,
  betweenCards: 14,
  betweenSections: 12,
  betweenButtons: 12,
  contentToButtonsBesidePicture: 24,
  /** The least distance on both sides of the line that divides a split screen. */
  besideFold: 36,
  contentToButtons: 12,
  buttonsToSafeArea: 16,
  illustrationToButtons: 24,
  /** The least free space that keeps an illustration from touching the content. */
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
} as const satisfies Record<string, number>;

export const radius = {
  card: 28,
  button: 30,
} as const satisfies Record<string, number>;

/** Heights are minimums, so a control grows with its text. */
export const size = {
  minimumTouchTarget: 44,
  button: 60,
  selectionCard: 92,
  highlightCard: 112,
  featureRow: 60,
  summaryRow: 50,
  selectionMark: 26,
  /** The design leaves Back to the system bar of iOS, so this is the grid its icon is drawn on. */
  backIcon: 24,
  /** The design names the parts of the loading screen and gives them no size. */
  spinner: 34,
  spinnerLine: 3,
  selectionBorder: 2,
  divider: 1,
} as const satisfies Record<string, number>;

export const iconCircle = {
  large: { diameter: 60, icon: 34 },
  medium: { diameter: 44, icon: 26 },
  small: { diameter: 34, icon: 21 },
} as const satisfies Record<
  string,
  { readonly diameter: number; readonly icon: number }
>;

export type IconCircleSize = keyof typeof iconCircle;

export const motion = {
  selectionSeconds: 0.15,
  pressedOpacity: 0.8,
  spinSeconds: 0.8,
  stepSeconds: 0.2,
} as const satisfies Record<string, number>;

/** The keyboard focus ring. The design leaves it to the platform, and the web has to draw its own. */
export const focusRing = {
  width: 3,
  gap: 2,
} as const satisfies Record<string, number>;

/** The numbers of a scene drawn in an area of 390 x 314. A larger or a smaller area multiplies all of them. */
export const scene = {
  width: 390,
  height: 314,
  sunInset: 36,
  road: 64,
  roadMarking: 4,
  /** The length of a dash, and of the gap after it. */
  roadDash: 36,
  /** How much larger the town is when nothing stands in front of it. */
  townAlone: 1.35,
  bubble: 64,
  bubbleIcon: 36,
  bubbleArcWidth: 118,
  bubbleArcHeight: 62,
} as const satisfies Record<string, number>;

/** The fixed sizes of the low scene behind a title. */
export const sceneBehindTitle = {
  /** What multiplies the numbers of a scene. */
  unit: 0.5,
  road: 10,
  /** The strip that has the subject in its middle, and its distance from the end edge. */
  subject: 150,
  subjectEnd: 8,
  townOpacity: 0.45,
} as const satisfies Record<string, number>;
