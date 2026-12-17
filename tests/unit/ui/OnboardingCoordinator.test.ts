import { describe, expect, it } from 'vitest';
import { onboardingStepID } from '../../../src/domain/flow/OnboardingStepID';
import { StepOutputKind } from '../../../src/domain/flow/StepOutput';
import { TransportMode } from '../../../src/domain/models/TransportMode';
import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import {
  CoordinatorContext,
  drainPendingWork,
  lastBuiltScreen,
  makeDefinition,
} from './CoordinatorTestSupport';

describe('Onboarding coordinator', () => {
  it('shows the loading screen, then replaces it with the first step', async () => {
    const context = new CoordinatorContext();

    context.coordinator.start();

    expect(context.presenter.shown).toHaveLength(1);
    expect(context.presenter.shown[0]).toMatchObject({
      identifier: 'onboarding.screen.loading',
      content: 'loading',
    });
    expect(context.history.current).toBeNull();

    await context.completeLoading();

    expect(context.presenter.shown).toHaveLength(2);
    expect(context.presenter.shown[1]?.identifier).toBe(
      AccessibilityID.screen.welcome,
    );
    expect(context.screens.built.map((screen) => screen.step.id)).toEqual([
      onboardingStepID('welcome'),
    ]);
    expect(context.history.current).toMatchObject({
      screen: AccessibilityID.screen.welcome,
      index: 0,
      completed: false,
    });
  });

  it('ignores a load that a newer load superseded', async () => {
    const context = new CoordinatorContext();

    context.coordinator.start();
    await context.provider.waitForRequests(1);
    context.coordinator.start();
    await context.provider.waitForRequests(2);

    context.provider.respondToOldest(makeDefinition('stale-'));
    await drainPendingWork();

    expect(
      context.presenter.shown.map((screen) => screen.identifier),
    ).toEqual(['onboarding.screen.loading', 'onboarding.screen.loading']);

    context.provider.respondToOldest(makeDefinition('fresh-'));
    await context.presenter.waitForShown(3);

    expect(context.presenter.shown.at(-1)?.content).toBe('fresh-welcome');
    expect(context.screens.built).toHaveLength(1);
    expect(context.screens.built[0]?.step.id).toBe(
      onboardingStepID('fresh-welcome'),
    );
  });

  it('does not advance twice from a screen that already finished', async () => {
    const context = new CoordinatorContext();
    context.coordinator.start();
    await context.completeLoading();

    const welcome = context.screens.built[0];
    if (welcome === undefined) {
      throw new Error('The welcome screen was not built.');
    }

    welcome.finish({ kind: StepOutputKind.Acknowledged });
    welcome.finish({ kind: StepOutputKind.Acknowledged });

    expect(context.screens.built.map((screen) => screen.step.id)).toEqual([
      onboardingStepID('welcome'),
      onboardingStepID('transport'),
    ]);
    expect(context.presenter.shown).toHaveLength(3);
    expect(context.history.cursor).toBe(1);
  });

  it('ignores a callback from a screen left behind by Back', async () => {
    const context = new CoordinatorContext();
    const equipment = await context.startAtEquipment();

    context.history.back();
    equipment.finish({ kind: StepOutputKind.Acknowledged });

    expect(context.screens.built).toHaveLength(4);
    expect(lastBuiltScreen(context).step.id).toBe(
      onboardingStepID('transport'),
    );
    expect(context.history.cursor).toBe(1);
  });

  it('rewinds the flow to the screen a system Back reveals', async () => {
    const context = new CoordinatorContext();
    await context.startAtEquipment();

    context.history.back();
    const transport = lastBuiltScreen(context);

    expect(transport.step.id).toBe(onboardingStepID('transport'));
    transport.finish({
      kind: StepOutputKind.TransportMode,
      value: TransportMode.Car,
    });

    const rebuilt = lastBuiltScreen(context);
    expect(rebuilt.step.id).toBe(onboardingStepID('equipment'));
    expect(rebuilt.session.transportMode).toBe(TransportMode.Car);
    expect(context.history.cursor).toBe(2);
  });

  it('pops to the previous step when the screen asks for it', async () => {
    const context = new CoordinatorContext();
    const equipment = await context.startAtEquipment();

    equipment.navigate('previousStep');
    const transport = lastBuiltScreen(context);
    transport.finish({
      kind: StepOutputKind.TransportMode,
      value: TransportMode.Car,
    });

    expect(lastBuiltScreen(context).step.id).toBe(
      onboardingStepID('equipment'),
    );
    expect(context.history.cursor).toBe(2);
  });

  it('returns to the first step in one move when the screen asks for it', async () => {
    const context = new CoordinatorContext();
    const equipment = await context.startAtEquipment();

    equipment.navigate('firstStep');

    expect(context.history.cursor).toBe(0);
    const welcome = lastBuiltScreen(context);
    welcome.finish({ kind: StepOutputKind.Acknowledged });
    expect(lastBuiltScreen(context).step.id).toBe(
      onboardingStepID('transport'),
    );
    expect(context.history.cursor).toBe(1);
  });

  it('ignores a navigation request from a screen left behind by Back', async () => {
    const context = new CoordinatorContext();
    const equipment = await context.startAtEquipment();

    context.history.back();
    equipment.navigate('previousStep');

    expect(context.history.cursor).toBe(1);
  });

  it('offers no backward move from the first step', async () => {
    const context = new CoordinatorContext();
    context.coordinator.start();
    await context.completeLoading();

    const welcome = context.screens.built[0];
    if (welcome === undefined) {
      throw new Error('The welcome screen was not built.');
    }

    welcome.navigate('previousStep');
    welcome.navigate('firstStep');

    expect(context.history.cursor).toBe(0);
    expect(context.history.entries).toHaveLength(1);
  });

  it('does not install a screen after the coordinator stops', async () => {
    const context = new CoordinatorContext();
    context.coordinator.start();
    await context.provider.waitForRequests(1);

    context.coordinator.stop();
    context.provider.respondToOldest(context.definition);
    await drainPendingWork();

    expect(context.presenter.shown).toHaveLength(1);
    expect(context.screens.built).toHaveLength(0);
    expect(context.history.current).toBeNull();
  });
});
