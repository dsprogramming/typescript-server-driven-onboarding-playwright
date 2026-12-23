import '../ui/styles.css';
import { SiteResourceLoader, type ResourceFetch } from '../data/loading/SiteResourceLoader';
import { OnboardingDefinitionRepository } from '../data/repository/OnboardingDefinitionRepository';
import { LoadOnboardingUseCase } from '../domain/useCases/LoadOnboardingUseCase';
import { OnboardingCoordinator } from '../ui/OnboardingCoordinator';
import { OnboardingDependencies } from '../ui/OnboardingDependencies';
import { OnboardingScreenFactory } from '../ui/OnboardingScreenFactory';
import { BrowserNavigationHistory } from '../ui/navigation/BrowserNavigationHistory';
import {
  browserHistoryEnvironment,
  type HistoryEnvironment,
} from '../ui/navigation/HistoryEnvironment';
import { DomScreenPresenter } from '../ui/presentation/DomScreenPresenter';
import type { OnboardingScreen } from '../ui/scaffold/OnboardingScreen';

export interface AppCompositionOptions {
  readonly baseUrl: string;
  readonly fetchResource?: ResourceFetch;
  readonly historyEnvironment?: HistoryEnvironment;
}

export class AppComposition {
  readonly #baseUrl: string;
  readonly #fetchResource: ResourceFetch | undefined;
  readonly #historyEnvironment: HistoryEnvironment | undefined;

  constructor(options: AppCompositionOptions) {
    this.#baseUrl = options.baseUrl;
    this.#fetchResource = options.fetchResource;
    this.#historyEnvironment = options.historyEnvironment;
  }

  makeLoadOnboarding(): LoadOnboardingUseCase {
    const source =
      this.#fetchResource === undefined
        ? new SiteResourceLoader(this.#baseUrl)
        : new SiteResourceLoader(this.#baseUrl, this.#fetchResource);
    return new LoadOnboardingUseCase(
      new OnboardingDefinitionRepository(source),
    );
  }

  makeDependencies(): OnboardingDependencies {
    return new OnboardingDependencies();
  }

  start(root: HTMLElement): OnboardingCoordinator<OnboardingScreen> {
    const presenter = new DomScreenPresenter(root);
    const history = new BrowserNavigationHistory(
      this.#historyEnvironment ?? browserHistoryEnvironment(),
    );
    const screens = new OnboardingScreenFactory(this.makeDependencies());
    const coordinator = new OnboardingCoordinator<OnboardingScreen>({
      history,
      presenter,
      loadOnboarding: this.makeLoadOnboarding(),
      makeLoadingScreen: screens.makeLoadingScreen,
      makeScreen: screens.makeScreen,
      makeCompletionScreen: screens.makeCompletionScreen,
      onFinish: () => {
        // Completion stays on screen until the courier plans another week.
      },
    });
    coordinator.start();
    return coordinator;
  }
}

export function startApplication(): void {
  const root = document.querySelector<HTMLElement>('#app');
  if (root === null) {
    throw new Error('RouteReady could not find the application root.');
  }
  const composition = new AppComposition({ baseUrl: document.baseURI });
  composition.start(root);
}
