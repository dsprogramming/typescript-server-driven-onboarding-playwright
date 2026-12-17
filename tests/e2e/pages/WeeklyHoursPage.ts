import type { Locator, Page } from '@playwright/test';
import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import { ScreenPage } from './ScreenPage';

export class WeeklyHoursPage extends ScreenPage {
  constructor(page: Page) {
    super(page, AccessibilityID.screen.weeklyHours);
  }

  private get field(): Locator {
    return this.page.getByRole('textbox');
  }

  /** Types after whatever the field already holds. */
  async enterHours(value: string): Promise<void> {
    await this.field.focus();
    await this.field.evaluate((element) => {
      if (element instanceof HTMLInputElement) {
        const end = element.value.length;
        element.setSelectionRange(end, end);
      }
    });
    await this.field.pressSequentially(value);
  }

  /** Replaces the field's contents, so the tested value is the only one in it. */
  async replaceHours(value: string): Promise<void> {
    await this.field.fill(value);
  }
}
