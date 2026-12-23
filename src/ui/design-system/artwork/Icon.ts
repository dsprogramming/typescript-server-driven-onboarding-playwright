/**
 * The icons of the design, as the class that draws each one in the color of the text around it.
 *
 * The prefix keeps the names apart from the identifiers of the configuration, which stay inside `data`.
 */
export const Icon = {
  back: 'icon-back',
  bag: 'icon-bag',
  bicycle: 'icon-bicycle',
  car: 'icon-car',
  check: 'icon-check',
  city: 'icon-city',
  clock: 'icon-clock',
  document: 'icon-document',
  helmet: 'icon-helmet',
  house: 'icon-house',
  map: 'icon-map',
  mix: 'icon-mix',
  phone: 'icon-phone',
  privacy: 'icon-privacy',
  scooter: 'icon-scooter',
  sliders: 'icon-sliders',
  vest: 'icon-vest',
} as const;

export type Icon = (typeof Icon)[keyof typeof Icon];
