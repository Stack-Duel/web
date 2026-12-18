import type {
  GenerationConstraintRequest,
  GenerationParameter,
} from "./generation-parameters";

export const GENERATION_CONSTRAINT_KINDS = [
  "range",
  "length",
  "charset",
  "distinct",
  "sorted",
] as const;

export type GenerationConstraintKind =
  (typeof GENERATION_CONSTRAINT_KINDS)[number];

export type GenerationTypeKind = "scalar" | "text" | "sequence" | "composite";

export interface GenerationType {
  name: string;
  kind: GenerationTypeKind;
  allowedConstraintKinds: GenerationConstraintKind[];
}

export type GenerationParameterField =
  "min" | "max" | "lengthMin" | "lengthMax" | "charset";

const FIELDS_BY_CONSTRAINT_KIND: Record<
  GenerationConstraintKind,
  GenerationParameterField[]
> = {
  range: ["min", "max"],
  length: ["lengthMin", "lengthMax"],
  charset: ["charset"],
  distinct: [],
  sorted: [],
};

export function fieldsForValueType(
  types: readonly GenerationType[],
  valueType: string
): GenerationParameterField[] {
  const type = types.find((candidate) => candidate.name === valueType);

  if (!type) {
    return [];
  }

  return type.allowedConstraintKinds.flatMap(
    (kind) => FIELDS_BY_CONSTRAINT_KIND[kind] ?? []
  );
}

export function supportsField(
  types: readonly GenerationType[],
  valueType: string,
  field: GenerationParameterField
) {
  return fieldsForValueType(types, valueType).includes(field);
}

export function changeValueTypePatch(
  types: readonly GenerationType[],
  valueType: string
) {
  const fields = fieldsForValueType(types, valueType);
  const keep = (field: GenerationParameterField) => fields.includes(field);

  return {
    valueType,
    ...(keep("min") ? {} : { min: null }),
    ...(keep("max") ? {} : { max: null }),
    ...(keep("lengthMin") ? {} : { lengthMin: null }),
    ...(keep("lengthMax") ? {} : { lengthMax: null }),
    ...(keep("charset") ? {} : { charset: null }),
    ...(supportsConstraint(types, valueType, "distinct")
      ? {}
      : { distinct: false }),
    ...(supportsConstraint(types, valueType, "sorted") ? {} : { sorted: null }),
  };
}

export function allowedConstraintKinds(
  types: readonly GenerationType[],
  valueType: string
): GenerationConstraintKind[] {
  return (
    types.find((candidate) => candidate.name === valueType)
      ?.allowedConstraintKinds ?? []
  );
}

export function supportsConstraint(
  types: readonly GenerationType[],
  valueType: string,
  kind: GenerationConstraintKind
) {
  return allowedConstraintKinds(types, valueType).includes(kind);
}

export function toConstraintRequests(
  types: readonly GenerationType[],
  parameter: GenerationParameter
): GenerationConstraintRequest[] {
  const allows = (kind: GenerationConstraintKind) =>
    supportsConstraint(types, parameter.valueType, kind);
  const constraints: GenerationConstraintRequest[] = [];

  if (allows("range") && (parameter.min !== null || parameter.max !== null)) {
    constraints.push({ kind: "range", min: parameter.min, max: parameter.max });
  }

  if (
    allows("length") &&
    (parameter.lengthMin !== null || parameter.lengthMax !== null)
  ) {
    constraints.push({
      kind: "length",
      min: parameter.lengthMin,
      max: parameter.lengthMax,
    });
  }

  if (allows("charset") && parameter.charset) {
    constraints.push({ kind: "charset", chars: parameter.charset });
  }

  if (allows("distinct") && parameter.distinct) {
    constraints.push({ kind: "distinct" });
  }

  if (allows("sorted") && parameter.sorted) {
    constraints.push({ kind: "sorted", direction: parameter.sorted });
  }

  return constraints;
}
