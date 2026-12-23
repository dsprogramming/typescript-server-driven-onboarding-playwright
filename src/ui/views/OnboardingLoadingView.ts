import { loadingScreen } from '../design-system/components/LoadingScreen';
import type { OnboardingScreen } from '../scaffold/OnboardingScreen';

export const loadingScreenIdentifier = 'onboarding.screen.loading';

export function loadingView(): OnboardingScreen {
  return {
    element: loadingScreen('Preparing your setup…'),
    start: () => {
      // Nothing here depends on the window.
    },
  };
}
