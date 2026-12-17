import { OnboardingDefinition } from '../../domain/flow/OnboardingDefinition';
import { OnboardingFlowValidator } from '../../domain/flow/OnboardingFlowValidator';
import type { OnboardingDefinitionProviding } from '../../domain/useCases/OnboardingDefinitionProviding';
import { DataValidationError } from '../DataValidationError';
import { decodeConfigDTO } from '../dto/decodeConfigDTO';
import { decodeFlowDTO } from '../dto/decodeFlowDTO';
import { parseJson } from '../json/parseJson';
import { OnboardingResource } from '../loading/OnboardingResource';
import type { OnboardingResourceLoading } from '../loading/OnboardingResourceLoading';
import { ConfigMapper } from '../mapping/ConfigMapper';
import { FlowMapper } from '../mapping/FlowMapper';
import { builtInDefinition } from './BuiltInDefinition';

export class OnboardingDefinitionRepository
  implements OnboardingDefinitionProviding
{
  readonly #source: OnboardingResourceLoading;

  constructor(source: OnboardingResourceLoading) {
    this.#source = source;
  }

  async definition(): Promise<OnboardingDefinition> {
    try {
      const [flowText, configText] = await Promise.all([
        this.#source.load(OnboardingResource.Flow),
        this.#source.load(OnboardingResource.Config),
      ]);

      const flowDTO = decodeFlowDTO(parseJson(flowText));
      const configDTO = decodeConfigDTO(parseJson(configText));
      const mapping = new FlowMapper().map(flowDTO);
      const validation = new OnboardingFlowValidator().validate(mapping.steps);
      if (!validation.ok) {
        throw new DataValidationError('invalidFlow', validation.error.kind);
      }
      const flow = validation.value.prependWarnings(mapping.warnings);
      const config = new ConfigMapper().map(configDTO);
      return new OnboardingDefinition(flow, config);
    } catch {
      return builtInDefinition;
    }
  }
}
