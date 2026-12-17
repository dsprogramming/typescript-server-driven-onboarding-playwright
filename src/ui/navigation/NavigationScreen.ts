/**
 * A built screen and the identity that history and automation know it by.
 * The content is a DOM node in the browser and an opaque value in unit tests.
 */
export interface NavigationScreen<Content = unknown> {
  readonly identifier: string;
  readonly content: Content;
}
