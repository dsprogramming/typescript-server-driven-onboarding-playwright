import type { Page } from '@playwright/test';
import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import { ScreenPage } from './ScreenPage';

export class PlanPage extends ScreenPage {
  constructor(page: Page) {
    super(page, AccessibilityID.screen.capacitySummary);
  }

  async finishSetup(): Promise<void> {
    await this.tapContinue();
  }

  async startOver(): Promise<void> {
    await this.tapSecondary();
  }
}
