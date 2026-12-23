export interface ElementOptions {
  readonly className?: string;
  readonly text?: string;
  readonly testId?: string;
  readonly attributes?: Readonly<Record<string, string>>;
  readonly children?: readonly Node[];
}

/** Creates one element. Text goes in as text, so nothing it holds is ever read as markup. */
export function element<Tag extends keyof HTMLElementTagNameMap>(
  tag: Tag,
  options: ElementOptions = {},
): HTMLElementTagNameMap[Tag] {
  const created = document.createElement(tag);
  if (options.className !== undefined) created.className = options.className;
  if (options.text !== undefined) created.textContent = options.text;
  if (options.testId !== undefined) {
    created.setAttribute('data-testid', options.testId);
  }
  for (const [name, value] of Object.entries(options.attributes ?? {})) {
    created.setAttribute(name, value);
  }
  created.append(...(options.children ?? []));
  return created;
}

/** An element that repeats what the text beside it says, so a screen reader skips it. */
export function decoration(
  className: string,
  children: readonly Node[] = [],
): HTMLSpanElement {
  return element('span', {
    className,
    attributes: { 'aria-hidden': 'true' },
    children,
  });
}
