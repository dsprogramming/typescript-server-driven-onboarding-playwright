import type { OnboardingDefinition } from '../domain/flow/OnboardingDefinition';
import { OnboardingFlow } from '../domain/flow/OnboardingFlow';
import type { OnboardingSession } from '../domain/flow/OnboardingSession';
import type { OnboardingStep } from '../domain/flow/OnboardingStep';
import type { StepOutput } from '../domain/flow/StepOutput';
import type { OnboardingConfig } from '../domain/models/OnboardingConfig';
import type { LoadOnboardingUseCase } from '../domain/useCases/LoadOnboardingUseCase';
import type { Coordinator } from './navigation/Coordinator';
import type { NavigationHistory } from './navigation/NavigationHistory';
import type { NavigationScreen } from './navigation/NavigationScreen';
import {
  NAVIGATION_APP,
  type NavigationState,
} from './navigation/NavigationState';
import { createRunToken } from './navigation/RunToken';
import type { ScreenPresenter } from './navigation/ScreenPresenter';

export type OnboardingNavigationRequest = 'previousStep' | 'firstStep';

export type OnboardingLoadingScreenBuilder<Content> =
  () => NavigationScreen<Content>;

export type OnboardingScreenBuilder<Content> = (
  step: OnboardingStep,
  session: OnboardingSession,
  config: OnboardingConfig,
  onFinish: (output: StepOutput) => void,
  onNavigate: (request: OnboardingNavigationRequest) => void,
) => NavigationScreen<Content>;

export type OnboardingCompletionScreenBuilder<Content> = (
  session: OnboardingSession,
  config: OnboardingConfig,
  onPlanAgain: () => void,
) => NavigationScreen<Content>;

export interface OnboardingCoordinatorOptions<Content> {
  readonly history: NavigationHistory;
  readonly presenter: ScreenPresenter<Content>;
  readonly loadOnboarding: Pick<LoadOnboardingUseCase, 'load'>;
  readonly makeLoadingScreen: OnboardingLoadingScreenBuilder<Content>;
  readonly makeScreen: OnboardingScreenBuilder<Content>;
  readonly makeCompletionScreen: OnboardingCompletionScreenBuilder<Content>;
  readonly onFinish: (session: OnboardingSession) => void;
}

/**
 * Owns the flow, the session, screen identities, and navigation progress.
 *
 * Browser history stores only metadata. Screens are rebuilt for the shown index
 * and handed to the presenter; a callback from an earlier screen is inert.
 */
export class OnboardingCoordinator<Content = unknown>
  implements Coordinator
{
  readonly #history: NavigationHistory;
  readonly #presenter: ScreenPresenter<Content>;
  readonly #loadOnboarding: Pick<LoadOnboardingUseCase, 'load'>;
  readonly #makeLoadingScreen: OnboardingLoadingScreenBuilder<Content>;
  readonly #makeScreen: OnboardingScreenBuilder<Content>;
  readonly #makeCompletionScreen: OnboardingCompletionScreenBuilder<Content>;
  readonly #onFinish: (session: OnboardingSession) => void;

  #flow: OnboardingFlow | null = null;
  #config: OnboardingConfig | null = null;
  #run: string | null = null;
  #completed = false;
  #activeScreenID: number | null = null;
  #activeLoadID: number | null = null;
  #screensBuilt = 0;
  #loadsStarted = 0;
  #unsubscribeHistory: (() => void) | null = null;

  constructor(options: OnboardingCoordinatorOptions<Content>) {
    this.#history = options.history;
    this.#presenter = options.presenter;
    this.#loadOnboarding = options.loadOnboarding;
    this.#makeLoadingScreen = options.makeLoadingScreen;
    this.#makeScreen = options.makeScreen;
    this.#makeCompletionScreen = options.makeCompletionScreen;
    this.#onFinish = options.onFinish;
  }

  start(): void {
    this.#unsubscribeHistory ??= this.#history.onPopState((state) => {
      this.#historyStateChanged(state);
    });
    this.#beginLoading();
  }

  stop(): void {
    this.#unsubscribeHistory?.();
    this.#unsubscribeHistory = null;
    this.#activeLoadID = null;
    this.#activeScreenID = null;
  }

  #beginLoading(): void {
    this.#loadsStarted += 1;
    const loadID = this.#loadsStarted;
    this.#activeLoadID = loadID;
    this.#activeScreenID = null;
    this.#flow = null;
    this.#config = null;
    this.#run = null;
    this.#completed = false;
    this.#presenter.show(this.#makeLoadingScreen());
    void this.#loadAndPresent(loadID);
  }

  async #loadAndPresent(loadID: number): Promise<void> {
    let definition: OnboardingDefinition;
    try {
      definition = await this.#loadOnboarding.load();
    } catch {
      return;
    }
    if (this.#activeLoadID !== loadID) {
      return;
    }

    this.#flow = new OnboardingFlow(definition.flow);
    this.#config = definition.config;
    this.#activeLoadID = null;
    this.#run = createRunToken();
    this.#completed = false;

    const presentation = this.#buildCurrentScreen();
    if (presentation === null) {
      return;
    }
    this.#activeScreenID = presentation.id;
    this.#history.replace(this.#stateFor(presentation.screen, 0, false));
    this.#presenter.show(presentation.screen);
  }

  #stepFinished(output: StepOutput, screenID: number): void {
    const flow = this.#flow;
    if (this.#activeScreenID !== screenID || flow === null) {
      return;
    }
    this.#activeScreenID = null;
    const next = flow.advanceWith(output);
    if (next === null) {
      this.#presentCompletion();
      this.#onFinish(flow.session);
      return;
    }

    const presentation = this.#buildCurrentScreen();
    if (presentation === null) {
      return;
    }
    this.#activeScreenID = presentation.id;
    this.#history.push(
      this.#stateFor(presentation.screen, flow.cursor, false),
    );
    this.#presenter.show(presentation.screen);
  }

  #presentCompletion(): void {
    const flow = this.#flow;
    const config = this.#config;
    if (flow === null || config === null) {
      return;
    }

    const screenID = this.#nextScreenID();
    const screen = this.#makeCompletionScreen(
      flow.session,
      config,
      () => {
        this.#planAgain(screenID);
      },
    );
    this.#completed = true;
    this.#activeScreenID = screenID;
    this.#history.replace(this.#stateFor(screen, flow.cursor, true));
    this.#presenter.show(screen);
  }

  #planAgain(screenID: number): void {
    const flow = this.#flow;
    if (this.#activeScreenID !== screenID || flow === null) {
      return;
    }

    flow.restart();
    this.#completed = false;
    this.#activeScreenID = null;
    this.#run = createRunToken();

    const presentation = this.#buildCurrentScreen();
    if (presentation === null) {
      return;
    }
    this.#activeScreenID = presentation.id;
    this.#history.push(this.#stateFor(presentation.screen, 0, false));
    this.#presenter.show(presentation.screen);
  }

  #navigationRequested(
    request: OnboardingNavigationRequest,
    screenID: number,
  ): void {
    const flow = this.#flow;
    if (
      this.#activeScreenID !== screenID ||
      flow === null ||
      flow.cursor === 0
    ) {
      return;
    }
    this.#history.go(request === 'previousStep' ? -1 : -flow.cursor);
  }

  #historyStateChanged(state: NavigationState | null): void {
    if (state === null) {
      return;
    }
    const flow = this.#flow;
    if (
      flow === null ||
      this.#completed ||
      this.#run === null ||
      state.run !== this.#run ||
      state.completed ||
      state.index === flow.cursor ||
      state.index < 0 ||
      state.index >= flow.steps.length
    ) {
      return;
    }

    flow.moveTo(state.index);
    const presentation = this.#buildCurrentScreen();
    if (presentation === null) {
      return;
    }
    this.#activeScreenID = presentation.id;
    this.#presenter.show(presentation.screen);
  }

  #buildCurrentScreen(): {
    readonly screen: NavigationScreen<Content>;
    readonly id: number;
  } | null {
    const flow = this.#flow;
    const config = this.#config;
    if (flow === null || config === null) {
      return null;
    }

    const id = this.#nextScreenID();
    const screen = this.#makeScreen(
      flow.currentStep,
      flow.session,
      config,
      (output) => {
        this.#stepFinished(output, id);
      },
      (request) => {
        this.#navigationRequested(request, id);
      },
    );
    return { screen, id };
  }

  #stateFor(
    screen: NavigationScreen<Content>,
    index: number,
    completed: boolean,
  ): NavigationState {
    const run = this.#run;
    if (run === null) {
      throw new Error('Navigation state is unavailable before a run starts.');
    }
    return {
      app: NAVIGATION_APP,
      run,
      index,
      screen: screen.identifier,
      completed,
    };
  }

  #nextScreenID(): number {
    this.#screensBuilt += 1;
    return this.#screensBuilt;
  }
}
