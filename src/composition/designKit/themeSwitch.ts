import { element } from '../../ui/design-system/element';
import { DesignKitID, type KitTheme } from './DesignKitID';

const titles: Readonly<Record<KitTheme, string>> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};

/** One place that asks the system for its theme: a rule of a style sheet, or a color of the browser's bar. */
interface ThemeQuery {
  readonly scheme: 'light' | 'dark';
  readonly setMedia: (media: string) => void;
}

const queryFor = (scheme: ThemeQuery['scheme']): string =>
  `(prefers-color-scheme: ${scheme})`;

function schemeOf(media: string): ThemeQuery['scheme'] | undefined {
  return (['light', 'dark'] as const).find((scheme) => media === queryFor(scheme));
}

function queriesIn(rules: CSSRuleList): ThemeQuery[] {
  return Array.from(rules).flatMap((rule): ThemeQuery[] => {
    if (!(rule instanceof CSSGroupingRule)) return [];
    const nested = queriesIn(rule.cssRules);
    if (!(rule instanceof CSSMediaRule)) return nested;
    const scheme = schemeOf(rule.media.mediaText);
    if (scheme === undefined) return nested;
    return [{ scheme, setMedia: (media) => { rule.media.mediaText = media; } }];
  });
}

function queriesOfPage(): ThemeQuery[] {
  const bars = Array.from(
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'),
  ).flatMap((meta): ThemeQuery[] => {
    const scheme = schemeOf(meta.media);
    return scheme === undefined
      ? []
      : [{ scheme, setMedia: (media) => { meta.media = media; } }];
  });
  return [
    ...Array.from(document.styleSheets).flatMap((sheet) => queriesIn(sheet.cssRules)),
    ...bars,
  ];
}

/**
 * Shows the page in another theme than the system.
 * It answers the queries that the design system already has, so the design system needs no second way to become dark.
 * It needs the style sheets of the page, and the choice lasts until the page is loaded again.
 */
export function themeSwitch(): HTMLElement {
  const queries = queriesOfPage();
  const show = (theme: KitTheme): void => {
    for (const { scheme, setMedia } of queries) {
      if (theme === 'system') setMedia(queryFor(scheme));
      else setMedia(theme === scheme ? 'all' : 'not all');
    }
    // The controls and the scroll bars that the browser draws follow this property instead of a query.
    const root = document.documentElement.style;
    if (theme === 'system') root.removeProperty('color-scheme');
    else root.setProperty('color-scheme', theme);
  };

  const choices = (Object.keys(titles) as KitTheme[]).map((theme) => {
    const input = element('input', { className: 'kit-theme__input' });
    input.type = 'radio';
    input.name = 'kit-theme';
    input.checked = theme === 'system';
    input.addEventListener('change', () => { show(theme); });
    return element('label', {
      className: 'kit-theme__choice',
      testId: DesignKitID.theme(theme),
      children: [input, element('span', { text: titles[theme] })],
    });
  });

  return element('div', {
    className: 'kit-bar',
    children: [
      element('div', {
        className: 'kit-theme',
        attributes: { role: 'radiogroup', 'aria-label': 'Theme' },
        children: choices,
      }),
    ],
  });
}
