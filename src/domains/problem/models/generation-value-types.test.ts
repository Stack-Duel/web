import { describe, expect, it } from "vitest";
import { toConstraintRequests } from "./generation-value-types";
import type { GenerationType } from "./generation-value-types";
import type { GenerationParameter } from "./generation-parameters";

const types: GenerationType[] = [
  { name: "integer", kind: "scalar", allowedConstraintKinds: ["range"] },
  {
    name: "string",
    kind: "text",
    allowedConstraintKinds: ["length", "charset"],
  },
  {
    name: "linked_list",
    kind: "sequence",
    allowedConstraintKinds: ["range", "length", "distinct", "sorted"],
  },
];

function buildParameter(
  overrides: Partial<GenerationParameter> = {}
): GenerationParameter {
  return {
    name: "nums",
    valueType: "linked_list",
    min: null,
    max: null,
    lengthMin: null,
    lengthMax: null,
    charset: null,
    distinct: false,
    sorted: null,
    ...overrides,
  };
}

describe("toConstraintRequests", () => {
  it("sends nothing for a parameter with no bounds set", () => {
    expect(toConstraintRequests(types, buildParameter())).toEqual([]);
  });

  it("sends a range when either bound is set", () => {
    expect(toConstraintRequests(types, buildParameter({ min: 0 }))).toEqual([
      { kind: "range", min: 0, max: null },
    ]);
  });

  it("sends distinct and sorted only when they are turned on", () => {
    const constraints = toConstraintRequests(
      types,
      buildParameter({ distinct: true, sorted: "descending" })
    );

    expect(constraints).toEqual([
      { kind: "distinct" },
      { kind: "sorted", direction: "descending" },
    ]);
  });

  it("leaves out constraints the value type does not allow", () => {
    const constraints = toConstraintRequests(
      types,
      buildParameter({
        valueType: "integer",
        min: 1,
        lengthMin: 5,
        distinct: true,
        sorted: "ascending",
      })
    );

    expect(constraints).toEqual([{ kind: "range", min: 1, max: null }]);
  });

  it("sends a charset only when it has characters", () => {
    const parameter = buildParameter({ valueType: "string", charset: "" });

    expect(toConstraintRequests(types, parameter)).toEqual([]);
    expect(
      toConstraintRequests(types, { ...parameter, charset: "abc" })
    ).toEqual([{ kind: "charset", chars: "abc" }]);
  });

  it("ignores an unknown value type rather than guessing", () => {
    const parameter = buildParameter({ valueType: "matrix", min: 1 });

    expect(toConstraintRequests(types, parameter)).toEqual([]);
  });
});
