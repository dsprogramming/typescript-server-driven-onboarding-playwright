/** One drawing of the design. Its size is the one on a screen 390 pixels wide. */
export interface Illustration {
  readonly className: string;
  readonly width: number;
  readonly height: number;
  /** Whether the drawing spans the screen from edge to edge and so scales with its width. */
  readonly isFullWidth?: true;
  /** The empty strip at the top of the drawing, which the content above it may use. */
  readonly emptyTop?: number;
}

export const Illustration = {
  welcome: { className: 'illustration-welcome', width: 390, height: 300, isFullWidth: true },
  serviceArea: { className: 'illustration-service-area', width: 390, height: 150, isFullWidth: true, emptyTop: 40 },
  availability: { className: 'illustration-availability', width: 200, height: 190 },
  /** The file is 200 x 200; the number of the design wins. */
  parcel: { className: 'illustration-parcel', width: 124, height: 124 },
  ready: { className: 'illustration-ready', width: 390, height: 230, isFullWidth: true },
  sceneParcel: { className: 'illustration-scene-parcel', width: 208, height: 152 },
  sceneParcelMoving: { className: 'illustration-scene-parcel-moving', width: 224, height: 152 },
  sceneCar: { className: 'illustration-scene-car', width: 273, height: 154 },
  sceneReady: { className: 'illustration-scene-ready', width: 390, height: 204 },
  sceneSkyline: { className: 'illustration-scene-skyline', width: 390, height: 116 },
  sceneSky: { className: 'illustration-scene-sky', width: 180, height: 80 },
} as const satisfies Record<string, Illustration>;

/** The height a drawing takes on a screen of the given width. */
export function heightAt(illustration: Illustration, screenWidth: number): number {
  return illustration.isFullWidth === true
    ? (illustration.height * screenWidth) / illustration.width
    : illustration.height;
}

/** The height of the empty strip at the top of a drawing on a screen of the given width. */
export function emptyTopAt(illustration: Illustration, screenWidth: number): number {
  return ((illustration.emptyTop ?? 0) * screenWidth) / illustration.width;
}
