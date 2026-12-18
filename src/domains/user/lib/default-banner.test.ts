import { describe, expect, it } from "vitest";
import { defaultBannerStyle } from "./default-banner";

describe("defaultBannerStyle", () => {
  it("is a single striped banner, the same for every account", () => {
    expect(defaultBannerStyle.backgroundImage).toContain(
      "repeating-linear-gradient(135deg"
    );
  });

  it("draws from theme tokens so it follows light and dark", () => {
    expect(defaultBannerStyle.backgroundColor).toContain("var(--muted)");
    expect(defaultBannerStyle.backgroundImage).toContain("var(--primary)");
    expect(defaultBannerStyle.backgroundImage).toContain("var(--foreground)");
  });
});
