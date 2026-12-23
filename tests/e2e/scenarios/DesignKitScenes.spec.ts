import type { Locator } from '@playwright/test';
import { DesignKitID } from '../../../src/composition/designKit/DesignKitID';
import { expect, test } from '../base/DesignKitTest';

interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Gives a scene an exact size, as a screen would, and returns where its parts stand inside it. */
async function placeParts(
  scene: Locator,
  width: number,
  height: number,
): Promise<(selector: string) => Promise<Box[]>> {
  await scene.evaluate(
    (element, area) => {
      if (!(element instanceof HTMLElement)) return;
      element.style.setProperty('width', `${String(area.width)}px`);
      element.style.setProperty('height', `${String(area.height)}px`);
    },
    { width, height },
  );
  return (selector) =>
    scene.evaluate((element, partSelector) => {
      const origin = element.getBoundingClientRect();
      return Array.from(element.querySelectorAll(partSelector), (part) => {
        const box = part.getBoundingClientRect();
        return {
          x: box.x - origin.x,
          y: box.y - origin.y,
          width: box.width,
          height: box.height,
        };
      });
    }, selector);
}

function expectBox(actual: Box | undefined, expected: Box): void {
  // A browser may round a box to a fraction of a pixel.
  for (const side of ['x', 'y', 'width', 'height'] as const) {
    expect(Math.abs((actual?.[side] ?? Number.NaN) - expected[side]), side).toBeLessThan(0.1);
  }
}

/** The smaller of width / 390 and height / 314 is the scale. */
const areas = [
  { name: 'the area of the design', width: 390, height: 314, scale: 1 },
  { name: 'a wide area', width: 1200, height: 314, scale: 1 },
  { name: 'a tall area', width: 585, height: 900, scale: 1.5 },
  { name: 'a low area', width: 390, height: 157, scale: 0.5 },
] as const;

for (const { name, width, height, scale } of areas) {
  test(`every part of a scene stands in its place in ${name}`, async ({ kit }) => {
    const roadTop = height - 64 * scale;

    const vehicle = await placeParts(kit.part(DesignKitID.scene('vehicle')), width, height);
    expectBox((await vehicle('.scene__road'))[0], { x: 0, y: roadTop, width, height: 64 * scale });
    expectBox((await vehicle('.scene__subject'))[0], {
      x: (width - 273 * scale) / 2,
      y: roadTop - 154 * scale,
      width: 273 * scale,
      height: 154 * scale,
    });
    expectBox((await vehicle('.scene__sun'))[0], {
      x: width - (36 + 180) * scale,
      y: 36 * scale,
      width: 180 * scale,
      height: 80 * scale,
    });
    expectBox((await vehicle('.scene__town'))[0], {
      x: 0,
      y: roadTop - 116 * scale,
      width,
      height: 116 * scale,
    });

    const town = await placeParts(kit.part(DesignKitID.scene('town')), width, height);
    expect(await town('.scene__subject')).toEqual([]);
    expect((await town('.scene__town'))[0]?.height).toBeCloseTo(116 * 1.35 * scale, 0);
  });
}

test('the bubbles stand on an arc over the parcel', async ({ kit }) => {
  const parts = await placeParts(kit.part(DesignKitID.scene('parcel')), 390, 314);
  const [first, middle, last] = await parts('.scene__bubble');
  // The parcel is 208 x 152 on a road 64 high, so the middle of its upper edge is at (195, 98).
  const side = Math.cos(Math.PI / 18) * 118;
  const low = 98 - Math.sin(Math.PI / 18) * 62;
  expectBox(first, { x: 195 - side - 32, y: low - 32, width: 64, height: 64 });
  expectBox(middle, { x: 195 - 32, y: 98 - 62 - 32, width: 64, height: 64 });
  expectBox(last, { x: 195 + side - 32, y: low - 32, width: 64, height: 64 });
});

test('a scene behind a title keeps its size and its subject at the end', async ({ kit }) => {
  for (const [width, height] of [[390, 150], [560, 240]] as const) {
    const parts = await placeParts(kit.part(DesignKitID.scene('behindTitle')), width, height);
    expectBox((await parts('.scene__road'))[0], { x: 0, y: height - 10, width, height: 10 });
    // Half of 208 x 152, in the middle of a strip 150 wide that ends 8 before the edge.
    expectBox((await parts('.scene__subject'))[0], {
      x: width - 8 - 75 - 52,
      y: height - 10 - 76,
      width: 104,
      height: 76,
    });
    expect(await parts('.scene__sun')).toEqual([]);
  }
});

test('the sun stays clear of what covers the edges', async ({ kit }) => {
  const scene = kit.part(DesignKitID.scene('vehicle'));
  await scene.evaluate((element) => {
    if (!(element instanceof HTMLElement)) return;
    element.style.setProperty('--scene-inset-top', '59px');
    element.style.setProperty('--scene-inset-end', '70px');
  });
  const parts = await placeParts(scene, 390, 314);
  expectBox((await parts('.scene__sun'))[0], { x: 390 - 70 - 180, y: 59, width: 180, height: 80 });
});
