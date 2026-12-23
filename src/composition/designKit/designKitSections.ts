import { Icon } from '../../ui/design-system/artwork/Icon';
import { iconElement } from '../../ui/design-system/artwork/iconElement';
import { Illustration } from '../../ui/design-system/artwork/Illustration';
import { illustrationElement } from '../../ui/design-system/artwork/illustrationElement';
import {
  primaryButton,
  secondaryButton,
} from '../../ui/design-system/components/ActionButton';
import { backButton } from '../../ui/design-system/components/BackButton';
import { formField } from '../../ui/design-system/components/FormField';
import { highlightCard } from '../../ui/design-system/components/HighlightCard';
import {
  featureCard,
  summaryCard,
  targetCard,
} from '../../ui/design-system/components/InfoCard';
import { noteText } from '../../ui/design-system/components/NoteText';
import { selectionGroup } from '../../ui/design-system/components/SelectionGroup';
import { scene } from '../../ui/design-system/scene/Scene';
import { SceneSubject } from '../../ui/design-system/scene/SceneSubject';
import { decoration, element } from '../../ui/design-system/element';
import {
  color,
  radius,
  size,
  spacing,
  textStyle,
} from '../../ui/design-system/tokens/tokens';
import { DesignKitID } from './DesignKitID';

const doNothing = (): void => undefined;

function section(
  id: string,
  title: string,
  children: readonly Node[],
  modifier = '',
): HTMLElement {
  const heading = element('h2', { className: 'kit__heading', text: title });
  heading.id = id;
  return element('section', {
    className: `kit__section${modifier}`,
    testId: id,
    attributes: { 'aria-labelledby': id },
    children: [heading, ...children],
  });
}

function sample(name: string, drawing: Node, detail?: string): HTMLElement {
  return element('li', {
    className: 'kit__sample',
    children: [
      drawing,
      element('span', { className: 'kit__name', text: name }),
      ...(detail === undefined
        ? []
        : [element('span', { className: 'kit__detail', text: detail })]),
    ],
  });
}

function samples(children: readonly Node[], modifier = ''): HTMLUListElement {
  return element('ul', {
    className: `kit__samples${modifier}`,
    attributes: { role: 'list' },
    children,
  });
}

function colors(): HTMLElement {
  return section(DesignKitID.colors, 'Colors', [
    samples(
      Object.entries(color).map(([name, pair]) => {
        const swatch = decoration('kit__swatch');
        swatch.style.setProperty('background-color', `var(--color-${name})`);
        return sample(name, swatch, `${pair.light} · ${pair.dark}`);
      }),
    ),
  ]);
}

function typography(): HTMLElement {
  return section(
    DesignKitID.typography,
    'Text styles',
    Object.entries(textStyle).map(([name, style]) => {
      const text = element('p', { className: 'kit__text', text: name });
      text.style.setProperty('font', `var(--text-${name})`);
      text.style.setProperty('letter-spacing', `var(--tracking-${name})`);
      return element('div', {
        children: [
          text,
          element('p', {
            className: 'kit__detail',
            text: `${String(style.fontSize)} / ${String(style.lineHeight)}, weight ${String(style.weight)}`,
          }),
        ],
      });
    }),
  );
}

function measures(): HTMLElement {
  const groups = { space: spacing, radius, size };
  return section(DesignKitID.measures, 'Distances, radii, and sizes', [
    element('dl', {
      className: 'kit__measures',
      children: Object.entries(groups).flatMap(([group, values]) =>
        Object.entries(values).map(([name, value]) => {
          const bar = decoration('kit__bar');
          bar.style.setProperty('width', `var(--${group}-${name})`);
          return element('div', {
            className: 'kit__measure',
            children: [
              element('dt', { text: `${group}-${name}` }),
              element('dd', { children: [bar, document.createTextNode(String(value))] }),
            ],
          });
        }),
      ),
    }),
  ]);
}

function icons(): HTMLElement {
  return section(DesignKitID.icons, 'Icons', [
    samples(
      Object.entries(Icon).map(([name, icon]) =>
        sample(name, iconElement(icon)),
      ),
      ' kit__samples--icons',
    ),
  ]);
}

function illustrations(): HTMLElement {
  return section(
    DesignKitID.illustrations,
    'Illustrations',
    [
      samples(
        Object.entries(Illustration).map(([name, illustration]) =>
          sample(
            name,
            illustrationElement(illustration),
            `${String(illustration.width)} × ${String(illustration.height)}`,
          ),
        ),
        ' kit__samples--illustrations',
      ),
    ],
    ' kit__section--wide',
  );
}

function buttons(): HTMLElement {
  const overScene = backButton({ label: 'Back over a scene', onClick: doNothing });
  overScene.setOverScene(true);
  return section(DesignKitID.buttons, 'Buttons', [
    primaryButton({ title: 'Continue', onClick: doNothing }),
    primaryButton({ title: 'Not available', isEnabled: false, onClick: doNothing }),
    secondaryButton({ title: 'Start over', onClick: doNothing }),
    element('div', {
      className: 'kit__pair',
      testId: DesignKitID.narrowButtons,
      children: [
        primaryButton({ title: 'Finish setup', onClick: doNothing }),
        secondaryButton({ title: 'Change transport', onClick: doNothing }),
      ],
    }),
    element('div', {
      className: 'kit__row',
      children: [
        backButton({ label: 'Back', onClick: doNothing }).element,
        element('span', { className: 'kit__scene', children: [overScene.element] }),
      ],
    }),
  ]);
}

function choices(): HTMLElement[] {
  const option = (
    group: 'single' | 'multiple',
    index: number,
    title: string,
    icon: Icon,
    isSelected = false,
  ) => ({ title, icon, isSelected, testId: DesignKitID.option(group, index) });
  return [
    section(DesignKitID.singleChoice, 'Choice of one', [
      selectionGroup({
        kind: 'single',
        labelledBy: DesignKitID.singleChoice,
        options: [
          option('single', 0, 'Bicycle', Icon.bicycle, true),
          option('single', 1, 'Scooter', Icon.scooter),
          option('single', 2, 'Car', Icon.car),
        ],
        onChange: doNothing,
      }),
    ]),
    section(DesignKitID.multipleChoice, 'Items to confirm', [
      selectionGroup({
        kind: 'multiple',
        labelledBy: DesignKitID.multipleChoice,
        options: [
          option('multiple', 0, 'Insulated delivery bag', Icon.bag, true),
          option('multiple', 1, 'Secure phone mount', Icon.phone),
          option(
            'multiple',
            2,
            'A long label that takes more than one line and keeps every word',
            Icon.document,
          ),
        ],
        onChange: doNothing,
      }),
    ]),
  ];
}

function fields(): HTMLElement {
  const field = (id: string, title: string, initialValue: string) =>
    formField({
      id,
      title,
      icon: Icon.clock,
      placeholder: 'For example, 20',
      initialValue,
      inputMode: 'decimal',
      onInput: doNothing,
    });
  const invalid = field('kit-invalid', 'With an error', '200');
  invalid.setError('Choose between 5 and 60 hours per week.');
  return section(DesignKitID.fields, 'Input', [
    field('kit-empty', 'Empty', '').element,
    field('kit-filled', 'Filled', '20').element,
    invalid.element,
  ]);
}

function cards(): HTMLElement {
  return section(DesignKitID.cards, 'Cards', [
    featureCard([
      { title: 'Compare every transport option', icon: Icon.sliders },
      { title: 'Check your equipment', icon: Icon.check },
      { title: 'Plan your week', icon: Icon.clock },
    ]),
    highlightCard(
      { caption: 'Estimated weekly capacity', value: '48 stops' },
      Illustration.parcel,
    ),
    summaryCard([
      { label: 'Transport', value: 'Bicycle', icon: Icon.bicycle },
      { label: 'Equipment', value: '4 items ready', icon: Icon.bag },
      { label: 'Availability', value: '20 hours / week', icon: Icon.clock },
    ]),
    targetCard({ caption: 'Your weekly target', value: '48 stops' }, [
      { title: 'Bicycle', icon: Icon.bicycle },
      { title: 'Residential area', icon: Icon.house },
      { title: '20 hours / week', icon: Icon.clock },
    ]),
    noteText('This planning estimate is not a guarantee.'),
  ]);
}

function scenes(): HTMLElement {
  const items = [Icon.phone, Icon.helmet, Icon.vest];
  const whole: Readonly<Record<string, SceneSubject>> = {
    movingParcel: SceneSubject.movingParcel,
    parcel: SceneSubject.parcelWith(items),
    vehicle: SceneSubject.car,
    town: SceneSubject.town,
    clock: SceneSubject.clock,
    ready: SceneSubject.ready,
  };
  const drawn = (
    name: string,
    subject: SceneSubject,
    place: 'whole' | 'behindTitle',
  ): HTMLElement => {
    const drawing = scene({ subject, place, showsSun: true }).element;
    drawing.setAttribute('data-testid', DesignKitID.scene(name));
    return sample(name, drawing);
  };
  return section(
    DesignKitID.scenes,
    'Scenes',
    [
      samples(
        [
          ...Object.entries(whole).map(([name, subject]) =>
            drawn(name, subject, 'whole'),
          ),
          drawn('behindTitle', SceneSubject.parcelWith([Icon.bicycle]), 'behindTitle'),
        ],
        ' kit__samples--scenes',
      ),
    ],
    ' kit__section--wide',
  );
}

export function designKitSections(): HTMLElement[] {
  return [
    element('header', {
      className: 'kit__header',
      children: [
        element('h1', { className: 'kit__title', text: 'Design kit' }),
        element('p', {
          className: 'kit__lead',
          text: 'Every token and component of RouteReady, in light and dark with your system.',
        }),
      ],
    }),
    buttons(),
    ...choices(),
    fields(),
    cards(),
    scenes(),
    typography(),
    measures(),
    colors(),
    icons(),
    illustrations(),
  ];
}
