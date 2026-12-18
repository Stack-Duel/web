import type { GenerationType } from "@/domains/problem/models/generation-value-types";

export function buildGenerationTypes(): GenerationType[] {
  return [
    { name: "boolean", kind: "scalar", allowedConstraintKinds: [] },
    { name: "double", kind: "scalar", allowedConstraintKinds: ["range"] },
    { name: "integer", kind: "scalar", allowedConstraintKinds: ["range"] },
    {
      name: "integer_array",
      kind: "sequence",
      allowedConstraintKinds: ["distinct", "length", "range", "sorted"],
    },
    {
      name: "string",
      kind: "text",
      allowedConstraintKinds: ["charset", "length"],
    },
  ];
}
