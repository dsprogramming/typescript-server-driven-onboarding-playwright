export const TransportMode = {
  Bicycle: 'transport.bicycle',
  Scooter: 'transport.scooter',
  Car: 'transport.car',
} as const;

export type TransportMode =
  (typeof TransportMode)[keyof typeof TransportMode];

export const allTransportModes = [
  TransportMode.Bicycle,
  TransportMode.Scooter,
  TransportMode.Car,
] as const;
