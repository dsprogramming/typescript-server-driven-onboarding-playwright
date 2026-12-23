import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DesignFont } from '../../../../src/ui/design-system/fonts/DesignFont';

function fontThat(load: () => Promise<unknown>) {
  const use = vi.fn();
  return { font: new DesignFont({ load, use }), use };
}

const after = (milliseconds: number) => (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });

describe('Design font', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('is used by the first screen when it arrives in time', async () => {
    const { font, use } = fontThat(after(999));
    const arrival = font.arrival();
    font.useIfLoaded();
    expect(use).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(999);
    await arrival;
    expect(vi.getTimerCount()).toBe(0);
    font.useIfLoaded();
    expect(use).toHaveBeenCalledOnce();
  });

  it('holds the start for one second at most, and then waits for the next screen', async () => {
    const { font, use } = fontThat(after(3000));
    let hasEnded = false;
    void font.arrival().then(() => {
      hasEnded = true;
    });
    await vi.advanceTimersByTimeAsync(999);
    expect(hasEnded).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(hasEnded).toBe(true);
    font.useIfLoaded();
    await vi.advanceTimersByTimeAsync(2000);
    expect(use, 'a font that arrives must not change a visible screen').not.toHaveBeenCalled();
    font.useIfLoaded();
    expect(use).toHaveBeenCalledOnce();
  });

  it('never stops the application when it cannot be loaded', async () => {
    const { font, use } = fontThat(() => Promise.reject(new Error('offline')));
    await expect(font.arrival()).resolves.toBeUndefined();
    font.useIfLoaded();
    expect(use).not.toHaveBeenCalled();
  });
});
