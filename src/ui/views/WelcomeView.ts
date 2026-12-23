import { AccessibilityID } from '../accessibility/AccessibilityID';
import { Illustration } from '../design-system/artwork/Illustration';
import { SceneSubject } from '../design-system/scene/SceneSubject';
import { primaryButton } from '../design-system/components/ActionButton';
import { icon, type IconName } from '../design-system/Icon';
import { onboardingScaffold } from '../scaffold/OnboardingScaffold';
import type { OnboardingScreen } from '../scaffold/OnboardingScreen';

export interface WelcomeViewOptions {
  readonly onContinue: () => void;
}

const benefits: readonly {
  readonly icon: IconName;
  readonly text: string;
}[] = [
  {
    icon: 'sliders',
    text: 'A setup driven by a versioned configuration',
  },
  {
    icon: 'personCheck',
    text: 'No account or personal details required',
  },
  {
    icon: 'map',
    text: 'A practical weekly capacity estimate',
  },
];

export function welcomeView(options: WelcomeViewOptions): OnboardingScreen {
  const list = document.createElement('ul');
  list.className = 'benefit-list';

  for (const benefit of benefits) {
    const item = document.createElement('li');
    item.className = 'benefit';

    const glyph = document.createElement('span');
    glyph.className = 'benefit__icon';
    glyph.append(icon(benefit.icon));

    const text = document.createElement('span');
    text.textContent = benefit.text;

    item.append(glyph, text);
    list.append(item);
  }

  const buttons = [
    primaryButton({
      title: 'Build my plan',
      testId: AccessibilityID.primaryAction,
      onClick: options.onContinue,
    }),
  ];

  return onboardingScaffold({
    screen: AccessibilityID.screen.welcome,
    title: 'Plan your delivery week',
    subtitle:
      'Choose how and where you want to work. You can adjust the plan before finishing.',
    picture: {
      scene: SceneSubject.movingParcel,
      inColumn: {
        kind: 'illustration',
        illustration: Illustration.welcome,
        placement: 'acrossTop',
      },
    },
    density: 'compact',
    content: list,
    buttons,
  });
}
