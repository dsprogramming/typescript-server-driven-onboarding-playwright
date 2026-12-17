import type { JsonValue } from '../json/JsonValue';
import {
  asArray,
  asDecimal,
  asObject,
  asString,
  asStringArray,
  optional,
  required,
} from './decodeShape';
import type { FlowDTO } from './FlowDTO';
import type { StepDTO } from './StepDTO';

export function decodeFlowDTO(value: JsonValue): FlowDTO {
  const root = asObject(value, 'flow');
  const version = asDecimal(required(root, 'version', 'flow'), 'flow.version');
  const steps = asArray(required(root, 'steps', 'flow'), 'flow.steps').map(
    (step, index) => decodeStepDTO(step, `flow.steps[${String(index)}]`),
  );
  return { version, steps };
}

function decodeStepDTO(value: JsonValue, path: string): StepDTO {
  const object = asObject(value, path);
  const id = asString(required(object, 'id', path), `${path}.id`);
  const type = asString(required(object, 'type', path), `${path}.type`);
  const optionsValue = optional(object, 'options');
  const options =
    optionsValue === undefined || optionsValue === null
      ? null
      : asStringArray(optionsValue, `${path}.options`);
  return { id, type, options };
}
