export const OnboardingResource = {
  Flow: 'flow',
  Config: 'config',
} as const;

export type OnboardingResource =
  (typeof OnboardingResource)[keyof typeof OnboardingResource];
