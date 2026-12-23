import { AccessibilityID } from '../accessibility/AccessibilityID';
import { Icon } from '../design-system/artwork/Icon';
import { Illustration } from '../design-system/artwork/Illustration';
import { primaryButton } from '../design-system/components/ActionButton';
import { featureCard } from '../design-system/components/InfoCard';
import { SceneSubject } from '../design-system/scene/SceneSubject';
import { onboardingScaffold } from '../scaffold/OnboardingScaffold';
import type { OnboardingScreen } from '../scaffold/OnboardingScreen';

export interface WelcomeViewOptions {
  readonly onContinue: () => void;
}

export function welcomeView(options: WelcomeViewOptions): OnboardingScreen {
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
    content: featureCard([
      {
        title: 'A setup driven by a versioned configuration',
        icon: Icon.sliders,
      },
      {
        title: 'No account or personal details required',
        icon: Icon.privacy,
      },
      { title: 'A practical weekly capacity estimate', icon: Icon.map },
    ]),
    buttons: [
      primaryButton({
        title: 'Build my plan',
        testId: AccessibilityID.primaryAction,
        onClick: options.onContinue,
      }),
    ],
  });
}
