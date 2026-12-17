import { describe, expect, it } from 'vitest';
import { onboardingStepID } from '../../../src/domain/flow/OnboardingStepID';
import { StepOutputKind } from '../../../src/domain/flow/StepOutput';
import { ServiceArea } from '../../../src/domain/models/ServiceArea';
import { TransportMode } from '../../../src/domain/models/TransportMode';
import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import {
  CoordinatorContext,
  lastBuiltScreen,
  lastCompletion,
} from './CoordinatorTestSupport';

async function atCompletion(): Promise<{
  readonly context: CoordinatorContext;
  readonly summary: ReturnType<typeof lastBuiltScreen>;
}> {
  const context = new CoordinatorContext();
  const summary = await context.startAtSummary();
  summary.finish({ kind: StepOutputKind.Acknowledged });
  return { context, summary };
}

describe('Onboarding completion', () => {
  it('replaces the summary entry, installs completion, and reports the session once', async () => {
    const { context } = await atCompletion();

    expect(context.screens.completions).toHaveLength(1);
    expect(context.presenter.shown.at(-1)?.identifier).toBe(
      AccessibilityID.screen.setupComplete,
    );
    expect(context.history.entries).toHaveLength(6);
    expect(context.history.current).toMatchObject({
      screen: AccessibilityID.screen.setupComplete,
      index: 5,
      completed: true,
    });
    expect(context.finished).toHaveLength(1);
    expect(context.finished[0]?.transportMode).toBe(TransportMode.Bicycle);
    expect(context.finished[0]?.serviceArea).toBe(ServiceArea.Mixed);
  });

  it('makes the summary it replaced inert', async () => {
    const { context, summary } = await atCompletion();
    const shown = context.presenter.shown.length;

    summary.finish({ kind: StepOutputKind.Acknowledged });
    summary.navigate('firstStep');

    expect(context.presenter.shown).toHaveLength(shown);
    expect(context.finished).toHaveLength(1);
    expect(context.history.current).toMatchObject({ completed: true });
  });

  it('starts a fresh plan with no answers and a new run', async () => {
    const { context } = await atCompletion();
    const completion = lastCompletion(context);
    const oldRun = context.history.current?.run;
    const oldEntries = context.history.entries.length;

    completion.planAgain();

    const welcome = lastBuiltScreen(context);
    expect(welcome.step.id).toBe(onboardingStepID('welcome'));
    expect(welcome.session.isEmpty).toBe(true);
    expect(context.history.entries).toHaveLength(oldEntries + 1);
    expect(context.history.current?.run).not.toBe(oldRun);
    expect(context.history.current).toMatchObject({
      screen: AccessibilityID.screen.welcome,
      index: 0,
      completed: false,
    });
  });

  it('starts only one new plan from repeated Plan another week actions', async () => {
    const { context } = await atCompletion();
    const completion = lastCompletion(context);
    const entries = context.history.entries.length;
    const built = context.screens.built.length;

    completion.planAgain();
    completion.planAgain();

    expect(context.history.entries).toHaveLength(entries + 1);
    expect(context.screens.built).toHaveLength(built + 1);
    expect(context.history.cursor).toBe(entries);
  });

  it('keeps completion visible when the browser moves back from it', async () => {
    const { context } = await atCompletion();
    const completion = lastCompletion(context);
    const shown = context.presenter.shown.length;

    context.history.back();

    expect(context.history.cursor).toBe(4);
    expect(context.presenter.shown).toHaveLength(shown);
    expect(context.presenter.shown.at(-1)?.identifier).toBe(
      AccessibilityID.screen.setupComplete,
    );
    expect(completion.planAgain).toBeTypeOf('function');
  });

  it('does not rewind the finished flow from a reported root entry', async () => {
    const { context } = await atCompletion();
    const shown = context.presenter.shown.length;

    context.history.go(-5);

    expect(context.history.cursor).toBe(0);
    expect(context.presenter.shown).toHaveLength(shown);
    expect(context.presenter.shown.at(-1)?.identifier).toBe(
      AccessibilityID.screen.setupComplete,
    );
  });

  it('can start another plan after the browser moved behind completion', async () => {
    const { context } = await atCompletion();
    const completion = lastCompletion(context);
    const oldEntries = context.history.entries.length;

    context.history.back();
    completion.planAgain();

    expect(context.history.entries).toHaveLength(oldEntries);
    expect(context.history.cursor).toBe(oldEntries - 1);
    expect(lastBuiltScreen(context).step.id).toBe(
      onboardingStepID('welcome'),
    );
    expect(lastBuiltScreen(context).session.isEmpty).toBe(true);
  });

  it('disarms the completion screen when the coordinator stops', async () => {
    const { context } = await atCompletion();
    const completion = lastCompletion(context);
    const shown = context.presenter.shown.length;
    const entries = context.history.entries.length;

    context.coordinator.stop();
    completion.planAgain();

    expect(context.presenter.shown).toHaveLength(shown);
    expect(context.history.entries).toHaveLength(entries);
  });
});
