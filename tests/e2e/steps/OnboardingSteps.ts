import { expect, type Page } from '@playwright/test';
import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import {
  launchApp,
  type ConfigurationSection,
} from '../base/launchApp';
import { ChoicePage } from '../pages/ChoicePage';
import { EquipmentPage } from '../pages/EquipmentPage';
import { PlanPage } from '../pages/PlanPage';
import { ScreenPage } from '../pages/ScreenPage';
import { SetupCompletePage } from '../pages/SetupCompletePage';
import { WelcomePage } from '../pages/WelcomePage';
import { WeeklyHoursPage } from '../pages/WeeklyHoursPage';

export const BundledOption = {
  bicycle: 0,
  scooter: 1,
  car: 2,
  cityCenter: 0,
  residential: 1,
} as const;

/**
 * The vocabulary a scenario is written in. Scenarios say what the courier does
 * and should see; these methods and the pages below reach the controls.
 */
export class OnboardingSteps {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  get welcome(): WelcomePage {
    return new WelcomePage(this.page);
  }

  get transport(): ChoicePage {
    return new ChoicePage(this.page, AccessibilityID.screen.transportMode);
  }

  get equipment(): EquipmentPage {
    return new EquipmentPage(this.page);
  }

  get serviceArea(): ChoicePage {
    return new ChoicePage(this.page, AccessibilityID.screen.serviceArea);
  }

  get weeklyHours(): WeeklyHoursPage {
    return new WeeklyHoursPage(this.page);
  }

  get plan(): PlanPage {
    return new PlanPage(this.page);
  }

  get setupComplete(): SetupCompletePage {
    return new SetupCompletePage(this.page);
  }

  async launchTheApp(
    configuration: readonly ConfigurationSection[] = [],
  ): Promise<void> {
    await launchApp(this.page, configuration);
    await this.welcome.awaitAppearance();
  }

  async startPlanning(): Promise<void> {
    await this.welcome.awaitAppearance();
    await this.welcome.startPlanning();
  }

  async chooseTransport(index: number): Promise<void> {
    const page = await this.transport.awaitAppearance();
    await page.select(index);
    await page.tapContinue();
  }

  async confirmEveryEquipmentItem(): Promise<void> {
    const page = await this.equipment.awaitAppearance();
    await page.confirmEveryItem();
    await page.tapContinue();
  }

  async changeTransport(): Promise<void> {
    const page = await this.equipment.awaitAppearance();
    await page.changeTransport();
  }

  async chooseServiceArea(index: number): Promise<void> {
    const page = await this.serviceArea.awaitAppearance();
    await page.select(index);
    await page.tapContinue();
  }

  async enterWeeklyHours(value: string): Promise<void> {
    const page = await this.weeklyHours.awaitAppearance();
    await page.enterHours(value);
    await page.tapContinue();
  }

  async replaceWeeklyHours(value: string): Promise<void> {
    const page = await this.weeklyHours.awaitAppearance();
    await page.replaceHours(value);
    await page.tapContinue();
  }

  async startOver(): Promise<void> {
    const page = await this.plan.awaitAppearance();
    await page.startOver();
  }

  async finishSetup(): Promise<void> {
    const page = await this.plan.awaitAppearance();
    await page.finishSetup();
  }

  async planAnotherWeek(): Promise<void> {
    const page = await this.setupComplete.awaitAppearance();
    await page.planAnotherWeek();
  }

  async goBack(): Promise<void> {
    await this.page.goBack();
  }

  async goForward(): Promise<void> {
    await this.page.goForward();
  }

  async expectStep(screen: string): Promise<void> {
    await new ScreenPage(this.page, screen).awaitAppearance();
  }

  async expectContinueAvailable(on: string): Promise<void> {
    const page = await new ScreenPage(this.page, on).awaitAppearance();
    await expect(page.primaryAction).toBeEnabled();
  }

  async expectContinueUnavailable(
    on: string,
    because: string,
  ): Promise<void> {
    const page = await new ScreenPage(this.page, on).awaitAppearance();
    await expect(page.primaryAction, because).toBeDisabled();
  }

  async expectEstimatedStops(stops: number, on: string): Promise<void> {
    const page = await new ScreenPage(this.page, on).awaitAppearance();
    await expect
      .poll(async () => page.estimatedStops(), {
        message: `The ${on} step states the wrong estimate.`,
      })
      .toBe(stops);
  }

  async expectNoSecondaryAction(on: string): Promise<void> {
    const page = await new ScreenPage(this.page, on).awaitAppearance();
    await expect(page.secondaryAction).toHaveCount(0);
  }
}
