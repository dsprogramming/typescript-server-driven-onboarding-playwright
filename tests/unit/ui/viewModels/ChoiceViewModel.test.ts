import { describe, expect, it } from 'vitest';
import {
  TransportMode,
  allTransportModes,
} from '../../../../src/domain/models/TransportMode';
import { ChoiceViewModel } from '../../../../src/ui/viewModels/ChoiceViewModel';

describe('Choice view model', () => {
  it('requires a selection before continuing', () => {
    const outputs: string[] = [];
    const model = new ChoiceViewModel(
      allTransportModes,
      null,
      (option) => {
        outputs.push(option);
      },
    );

    model.continueTapped();
    expect(outputs).toEqual([]);

    model.select(TransportMode.Scooter);
    model.continueTapped();

    expect(outputs).toEqual([TransportMode.Scooter]);
  });

  it('keeps the most recent selection when the courier changes their mind', () => {
    const outputs: string[] = [];
    const model = new ChoiceViewModel(
      allTransportModes,
      null,
      (option) => {
        outputs.push(option);
      },
    );

    model.select(TransportMode.Bicycle);
    model.select(TransportMode.Car);
    model.continueTapped();

    expect(model.selected).toBe(TransportMode.Car);
    expect(outputs).toEqual([TransportMode.Car]);
  });
});
