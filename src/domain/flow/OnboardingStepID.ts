declare const onboardingStepIdBrand: unique symbol;

export type OnboardingStepID = string & {
  readonly [onboardingStepIdBrand]: 'OnboardingStepID';
};

export function onboardingStepID(rawValue: string): OnboardingStepID {
  return rawValue as OnboardingStepID;
}
