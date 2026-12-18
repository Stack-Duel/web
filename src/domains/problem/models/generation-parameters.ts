import type { GenerationConstraintKind } from "./generation-value-types";

export type GenerationSortDirection = "ascending" | "descending";

export interface GenerationParameter {
  name: string;
  valueType: string;
  min: number | null;
  max: number | null;
  lengthMin: number | null;
  lengthMax: number | null;
  charset: string | null;
  distinct: boolean;
  sorted: GenerationSortDirection | null;
}

export interface GenerationConstraintRequest {
  kind: GenerationConstraintKind;
  min?: number | null;
  max?: number | null;
  chars?: string | null;
  direction?: string | null;
}
