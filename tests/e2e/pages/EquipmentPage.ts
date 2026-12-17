import type { Page } from '@playwright/test';
import { AccessibilityID } from '../../../src/ui/accessibility/AccessibilityID';
import { ScreenPage } from './ScreenPage';

export class EquipmentPage extends ScreenPage {
  constructor(page: Page) {
    super(page, AccessibilityID.screen.equipmentReadiness);
  }

  async requiredItemCount(): Promise<number> {
    return this.options.count();
  }

  async confirmItem(index: number): Promise<void> {
    await this.option(index).click();
  }

  async confirmEveryItem(): Promise<void> {
    const count = await this.requiredItemCount();
    for (let index = 0; index < count; index += 1) {
      await this.confirmItem(index);
    }
  }

  async changeTransport(): Promise<void> {
    await this.tapSecondary();
  }
}
