export class ChoiceViewModel<Option> {
  readonly options: readonly Option[];
  readonly #onContinue: (option: Option) => void;
  #selected: Option | null;

  constructor(
    options: readonly Option[],
    selected: Option | null,
    onContinue: (option: Option) => void,
  ) {
    this.options = options;
    this.#selected = selected;
    this.#onContinue = onContinue;
  }

  get selected(): Option | null {
    return this.#selected;
  }

  select(option: Option): void {
    this.#selected = option;
  }

  continueTapped(): void {
    const selected = this.#selected;
    if (selected === null) {
      return;
    }
    this.#onContinue(selected);
  }
}
