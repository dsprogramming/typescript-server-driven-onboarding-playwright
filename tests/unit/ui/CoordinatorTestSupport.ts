import { builtInDefinition } from '../../../src/data/repository/BuiltInDefinition';
import { Decimal } from '../../../src/domain/decimal/Decimal';
import { OnboardingDefinition } from '../../../src/domain/flow/OnboardingDefinition';
import { OnboardingFlowValidator } from '../../../src/domain/flow/OnboardingFlowValidator';
import {
  StepKind,
  type OnboardingStep,
} from '../../../src/domain/flow/OnboardingStep';
import { onboardingStepID } from '../../../src/domain/flow/OnboardingStepID';
import type { OnboardingSession } from '../../../src/domain/flow/OnboardingSession';
import {
  StepOutputKind,
  type StepOutput,
} from '../../../src/domain/flow/StepOutput';
import { EquipmentReadiness } from '../../../src/domain/models/EquipmentReadiness';
import { ServiceArea } from '../../../src/domain/models/ServiceArea';
import { TransportMode } from '../../../src/domain/models/TransportMode';
import { WeeklyHours } from '../../../src/domain/models/WeeklyHours';
import type { OnboardingConfig } from '../../../src/domain/models/OnboardingConfig';
import type { OnboardingDefinitionProviding } from '../../../src/domain/useCases/OnboardingDefinitionProviding';
import { LoadOnboardingUseCase } from '../../../src/domain/useCases/LoadOnboardingUseCase';
import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import {
  OnboardingCoordinator,
  type OnboardingCompletionScreenBuilder,
  type OnboardingLoadingScreenBuilder,
  type OnboardingNavigationRequest,
  type OnboardingScreenBuilder,
} from '../../../src/ui/OnboardingCoordinator';
import type {
  NavigationHistory,
  NavigationHistoryListener,
} from '../../../src/ui/navigation/NavigationHistory';
import type { NavigationScreen } from '../../../src/ui/navigation/NavigationScreen';
import type { NavigationState } from '../../../src/ui/navigation/NavigationState';
import type { ScreenPresenter } from '../../../src/ui/navigation/ScreenPresenter';

const loadingScreenIdentifier = 'onboarding.screen.loading';

export interface BuiltScreen {
  readonly step: OnboardingStep;
  readonly session: OnboardingSession;
  readonly config: OnboardingConfig;
  readonly screen: NavigationScreen<string>;
  readonly finish: (output: StepOutput) => void;
  readonly navigate: (request: OnboardingNavigationRequest) => void;
}

export interface CompletionScreen {
  readonly session: OnboardingSession;
  readonly config: OnboardingConfig;
  readonly screen: NavigationScreen<string>;
  readonly planAgain: () => void;
}

export function makeDefinition(prefix = ''): OnboardingDefinition {
  const steps = builtInDefinition.flow.steps.map((step) => ({
    id: onboardingStepID(`${prefix}${step.id}`),
    kind: step.kind,
  }));
  const result = new OnboardingFlowValidator().validate(steps);
  if (!result.ok) {
    throw new Error(`The test flow is invalid (${result.error.kind}).`);
  }
  return new OnboardingDefinition(result.value, builtInDefinition.config);
}

function screenIdentifier(step: OnboardingStep): string {
  switch (step.kind.type) {
    case StepKind.Welcome:
      return AccessibilityID.screen.welcome;
    case StepKind.TransportMode:
      return AccessibilityID.screen.transportMode;
    case StepKind.EquipmentReadiness:
      return AccessibilityID.screen.equipmentReadiness;
    case StepKind.ServiceArea:
      return AccessibilityID.screen.serviceArea;
    case StepKind.WeeklyHours:
      return AccessibilityID.screen.weeklyHours;
    case StepKind.CapacitySummary:
      return AccessibilityID.screen.capacitySummary;
  }
}

export class ScreenFactory {
  readonly built: BuiltScreen[] = [];
  readonly completions: CompletionScreen[] = [];

  readonly makeLoadingScreen: OnboardingLoadingScreenBuilder<string> =
    () => ({
      identifier: loadingScreenIdentifier,
      content: 'loading',
    });

  readonly makeScreen: OnboardingScreenBuilder<string> = (
    step,
    session,
    config,
    finish,
    navigate,
  ) => {
    const screen: NavigationScreen<string> = {
      identifier: screenIdentifier(step),
      content: step.id,
    };
    this.built.push({ step, session, config, screen, finish, navigate });
    return screen;
  };

  readonly makeCompletionScreen: OnboardingCompletionScreenBuilder<string> = (
    session,
    config,
    planAgain,
  ) => {
    const screen: NavigationScreen<string> = {
      identifier: AccessibilityID.screen.setupComplete,
      content: 'setupComplete',
    };
    this.completions.push({ session, config, screen, planAgain });
    return screen;
  };
}

export class ControlledDefinitionProvider
  implements OnboardingDefinitionProviding
{
  readonly #responses: ((definition: OnboardingDefinition) => void)[] = [];
  #requestCount = 0;
  #waiters: { readonly count: number; readonly resolve: () => void }[] = [];

  definition(): Promise<OnboardingDefinition> {
    this.#requestCount += 1;
    this.#resolveWaiters();
    return new Promise((resolve) => {
      this.#responses.push(resolve);
    });
  }

  waitForRequests(count: number): Promise<void> {
    if (this.#requestCount >= count) {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      this.#waiters.push({ count, resolve });
    });
  }

  respondToOldest(definition: OnboardingDefinition): void {
    const resolve = this.#responses.shift();
    resolve?.(definition);
  }

  #resolveWaiters(): void {
    for (const waiter of this.#waiters) {
      if (this.#requestCount >= waiter.count) {
        waiter.resolve();
      }
    }
    this.#waiters = this.#waiters.filter(
      (waiter) => this.#requestCount < waiter.count,
    );
  }
}

export class RecordingPresenter implements ScreenPresenter<string> {
  readonly shown: NavigationScreen<string>[] = [];
  #waiters: { readonly count: number; readonly resolve: () => void }[] = [];

  show(screen: NavigationScreen<string>): void {
    this.shown.push(screen);
    this.#resolveWaiters();
  }

  waitForShown(count: number): Promise<void> {
    if (this.shown.length >= count) {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      this.#waiters.push({ count, resolve });
    });
  }

  #resolveWaiters(): void {
    for (const waiter of this.#waiters) {
      if (this.shown.length >= waiter.count) {
        waiter.resolve();
      }
    }
    this.#waiters = this.#waiters.filter(
      (waiter) => this.shown.length < waiter.count,
    );
  }
}

export class FakeNavigationHistory implements NavigationHistory {
  readonly #entries: (NavigationState | null)[];
  #cursor = 0;
  readonly #listeners = new Set<NavigationHistoryListener>();

  constructor(initialState: NavigationState | null = null) {
    this.#entries = [initialState];
  }

  get entries(): readonly (NavigationState | null)[] {
    return this.#entries;
  }

  get cursor(): number {
    return this.#cursor;
  }

  get current(): NavigationState | null {
    return this.#entries[this.#cursor] ?? null;
  }

  replace(state: NavigationState): void {
    this.#entries[this.#cursor] = state;
  }

  push(state: NavigationState): void {
    this.#entries.splice(this.#cursor + 1);
    this.#entries.push(state);
    this.#cursor = this.#entries.length - 1;
  }

  go(delta: number): void {
    const target = this.#cursor + delta;
    if (
      target < 0 ||
      target >= this.#entries.length ||
      target === this.#cursor
    ) {
      return;
    }
    this.#cursor = target;
    this.#notify();
  }

  back(): void {
    this.go(-1);
  }

  forward(): void {
    this.go(1);
  }

  onPopState(listener: NavigationHistoryListener): () => void {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  }

  #notify(): void {
    const state = this.current;
    for (const listener of this.#listeners) {
      listener(state);
    }
  }
}

export interface CoordinatorParts {
  readonly history: FakeNavigationHistory;
  readonly presenter: RecordingPresenter;
  readonly screens: ScreenFactory;
  readonly provider: ControlledDefinitionProvider;
  readonly finished: OnboardingSession[];
}

export function coordinatorFor(
  parts: CoordinatorParts,
): OnboardingCoordinator<string> {
  return new OnboardingCoordinator<string>({
    history: parts.history,
    presenter: parts.presenter,
    loadOnboarding: new LoadOnboardingUseCase(parts.provider),
    makeLoadingScreen: parts.screens.makeLoadingScreen,
    makeScreen: parts.screens.makeScreen,
    makeCompletionScreen: parts.screens.makeCompletionScreen,
    onFinish: (session) => {
      parts.finished.push(session);
    },
  });
}

export class CoordinatorContext {
  readonly definition: OnboardingDefinition;
  readonly history = new FakeNavigationHistory();
  readonly presenter = new RecordingPresenter();
  readonly screens = new ScreenFactory();
  readonly provider = new ControlledDefinitionProvider();
  readonly finished: OnboardingSession[] = [];
  readonly coordinator: OnboardingCoordinator<string>;

  constructor(definition: OnboardingDefinition = makeDefinition()) {
    this.definition = definition;
    this.coordinator = coordinatorFor({
      history: this.history,
      presenter: this.presenter,
      screens: this.screens,
      provider: this.provider,
      finished: this.finished,
    });
  }

  async completeLoading(): Promise<void> {
    await this.provider.waitForRequests(1);
    const shownBefore = this.presenter.shown.length;
    this.provider.respondToOldest(this.definition);
    await this.presenter.waitForShown(shownBefore + 1);
  }

  async startAtEquipment(): Promise<BuiltScreen> {
    this.coordinator.start();
    await this.completeLoading();

    const welcome = this.screens.built[0];
    if (welcome === undefined) {
      throw new Error('The welcome screen was not built.');
    }
    welcome.finish({ kind: StepOutputKind.Acknowledged });

    const transport = this.screens.built[1];
    if (transport === undefined) {
      throw new Error('The transport screen was not built.');
    }
    transport.finish({
      kind: StepOutputKind.TransportMode,
      value: TransportMode.Bicycle,
    });

    const equipment = this.screens.built[2];
    if (equipment === undefined) {
      throw new Error('The equipment screen was not built.');
    }
    return equipment;
  }

  async startAtSummary(): Promise<BuiltScreen> {
    const equipment = await this.startAtEquipment();
    const config = equipment.config;
    const readiness = EquipmentReadiness.create(
      TransportMode.Bicycle,
      new Set(config.equipment.itemsFor(TransportMode.Bicycle)),
      config.equipment,
    );
    if (readiness === null) {
      throw new Error('The test readiness fixture is invalid.');
    }
    equipment.finish({
      kind: StepOutputKind.EquipmentReadiness,
      value: readiness,
    });

    const area = this.screens.built.at(-1);
    if (area === undefined) {
      throw new Error('The service-area screen was not built.');
    }
    area.finish({
      kind: StepOutputKind.ServiceArea,
      value: ServiceArea.Mixed,
    });

    const hoursScreen = this.screens.built.at(-1);
    if (hoursScreen === undefined) {
      throw new Error('The weekly-hours screen was not built.');
    }
    const hoursValue = Decimal.parse('20');
    if (hoursValue === null) {
      throw new Error('The test hours fixture is invalid.');
    }
    const weeklyHours = WeeklyHours.create(
      hoursValue,
      hoursScreen.config.weeklyHoursBounds,
    );
    if (weeklyHours === null) {
      throw new Error('The test hours fixture is out of bounds.');
    }
    hoursScreen.finish({
      kind: StepOutputKind.WeeklyHours,
      value: weeklyHours,
    });

    const summary = this.screens.built.at(-1);
    if (summary === undefined) {
      throw new Error('The summary screen was not built.');
    }
    return summary;
  }
}

export async function drainPendingWork(): Promise<void> {
  for (let step = 0; step < 8; step += 1) {
    await Promise.resolve();
  }
}

export function lastBuiltScreen(context: CoordinatorContext): BuiltScreen {
  const screen = context.screens.built.at(-1);
  if (screen === undefined) {
    throw new Error('No step screen has been built.');
  }
  return screen;
}

export function lastCompletion(
  context: CoordinatorContext,
): CompletionScreen {
  const completion = context.screens.completions.at(-1);
  if (completion === undefined) {
    throw new Error('No completion screen has been built.');
  }
  return completion;
}
