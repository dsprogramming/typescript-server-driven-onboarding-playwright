import type { Page } from '@playwright/test';
import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import { ScreenPage } from './ScreenPage';

export class SetupCompletePage extends ScreenPage {
  constructor(page: Page) {
    super(page, AccessibilityID.screen.setupComplete);
  }

  async planAnotherWeek(): Promise<void> {
    await this.tapContinue();
  }
}
