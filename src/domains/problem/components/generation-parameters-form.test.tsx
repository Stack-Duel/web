import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithQueryClient } from "@/test/query-client-wrapper";
import { renderCounts } from "@/test/mocks/render-counting-input";
import { resetGenerationTypeMocks } from "@/test/mocks/generation-types";
import userEvent from "@testing-library/user-event";
import GenerationParametersForm from "./generation-parameters-form";
import type { GenerationParameter } from "../models/generation-parameters";

vi.mock("@/shared/lib/http", () => import("@/test/mocks/http"));
vi.mock("sonner", () => import("@/test/mocks/sonner"));
vi.mock("@/shared/components/ui/input", async (importOriginal) => {
  const { countingInput } = await import("@/test/mocks/render-counting-input");
  return countingInput(await importOriginal());
});

function buildParameter(
  overrides: Partial<GenerationParameter> = {}
): GenerationParameter {
  return {
    name: "nums",
    valueType: "integer",
    min: 0,
    max: 100,
    lengthMin: null,
    lengthMax: null,
    charset: null,
    distinct: false,
    sorted: null,
    ...overrides,
  };
}

function renderForm(parameters: GenerationParameter[], onSave = vi.fn()) {
  renderWithQueryClient(
    <GenerationParametersForm
      initialParameters={parameters}
      initialOutputValueType="integer"
      initialTargetCaseCount={20}
      initialSeed={1}
      isSaving={false}
      onSave={onSave}
    />
  );

  return onSave;
}

beforeEach(resetGenerationTypeMocks);

describe("GenerationParametersForm", () => {
  it("shows only range constraints for an integer", async () => {
    renderForm([buildParameter()]);

    expect(await screen.findByLabelText("Min")).toBeVisible();
    expect(screen.getByLabelText("Max")).toBeVisible();
    expect(screen.queryByLabelText("Length min")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Charset")).not.toBeInTheDocument();
  });

  it("shows length and charset for a string, not range", async () => {
    renderForm([buildParameter({ valueType: "string" })]);

    expect(await screen.findByLabelText("Length min")).toBeVisible();
    expect(screen.getByLabelText("Length max")).toBeVisible();
    expect(screen.getByLabelText("Charset")).toBeVisible();
    expect(screen.queryByLabelText("Min")).not.toBeInTheDocument();
  });

  it("shows both range and length for an integer array", async () => {
    renderForm([buildParameter({ valueType: "integer_array" })]);

    expect(await screen.findByLabelText("Min")).toBeVisible();
    expect(screen.getByLabelText("Length max")).toBeVisible();
    expect(screen.queryByLabelText("Charset")).not.toBeInTheDocument();
  });

  it("says a boolean takes no constraints", () => {
    renderForm([buildParameter({ valueType: "boolean" })]);

    expect(screen.getByText("boolean takes no constraints.")).toBeVisible();
    expect(screen.queryByLabelText("Min")).not.toBeInTheDocument();
  });

  it("drops constraints that the new type does not support", async () => {
    const user = userEvent.setup();
    const onSave = renderForm([buildParameter()]);

    await user.click(screen.getByLabelText("Type"));
    await user.click(await screen.findByRole("option", { name: "string" }));
    await user.click(screen.getByRole("button", { name: /Save/ }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        parameters: [expect.objectContaining({ min: null, max: null })],
      })
    );
  });

  it("does not re-render other parameter rows while one is typed in", async () => {
    const user = userEvent.setup();
    renderForm([
      buildParameter({ name: "nums" }),
      buildParameter({ name: "target" }),
    ]);

    const [firstName] = screen.getAllByLabelText("Name");
    await user.type(firstName, "X");

    const secondNameKey = Array.from(renderCounts.keys()).find(
      (key) =>
        key.startsWith("input:param-name-") && !key.endsWith(firstName.id)
    );
    const before = renderCounts.get(secondNameKey!);

    await user.type(firstName, "YZ");

    expect(renderCounts.get(secondNameKey!)).toBe(before);
  });

  it("exposes a reorder handle for each parameter", () => {
    renderForm([
      buildParameter({ name: "nums" }),
      buildParameter({ name: "target" }),
    ]);

    expect(screen.getByLabelText("Reorder nums")).toBeVisible();
    expect(screen.getByLabelText("Reorder target")).toBeVisible();
  });

  it("saves parameters in their listed order", async () => {
    const user = userEvent.setup();
    const onSave = renderForm([
      buildParameter({ name: "nums" }),
      buildParameter({ name: "target" }),
    ]);

    await user.click(screen.getByRole("button", { name: /Save/ }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        parameters: [
          expect.objectContaining({ name: "nums" }),
          expect.objectContaining({ name: "target" }),
        ],
      })
    );
  });

  it("removes the parameter whose remove button is pressed", async () => {
    const user = userEvent.setup();
    const onSave = renderForm([
      buildParameter({ name: "nums" }),
      buildParameter({ name: "target" }),
    ]);

    const rows = screen.getAllByLabelText("Remove parameter");
    await user.click(rows[0]);
    await user.click(screen.getByRole("button", { name: /Save/ }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        parameters: [expect.objectContaining({ name: "target" })],
      })
    );
  });

  it("keeps the last parameter from being removed", () => {
    renderForm([buildParameter()]);

    expect(screen.getByLabelText("Remove parameter")).toBeDisabled();
  });
});
