import type { OnboardingScreen } from '../scaffold/OnboardingScreen';

export const loadingScreenIdentifier = 'onboarding.screen.loading';

export function loadingView(): OnboardingScreen {
  const main = document.createElement('main');
  main.className = 'loading';
  main.setAttribute('role', 'status');
  main.setAttribute('aria-live', 'polite');
  main.setAttribute('aria-busy', 'true');

  const spinner = document.createElement('div');
  spinner.className = 'spinner';
  spinner.setAttribute('aria-hidden', 'true');

  const text = document.createElement('p');
  text.className = 'loading__text';
  text.textContent = 'Preparing your setup…';

  main.append(spinner, text);
  return {
    element: main,
    start: () => {
      // Nothing here depends on the window.
    },
  };
}
