import type { Page } from '@playwright/test';
import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import { ScreenPage } from './ScreenPage';

export class WelcomePage extends ScreenPage {
  constructor(page: Page) {
    super(page, AccessibilityID.screen.welcome);
  }

  async startPlanning(): Promise<void> {
    await this.tapContinue();
  }
}
