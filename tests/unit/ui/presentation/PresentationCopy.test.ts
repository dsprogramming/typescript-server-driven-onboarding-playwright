import { describe, expect, it } from 'vitest';
import { StepKind } from '../../../../src/domain/flow/OnboardingStep';
import { allServiceAreas } from '../../../../src/domain/models/ServiceArea';
import { EquipmentItem } from '../../../../src/domain/models/EquipmentItem';
import { ServiceArea } from '../../../../src/domain/models/ServiceArea';
import { allTransportModes } from '../../../../src/domain/models/TransportMode';
import { TransportMode } from '../../../../src/domain/models/TransportMode';
import { AccessibilityID } from '../../../../src/ui/accessibility/AccessibilityID';
import { equipmentItemTitle } from '../../../../src/ui/presentation/equipmentItemTitle';
import { screenIdentifierForStepKind } from '../../../../src/ui/presentation/screenIdentifierForStepKind';
import { serviceAreaTitle } from '../../../../src/ui/presentation/serviceAreaTitle';
import { transportModeTitle } from '../../../../src/ui/presentation/transportModeTitle';
import { weeklyHoursErrorMessage } from '../../../../src/ui/presentation/weeklyHoursErrorMessage';
import { weeklyHoursBounds } from '../../domain/DomainFixtures';

describe('Presentation copy', () => {
  it.each([
    [TransportMode.Bicycle, 'Bicycle'],
    [TransportMode.Scooter, 'Scooter'],
    [TransportMode.Car, 'Car'],
  ])('titles the transport %s as %s', (mode, expected) => {
    expect(transportModeTitle(mode)).toBe(expected);
  });

  it.each([
    [ServiceArea.CityCenter, 'City center'],
    [ServiceArea.Residential, 'Residential neighborhoods'],
    [ServiceArea.Mixed, 'A mix of both'],
  ])('titles the service area %s as %s', (area, expected) => {
    expect(serviceAreaTitle(area)).toBe(expected);
  });

  it.each([
    [EquipmentItem.InsulatedDeliveryBag, 'Insulated delivery bag'],
    [EquipmentItem.PhoneMount, 'Secure phone mount'],
    [EquipmentItem.ProtectiveHelmet, 'Protective helmet'],
    [EquipmentItem.ReflectiveGear, 'Reflective gear'],
    [EquipmentItem.VehicleDocuments, 'Vehicle documents'],
  ])('titles the equipment item %s as %s', (item, expected) => {
    expect(equipmentItemTitle(item)).toBe(expected);
  });

  it('turns each weekly-hours error into its exact message', () => {
    expect(weeklyHoursErrorMessage({ kind: 'empty' })).toBe(
      'Enter the number of hours you want to deliver each week.',
    );
    expect(weeklyHoursErrorMessage({ kind: 'notANumber' })).toBe(
      'Use a number such as 20 or 12.5.',
    );
    expect(
      weeklyHoursErrorMessage({
        kind: 'outOfBounds',
        bounds: weeklyHoursBounds('5', '60'),
      }),
    ).toBe('Choose between 5 and 60 hours per week.');
  });

  it('maps every step kind to its shared screen identity', () => {
    expect(
      screenIdentifierForStepKind({ type: StepKind.Welcome }),
    ).toBe(AccessibilityID.screen.welcome);
    expect(
      screenIdentifierForStepKind({
        type: StepKind.TransportMode,
        options: allTransportModes,
      }),
    ).toBe(AccessibilityID.screen.transportMode);
    expect(
      screenIdentifierForStepKind({ type: StepKind.EquipmentReadiness }),
    ).toBe(AccessibilityID.screen.equipmentReadiness);
    expect(
      screenIdentifierForStepKind({
        type: StepKind.ServiceArea,
        options: allServiceAreas,
      }),
    ).toBe(AccessibilityID.screen.serviceArea);
    expect(
      screenIdentifierForStepKind({ type: StepKind.WeeklyHours }),
    ).toBe(AccessibilityID.screen.weeklyHours);
    expect(
      screenIdentifierForStepKind({ type: StepKind.CapacitySummary }),
    ).toBe(AccessibilityID.screen.capacitySummary);
  });
});
