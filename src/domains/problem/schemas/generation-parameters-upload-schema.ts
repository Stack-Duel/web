import { z } from "zod";

const generationParameterUploadItemSchema = z.object({
  name: z.string().min(1, "name is required"),
  valueType: z.string().min(1, "valueType is required"),
  min: z.number().nullable(),
  max: z.number().nullable(),
  lengthMin: z.number().int().nullable(),
  lengthMax: z.number().int().nullable(),
  charset: z.string().nullable(),
  distinct: z.boolean().default(false),
  sorted: z.enum(["ascending", "descending"]).nullable().default(null),
});

export const generationParametersUploadSchema = z.object({
  parameters: z.array(generationParameterUploadItemSchema).min(1),
  outputValueType: z.string().min(1, "outputValueType is required"),
  targetCaseCount: z.number().int().min(1),
  seed: z.number().int(),
});

export type GenerationParametersUpload = z.infer<
  typeof generationParametersUploadSchema
>;
