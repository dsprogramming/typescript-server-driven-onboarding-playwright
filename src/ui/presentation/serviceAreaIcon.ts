import { ServiceArea } from '../../domain/models/ServiceArea';
import { Icon } from '../design-system/artwork/Icon';

export function serviceAreaIcon(area: ServiceArea): Icon {
  switch (area) {
    case ServiceArea.CityCenter:
      return Icon.city;
    case ServiceArea.Residential:
      return Icon.house;
    case ServiceArea.Mixed:
      return Icon.mix;
  }
}
