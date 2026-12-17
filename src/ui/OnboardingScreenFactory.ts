import { StepKind } from '../domain/flow/OnboardingStep';
import { StepOutputKind } from '../domain/flow/StepOutput';
import type {
  OnboardingCompletionScreenBuilder,
  OnboardingScreenBuilder,
} from './OnboardingCoordinator';
import { AccessibilityID } from './accessibility/AccessibilityID';
import type { NavigationScreen } from './navigation/NavigationScreen';
import { capacityInputFromSession } from './presentation/capacityInputFromSession';
import { screenIdentifierForStepKind } from './presentation/screenIdentifierForStepKind';
import { ChoiceViewModel } from './viewModels/ChoiceViewModel';
import { EquipmentReadinessViewModel } from './viewModels/EquipmentReadinessViewModel';
import { WeeklyHoursViewModel } from './viewModels/WeeklyHoursViewModel';
import { capacitySummaryView } from './views/CapacitySummaryView';
import { equipmentReadinessView } from './views/EquipmentReadinessView';
import {
  loadingScreenIdentifier,
  loadingView,
} from './views/OnboardingLoadingView';
import { serviceAreaView } from './views/ServiceAreaView';
import { setupCompleteView } from './views/SetupCompleteView';
import { transportModeView } from './views/TransportModeView';
import { weeklyHoursView } from './views/WeeklyHoursView';
import { welcomeView } from './views/WelcomeView';
import type { OnboardingDependencies } from './OnboardingDependencies';

export class OnboardingScreenFactory {
  readonly #dependencies: OnboardingDependencies;

  constructor(dependencies: OnboardingDependencies) {
    this.#dependencies = dependencies;
  }

  readonly makeLoadingScreen = (): NavigationScreen<HTMLElement> => ({
    identifier: loadingScreenIdentifier,
    content: loadingView(),
  });

  readonly makeScreen: OnboardingScreenBuilder<HTMLElement> = (
    step,
    session,
    config,
    onFinish,
    onNavigate,
  ) => {
    const identifier = screenIdentifierForStepKind(step.kind);
    switch (step.kind.type) {
      case StepKind.Welcome:
        return {
          identifier,
          content: welcomeView({
            onContinue: () => {
              onFinish({ kind: StepOutputKind.Acknowledged });
            },
          }),
        };
      case StepKind.TransportMode: {
        const viewModel = new ChoiceViewModel(
          step.kind.options,
          session.transportMode,
          (value) => {
            onFinish({ kind: StepOutputKind.TransportMode, value });
          },
        );
        return {
          identifier,
          content: transportModeView(viewModel),
        };
      }
      case StepKind.EquipmentReadiness: {
        const transportMode = session.transportMode;
        if (transportMode === null) {
          throw new Error(
            'Equipment readiness requires a selected transport mode.',
          );
        }
        const viewModel = new EquipmentReadinessViewModel(
          transportMode,
          session.equipmentReadiness,
          config.equipment,
          (readiness) => {
            onFinish({
              kind: StepOutputKind.EquipmentReadiness,
              value: readiness,
            });
          },
        );
        return {
          identifier,
          content: equipmentReadinessView({
            viewModel,
            onChangeTransport: () => {
              onNavigate('previousStep');
            },
          }),
        };
      }
      case StepKind.ServiceArea: {
        const viewModel = new ChoiceViewModel(
          step.kind.options,
          session.serviceArea,
          (value) => {
            onFinish({ kind: StepOutputKind.ServiceArea, value });
          },
        );
        return {
          identifier,
          content: serviceAreaView(viewModel),
        };
      }
      case StepKind.WeeklyHours: {
        const viewModel = new WeeklyHoursViewModel(
          session.weeklyHours,
          config.weeklyHoursBounds,
          this.#dependencies.hoursParser,
          (value) => {
            onFinish({ kind: StepOutputKind.WeeklyHours, value });
          },
        );
        return {
          identifier,
          content: weeklyHoursView(viewModel),
        };
      }
      case StepKind.CapacitySummary: {
        const input = capacityInputFromSession(session);
        const readiness = session.equipmentReadiness;
        if (input === null || readiness === null) {
          throw new Error(
            'The summary requires the answers the estimate needs.',
          );
        }
        const estimate = this.#dependencies.calculateCapacity.calculate(
          input,
          config,
        );
        return {
          identifier,
          content: capacitySummaryView({
            input,
            equipmentReadiness: readiness,
            estimate,
            onFinish: () => {
              onFinish({ kind: StepOutputKind.Acknowledged });
            },
            onStartOver: () => {
              onNavigate('firstStep');
            },
          }),
        };
      }
    }
  };

  readonly makeCompletionScreen: OnboardingCompletionScreenBuilder<
    HTMLElement
  > = (session, config, onPlanAgain) => {
    const input = capacityInputFromSession(session);
    if (input === null) {
      throw new Error(
        'Completion requires the answers the estimate needs.',
      );
    }
    const estimate = this.#dependencies.calculateCapacity.calculate(
      input,
      config,
    );
    return {
      identifier: AccessibilityID.screen.setupComplete,
      content: setupCompleteView({
        input,
        estimate,
        onPlanAgain,
      }),
    };
  };
}
