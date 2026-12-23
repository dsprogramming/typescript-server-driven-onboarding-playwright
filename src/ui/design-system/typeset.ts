/**
 * The two answers CSS cannot give: how large the person made the text, and whether a label fits its lines.
 *
 * Decision D27 records the limits of the text sizes.
 */
export type TextSize = 'default' | 'larger' | 'accessibility';

/** The text size a browser starts with. */
const DEFAULT_ROOT_FONT_SIZE = 16;
const ACCESSIBILITY_SCALE = 1.5;

export function textSizeOf(rootFontSize: number): TextSize {
  const scale = rootFontSize / DEFAULT_ROOT_FONT_SIZE;
  if (scale >= ACCESSIBILITY_SCALE) return 'accessibility';
  return scale > 1 ? 'larger' : 'default';
}

export interface FitRule {
  readonly lines: number;
  readonly minimumPercent: number;
}

const STEP_PERCENT = 5;

/** The largest size, in percent, at which a label fits, or `null` when it has to wrap freely. */
export function fittingPercent(
  minimumPercent: number,
  fits: (percent: number) => boolean,
): number | null {
  for (let percent = 100; percent >= minimumPercent; percent -= STEP_PERCENT) {
    if (fits(percent)) return percent;
  }
  return null;
}

const fitRules = new WeakMap<HTMLElement, FitRule>();
const FITTED_CLASS = 'fitted-label';
const SCALE_PROPERTY = '--fitted-scale';
const WRAPS_ATTRIBUTE = 'data-wraps';

/** Marks a label that shrinks a little before it wraps. `typeset` does the work once the label is in the document. */
export function fitted<Label extends HTMLElement>(
  label: Label,
  rule: FitRule,
): Label {
  label.classList.add(FITTED_CLASS);
  fitRules.set(label, rule);
  return label;
}

function fit(label: HTMLElement, rule: FitRule, textSize: TextSize): void {
  const setPercent = (percent: number): void => {
    label.style.setProperty(SCALE_PROPERTY, String(percent / 100));
  };
  label.removeAttribute(WRAPS_ATTRIBUTE);
  setPercent(100);
  if (textSize !== 'accessibility') {
    const lineHeight = Number.parseFloat(getComputedStyle(label).lineHeight);
    const percent = fittingPercent(rule.minimumPercent, (candidate) => {
      setPercent(candidate);
      return (
        label.scrollWidth <= label.clientWidth &&
        Math.round(label.clientHeight / lineHeight) <= rule.lines
      );
    });
    if (percent !== null) return;
    setPercent(rule.minimumPercent);
  }
  label.toggleAttribute(WRAPS_ATTRIBUTE, true);
}

/** The text size the person chose in the browser, read from the document. */
export function documentTextSize(): TextSize {
  return textSizeOf(
    Number.parseFloat(getComputedStyle(document.documentElement).fontSize),
  );
}

/** Records the text size on the document and fits every label under `root`. It reads and writes layout at once, so nothing is painted in between. */
export function typeset(root: ParentNode): void {
  const textSize = documentTextSize();
  document.documentElement.dataset.textSize = textSize;
  for (const label of root.querySelectorAll<HTMLElement>(`.${FITTED_CLASS}`)) {
    const rule = fitRules.get(label);
    if (rule !== undefined) fit(label, rule, textSize);
  }
}

/**
 * Typesets `root` now and again whenever the window, the text size, or the font changes.
 *
 * A probe as wide as its own text size reports a new text size, because no event does.
 */
export function keepTypeset(root: HTMLElement, signal?: AbortSignal): void {
  const update = (): void => {
    typeset(root);
  };
  const probe = document.createElement('span');
  probe.className = 'text-size-probe';
  probe.setAttribute('aria-hidden', 'true');
  root.append(probe);
  const observer = new ResizeObserver(update);
  observer.observe(probe);

  const listener = signal === undefined ? {} : { signal };
  window.addEventListener('resize', update, listener);
  document.fonts.addEventListener('loadingdone', update, listener);
  signal?.addEventListener('abort', () => {
    observer.disconnect();
    probe.remove();
  });
  update();
}
