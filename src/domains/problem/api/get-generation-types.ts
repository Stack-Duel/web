import { toAxiosConfig } from "@/shared/lib/request-config";
import { defineQuery } from "@/shared/api/define-query";
import type { RequestConfig } from "@/shared/lib/request-config";
import type { GenerationType } from "../models/generation-value-types";
import { http } from "@/shared/lib/http";

export const getGenerationTypes = ({ signal }: RequestConfig) =>
  http.get<GenerationType[]>(
    "/api/v1/generation-type",
    toAxiosConfig({ signal })
  );

const generationTypesQuery = defineQuery({
  queryKey: () => ["generation-types"],
  queryFn: getGenerationTypes,
  meta: { errorToast: "Error loading generation types" },
});

export const useGenerationTypes = generationTypesQuery.useQuery;
export const useSuspenseGenerationTypes = generationTypesQuery.useSuspenseQuery;
