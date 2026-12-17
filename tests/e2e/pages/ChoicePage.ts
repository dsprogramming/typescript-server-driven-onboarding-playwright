import { ScreenPage } from './ScreenPage';

/**
 * Serves both selection steps, mirroring the single ChoiceView used for each.
 */
export class ChoicePage extends ScreenPage {
  async select(index: number): Promise<void> {
    await this.option(index).click();
  }
}
