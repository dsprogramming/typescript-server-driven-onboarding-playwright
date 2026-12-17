export interface OnboardingScaffoldOptions {
  readonly screen: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly content: Node;
  readonly footer: Node;
}

/**
 * The shared screen frame: a heading that receives focus, scrollable content, and
 * actions that stay in the document flow so zoom and narrow viewports can reach them.
 */
export function onboardingScaffold(
  options: OnboardingScaffoldOptions,
): HTMLElement {
  const main = document.createElement('main');
  main.className = 'screen';

  const body = document.createElement('div');
  body.className = 'screen__body';

  const header = document.createElement('header');
  header.className = 'screen__header';

  const heading = document.createElement('h1');
  heading.className = 'screen__title';
  heading.id = options.screen;
  heading.tabIndex = -1;
  heading.textContent = options.title;
  heading.setAttribute('data-testid', options.screen);
  header.append(heading);

  if (options.subtitle !== undefined) {
    const subtitle = document.createElement('p');
    subtitle.className = 'screen__subtitle';
    subtitle.textContent = options.subtitle;
    header.append(subtitle);
  }

  const content = document.createElement('div');
  content.className = 'screen__content';
  content.append(options.content);

  body.append(header, content);

  const footer = document.createElement('div');
  footer.className = 'screen__footer';
  footer.append(options.footer);

  main.append(body, footer);
  return main;
}
