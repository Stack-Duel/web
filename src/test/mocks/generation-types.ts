import { vi } from "vitest";
import { buildGenerationTypes } from "@/test/factories/generation-types";
import { http } from "@/test/mocks/http";
import { renderCounts } from "@/test/mocks/render-counting-input";

export function resetGenerationTypeMocks() {
  vi.clearAllMocks();
  http.get.mockResolvedValue(buildGenerationTypes());
  renderCounts.clear();
}
