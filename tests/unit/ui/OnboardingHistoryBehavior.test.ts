import { describe, expect, it } from 'vitest';
import type { OnboardingSession } from '../../../src/domain/flow/OnboardingSession';
import { StepOutputKind } from '../../../src/domain/flow/StepOutput';
import { EquipmentReadiness } from '../../../src/domain/models/EquipmentReadiness';
import { ServiceArea } from '../../../src/domain/models/ServiceArea';
import { TransportMode } from '../../../src/domain/models/TransportMode';
import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import {
  ControlledDefinitionProvider,
  CoordinatorContext,
  RecordingPresenter,
  ScreenFactory,
  coordinatorFor,
  lastBuiltScreen,
  lastCompletion,
} from './CoordinatorTestSupport';

describe('Browser-history behavior with the coordinator', () => {
  it('moves Forward to an already-visited step and keeps answers', async () => {
    const context = new CoordinatorContext();
    const equipmentScreen = await context.startAtEquipment();
    const readiness = EquipmentReadiness.create(
      TransportMode.Bicycle,
      new Set(
        equipmentScreen.config.equipment.itemsFor(TransportMode.Bicycle),
      ),
      equipmentScreen.config.equipment,
    );
    if (readiness === null) {
      throw new Error('The test readiness fixture is invalid.');
    }
    equipmentScreen.finish({
      kind: StepOutputKind.EquipmentReadiness,
      value: readiness,
    });

    context.history.back();
    context.history.back();
    context.history.forward();

    const equipment = lastBuiltScreen(context);
    expect(equipment.step.id).toBe('equipment');
    expect(equipment.session.transportMode).toBe(TransportMode.Bicycle);
    expect(equipment.session.equipmentReadiness).not.toBeNull();
    expect(context.history.cursor).toBe(2);
  });

  it('rewinds with Start over, keeps answers, and leaves forward entries for review', async () => {
    const context = new CoordinatorContext();
    const summary = await context.startAtSummary();
    const entries = context.history.entries.length;

    summary.navigate('firstStep');

    const welcome = lastBuiltScreen(context);
    expect(welcome.step.id).toBe('welcome');
    expect(welcome.session.transportMode).toBe(TransportMode.Bicycle);
    expect(welcome.session.serviceArea).toBe(ServiceArea.Mixed);
    expect(welcome.session.weeklyHours?.value.toString()).toBe('20');
    expect(context.history.cursor).toBe(0);
    expect(context.history.entries).toHaveLength(entries);

    context.history.forward();

    const transport = lastBuiltScreen(context);
    expect(transport.step.id).toBe('transport');
    expect(transport.session.serviceArea).toBe(ServiceArea.Mixed);
  });

  it('discards forward entries when a changed answer is pushed', async () => {
    const context = new CoordinatorContext();
    await context.startAtEquipment();

    context.history.back();
    const transport = lastBuiltScreen(context);
    transport.finish({
      kind: StepOutputKind.TransportMode,
      value: TransportMode.Car,
    });

    const equipment = lastBuiltScreen(context);
    expect(equipment.session.transportMode).toBe(TransportMode.Car);
    expect(equipment.session.equipmentReadiness).toBeNull();
    expect(context.history.entries).toHaveLength(3);
    expect(context.history.cursor).toBe(2);
  });

  it('makes an earlier run inert after Plan another week', async () => {
    const context = new CoordinatorContext();
    const summary = await context.startAtSummary();
    summary.finish({ kind: StepOutputKind.Acknowledged });
    const completion = lastCompletion(context);
    const oldCompletion = context.history.current;
    completion.planAgain();
    const welcome = lastBuiltScreen(context);
    const shown = context.presenter.shown.length;

    context.history.back();

    expect(context.history.current).toBe(oldCompletion);
    expect(context.presenter.shown).toHaveLength(shown);
    expect(lastBuiltScreen(context)).toBe(welcome);
  });

  it('starts over on reload and ignores entries from the previous page load', async () => {
    const context = new CoordinatorContext();
    await context.startAtEquipment();
    const oldRun = context.history.current?.run;
    context.coordinator.stop();

    const provider = new ControlledDefinitionProvider();
    const presenter = new RecordingPresenter();
    const screens = new ScreenFactory();
    const finished: OnboardingSession[] = [];
    const coordinator = coordinatorFor({
      history: context.history,
      presenter,
      screens,
      provider,
      finished,
    });

    coordinator.start();
    await provider.waitForRequests(1);
    provider.respondToOldest(context.definition);
    await presenter.waitForShown(2);

    const welcome = screens.built[0];
    if (welcome === undefined) {
      throw new Error('The reloaded welcome screen was not built.');
    }
    expect(welcome.session.isEmpty).toBe(true);
    expect(context.history.current?.run).not.toBe(oldRun);
    expect(presenter.shown[1]?.identifier).toBe(
      AccessibilityID.screen.welcome,
    );

    context.history.back();

    expect(presenter.shown.at(-1)?.identifier).toBe(
      AccessibilityID.screen.welcome,
    );
    expect(context.history.current?.run).toBe(oldRun);
  });
});
