import { illustrationElement } from '../design-system/artwork/illustrationElement';
import type { Illustration } from '../design-system/artwork/Illustration';
import { backButton } from '../design-system/components/BackButton';
import { decoration, element } from '../design-system/element';
import { belowBack, coveredEdges } from '../design-system/layout/coveredEdges';
import {
  ScreenLayout,
  type EdgeInsets,
  type WindowSize,
} from '../design-system/layout/ScreenLayout';
import { scene } from '../design-system/scene/Scene';
import { documentTextSize, typeset } from '../design-system/typeset';
import type { OnboardingScreen } from './OnboardingScreen';
import {
  layoutStyles,
  placeStyles,
  titleColumnHeight,
  type Styles,
} from './planStyles';
import type { ScreenPicture } from './ScreenPicture';
import {
  isUnderBack,
  screenPlan,
  type ScreenDensity,
  type ScreenPlan,
  type ShownPicture,
} from './ScreenPlan';

export interface OnboardingScaffoldOptions {
  /** The identifier of the screen, which its heading carries. */
  readonly screen: string;
  readonly title: string;
  readonly subtitle: string;
  readonly picture: ScreenPicture;
  readonly density?: ScreenDensity;
  /** Left out on a screen without a Back control. */
  readonly onBack?: () => void;
  readonly content: HTMLElement;
  readonly buttons: readonly HTMLElement[];
  /** Stays in sight while the focus is inside it, so an on-screen keyboard never hides a field or the message under it. */
  readonly keepsVisible?: HTMLElement;
}

export interface OnboardingScaffold extends OnboardingScreen {
  /** Shows another picture, for a step whose picture follows the answer. */
  setPicture(picture: ScreenPicture): void;
}

const BACK_LABEL = 'Back';

/** Without a control inside, only a tab stop lets a keyboard scroll a part in every browser, and then it needs a name. */
function setTabStop(part: HTMLElement, isStop: boolean, labelledBy: string): void {
  if (isStop) {
    part.tabIndex = 0;
    part.setAttribute('role', 'region');
    part.setAttribute('aria-labelledby', labelledBy);
    return;
  }
  for (const name of ['tabindex', 'role', 'aria-labelledby']) {
    part.removeAttribute(name);
  }
}

const isPinchZoomed = (): boolean =>
  (window.visualViewport?.scale ?? 1) > 1;

const pixels = (value: string): number => Number.parseFloat(value) || 0;

function setStyles(target: HTMLElement, styles: Styles): void {
  for (const [name, value] of Object.entries(styles)) {
    target.style.setProperty(name, value);
  }
}

/** The one picture of a screen: a scene and, where a step has one, an illustration. The plan shows one of them at most. */
class PicturePart {
  readonly element = decoration('screen__picture');
  readonly #scene;
  #illustration: Illustration | null = null;
  #drawing: HTMLElement | null = null;

  constructor(picture: ScreenPicture) {
    this.#scene = scene({ subject: picture.scene, place: 'whole' });
    this.element.append(this.#scene.element);
  }

  setPicture({ scene: subject, inColumn }: ScreenPicture): void {
    this.#scene.setSubject(subject);
    const illustration =
      inColumn.kind === 'illustration' ? inColumn.illustration : null;
    if (illustration === this.#illustration) return;
    this.#illustration = illustration;
    this.#drawing?.remove();
    this.#drawing =
      illustration === null ? null : illustrationElement(illustration);
    if (this.#drawing !== null) this.element.append(this.#drawing);
  }

  show(picture: ShownPicture): void {
    const isDrawing = 'illustration' in picture;
    this.element.hidden = picture.kind === 'none';
    this.#scene.element.hidden = isDrawing;
    if (this.#drawing !== null) this.#drawing.hidden = !isDrawing;
    this.#scene.setPlace(
      picture.kind === 'behindTitle' ? 'behindTitle' : 'whole',
      { showsSun: picture.kind === 'sceneAcrossTop' },
    );
  }
}

/** The layout every step shares: Back, a title, scrolling content, buttons, and a picture where there is room for one. */
class Scaffold implements OnboardingScaffold {
  readonly element: HTMLElement;
  readonly #options: OnboardingScaffoldOptions;
  readonly #pictures: PicturePart;
  readonly #back;
  /** Fills the window and takes the safe area as its padding, so its two boxes tell both. */
  readonly #window = decoration('screen__window');
  readonly #heading: HTMLHeadingElement;
  readonly #header: HTMLElement;
  readonly #column: HTMLElement;
  readonly #content: HTMLElement;
  readonly #flow: HTMLElement;
  readonly #footer: HTMLElement;
  #picture: ScreenPicture;
  #isStarted = false;

  constructor(options: OnboardingScaffoldOptions) {
    this.#options = options;
    this.#picture = options.picture;
    this.#pictures = new PicturePart(options.picture);
    this.#pictures.setPicture(options.picture);
    this.#back =
      options.onBack === undefined
        ? null
        : backButton({ label: BACK_LABEL, onClick: options.onBack });

    this.#heading = element('h1', {
      className: 'screen__title',
      text: options.title,
      testId: options.screen,
      attributes: { id: options.screen, tabindex: '-1' },
    });
    this.#header = element('div', {
      className: 'screen__header',
      children: [
        this.#heading,
        element('p', { className: 'screen__subtitle', text: options.subtitle }),
      ],
    });
    this.#column = element('div', {
      className: 'screen__column',
      children: [this.#header, options.content],
    });
    this.#content = element('div', {
      className: 'screen__content',
      children: [this.#column],
    });
    this.#footer = element('div', {
      className: 'screen__footer',
      children: options.buttons,
    });
    this.#flow = element('div', {
      className: 'screen__flow',
      children: [this.#content, this.#footer],
    });
    this.element = element('main', {
      className: 'screen',
      children: [
        this.#window,
        this.#pictures.element,
        ...(this.#back === null ? [] : [this.#back.element]),
        this.#flow,
      ],
    });
  }

  setPicture(picture: ScreenPicture): void {
    this.#picture = picture;
    this.#pictures.setPicture(picture);
    if (this.#isStarted) this.#place();
  }

  start(signal: AbortSignal): void {
    const update = (): void => {
      this.#place();
      this.#revealFocus();
    };
    // The window reports a new size or safe area; the other two report new words or a new text size.
    const observer = new ResizeObserver(update);
    for (const part of [this.#window, this.#column, this.#footer]) {
      observer.observe(part);
    }
    signal.addEventListener('abort', () => {
      observer.disconnect();
      this.#isStarted = false;
    });
    for (const event of ['resize', 'scroll'] as const) {
      window.visualViewport?.addEventListener(event, update, { signal });
    }

    // Firefox leaves a control half covered when a part of it is already in view.
    this.element.addEventListener('focusin', () => {
      this.#revealFocus();
    });

    this.#isStarted = true;
    this.#place();
  }

  /** Measures, makes the plan, and applies it at once, so the browser never paints a screen that then moves. */
  #place(): void {
    const { density = 'regular' } = this.#options;
    const { window, edges } = this.#measureWindow();
    const geometry = {
      window,
      insets: this.#back === null ? edges : belowBack(edges),
    };
    const layout = new ScreenLayout(window, documentTextSize());

    this.element.dataset.arrangement = layout.arrangement;
    this.#header.removeAttribute('data-scrolls');
    this.#footer.toggleAttribute(
      'data-side-by-side',
      layout.putsButtonsSideBySide,
    );
    setStyles(
      this.element,
      layoutStyles(layout, geometry, this.#picture, density),
    );
    typeset(this.element);

    const heights = {
      title: this.#heading.getBoundingClientRect().height,
      header: this.#header.getBoundingClientRect().height,
      content: this.#column.getBoundingClientRect().height,
      buttons: this.#footer.getBoundingClientRect().height,
    };
    const plan = screenPlan({
      layout,
      geometry,
      picture: this.#picture,
      density,
      heights,
    });
    setStyles(this.element, placeStyles(plan, geometry, edges, heights));
    this.#pictures.show(plan.picture);
    this.#back?.setOverScene(isUnderBack(plan.picture));
    this.#setButtons(plan);
    this.#setHeader(
      layout.arrangement === 'split' &&
        heights.header > titleColumnHeight(plan, geometry),
    );
  }

  #measureWindow(): { window: WindowSize; edges: EdgeInsets } {
    const { width, height } = this.#window.getBoundingClientRect();
    const padding = getComputedStyle(this.#window);
    const safeArea = {
      top: pixels(padding.paddingBlockStart),
      end: pixels(padding.paddingInlineEnd),
      bottom: pixels(padding.paddingBlockEnd),
      start: pixels(padding.paddingInlineStart),
    };
    const size = { width, height };
    return {
      window: size,
      edges: coveredEdges(size, safeArea, window.visualViewport),
    };
  }

  /** The content scrolls alone or together with the buttons, and keeps its place when that changes. */
  #setButtons({ buttons }: ScreenPlan): void {
    const { dataset } = this.element;
    if (dataset.buttons !== buttons) {
      const scrolled = this.#content.scrollTop + this.#flow.scrollTop;
      dataset.buttons = buttons;
      this.#content.scrollTop = scrolled;
      this.#flow.scrollTop = scrolled;
    }
    setTabStop(
      this.#content,
      this.#content.scrollHeight > this.#content.clientHeight + 1 &&
        this.#options.content.querySelector('input') === null,
      this.#options.screen,
    );
  }

  /** Beside a picture a title in large text may be higher than its half, and then it scrolls on its own. */
  #setHeader(scrolls: boolean): void {
    this.#header.toggleAttribute('data-scrolls', scrolls);
    setTabStop(this.#header, scrolls, this.#options.screen);
  }

  /** Brings the whole control in focus into view, or the whole field with its label and error. */
  #revealFocus(): void {
    const { content, keepsVisible } = this.#options;
    const focused = document.activeElement;
    if (focused === null || !content.contains(focused)) return;
    // A tap already shows what it touches, and a person who has zoomed in with two fingers moves the page alone.
    if (!focused.matches(':focus-visible') || isPinchZoomed()) return;
    const shown = keepsVisible?.contains(focused) === true ? keepsVisible : focused;
    shown.scrollIntoView({ block: 'nearest' });
  }
}

export function onboardingScaffold(
  options: OnboardingScaffoldOptions,
): OnboardingScaffold {
  return new Scaffold(options);
}
