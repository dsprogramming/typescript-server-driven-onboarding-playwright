import { DesignKitID } from '../../../src/composition/designKit/DesignKitID';
import { expect, test } from '../base/DesignKitTest';
import type { DesignKitPage } from '../pages/DesignKitPage';

/** Everything that has to change together: a color, a drawing, the browser's own controls, and its bar. */
async function appearance(kit: DesignKitPage): Promise<Record<string, unknown>> {
  return kit.page.evaluate((illustrations) => {
    const drawings = document.querySelectorAll(`[data-testid="${illustrations}"] .illustration`);
    return {
      background: getComputedStyle(document.body).backgroundColor,
      drawings: Array.from(drawings, (drawing) => getComputedStyle(drawing).backgroundImage),
      bar: Array.from(document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'))
        .filter((meta) => matchMedia(meta.media).matches)
        .map((meta) => meta.content),
    };
  }, DesignKitID.illustrations);
}

const colorSchemeOf = (kit: DesignKitPage): Promise<string> =>
  kit.page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);

for (const [system, other] of [['light', 'dark'], ['dark', 'light']] as const) {
  test(`a ${system} system can see the whole page in ${other} and return`, async ({ kit }) => {
    await kit.page.emulateMedia({ colorScheme: other });
    const expected = await appearance(kit);
    await kit.page.emulateMedia({ colorScheme: system });
    const own = await appearance(kit);
    expect(own).not.toEqual(expected);
    await expect(kit.theme('system')).toBeChecked();

    await kit.part(DesignKitID.theme(other)).click();
    await expect(kit.theme(other)).toBeChecked();
    expect(await appearance(kit)).toEqual(expected);
    expect(await colorSchemeOf(kit)).toBe(other);

    await kit.part(DesignKitID.theme(system)).click();
    expect(await appearance(kit)).toEqual(own);

    await kit.part(DesignKitID.theme('system')).click();
    expect(await appearance(kit)).toEqual(own);
    expect(await colorSchemeOf(kit)).toBe('light dark');
    // The page follows the system again, also when the system changes later.
    await kit.page.emulateMedia({ colorScheme: other });
    expect(await appearance(kit)).toEqual(expected);
  });
}

test('the theme is a native choice of one, and it stays in view at the end of the page', async ({ kit }) => {
  await expect(kit.page.getByRole('radiogroup', { name: 'Theme' })).toBeVisible();
  await kit.theme('system').focus();
  await kit.page.keyboard.press('ArrowRight');
  await expect(kit.theme('light')).toBeFocused();
  await expect(kit.theme('light')).toBeChecked();

  await kit.part(DesignKitID.illustrations).locator('li').last().scrollIntoViewIfNeeded();
  await expect(kit.part(DesignKitID.theme('dark'))).toBeInViewport({ ratio: 1 });
});
