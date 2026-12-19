"use client";

import JsonUploadDialog from "./json-upload-dialog";
import { useGenerationTypes } from "../api/get-generation-types";
import { useSetProblemGenerationParameters } from "../api/set-problem-generation-parameters";
import { generationParametersUploadSchema } from "../schemas/generation-parameters-upload-schema";
import { formatZodError } from "../schemas/format-zod-error";

const exampleJson = JSON.stringify(
  {
    parameters: [
      {
        name: "nums",
        valueType: "integer_array",
        min: -1000,
        max: 1000,
        lengthMin: 2,
        lengthMax: 20,
        charset: null,
      },
      {
        name: "target",
        valueType: "integer",
        min: -1000,
        max: 1000,
        lengthMin: null,
        lengthMax: null,
        charset: null,
      },
    ],
    outputValueType: "integer_array",
    targetCaseCount: 20,
    seed: 12345,
  },
  null,
  2
);

type UploadGenerationParametersJsonButtonProps = {
  problemId: string;
};

export default function UploadGenerationParametersJsonButton({
  problemId,
}: Readonly<UploadGenerationParametersJsonButtonProps>) {
  const { mutateAsync: setParameters } = useSetProblemGenerationParameters();
  const { data: generationTypes } = useGenerationTypes();

  const handleSubmit = async (parsed: unknown) => {
    const result = generationParametersUploadSchema.safeParse(parsed);
    if (!result.success) {
      throw new Error(formatZodError(result.error));
    }

    await setParameters({
      problemId,
      generationTypes: generationTypes ?? [],
      ...result.data,
    });
  };

  return (
    <JsonUploadDialog
      triggerLabel="Upload JSON"
      title="Upload generation parameters"
      description="Paste or upload JSON describing how hidden test cases are randomly generated for this problem. This is not literal test case values. It is the constraints fed to a seeded generator, such as bounds, length and charset. The value types on offer are the ones listed in the editor type picker."
      exampleJson={exampleJson}
      onSubmit={handleSubmit}
    />
  );
}
