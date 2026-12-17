import { ServiceArea } from '../../domain/models/ServiceArea';

export function serviceAreaTitle(area: ServiceArea): string {
  switch (area) {
    case ServiceArea.CityCenter:
      return 'City center';
    case ServiceArea.Residential:
      return 'Residential neighborhoods';
    case ServiceArea.Mixed:
      return 'A mix of both';
  }
}
