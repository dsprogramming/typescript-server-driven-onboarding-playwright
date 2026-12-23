/** The themes the page can show: the one of the system, or one of the two whatever the system says. */
export type KitTheme = 'system' | 'light' | 'dark';

/** The identifiers of the parts of the design kit page, shared with its browser tests. */
export const DesignKitID = {
  scenes: 'designKit.scenes',
  colors: 'designKit.colors',
  typography: 'designKit.typography',
  measures: 'designKit.measures',
  icons: 'designKit.icons',
  illustrations: 'designKit.illustrations',
  buttons: 'designKit.buttons',
  narrowButtons: 'designKit.narrowButtons',
  singleChoice: 'designKit.singleChoice',
  multipleChoice: 'designKit.multipleChoice',
  fields: 'designKit.fields',
  cards: 'designKit.cards',
  theme: (theme: KitTheme): string => `designKit.theme.${theme}`,
  scene: (name: string): string => `designKit.scene.${name}`,
  option: (group: 'single' | 'multiple', index: number): string =>
    `designKit.${group}.option.${String(index)}`,
} as const;
