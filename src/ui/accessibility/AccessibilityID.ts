/**
 * Stable identities for browser automation.
 *
 * They are structural rather than descriptive, and match the iOS accessibility
 * identifiers one for one so a scenario never depends on display copy.
 */
export const AccessibilityID = {
  screen: {
    welcome: 'onboarding.screen.welcome',
    transportMode: 'onboarding.screen.transportMode',
    equipmentReadiness: 'onboarding.screen.equipmentReadiness',
    serviceArea: 'onboarding.screen.serviceArea',
    weeklyHours: 'onboarding.screen.weeklyHours',
    capacitySummary: 'onboarding.screen.capacitySummary',
    setupComplete: 'onboarding.screen.setupComplete',
  },
  primaryAction: 'onboarding.primaryAction',
  secondaryAction: 'onboarding.secondaryAction',
  capacityEstimate: 'onboarding.capacityEstimate',
  optionPrefix: 'onboarding.option.',
  option: (index: number): string =>
    `onboarding.option.${String(index)}`,
} as const;
