/**
 * The default banner every account gets. Drawn from theme tokens rather than stored, so it
 * needs no column and no upload, and it inverts with the theme instead of needing the scrim
 * that fixed artwork requires.
 */
export type DefaultBannerStyle = {
  backgroundImage: string;
  backgroundColor: string;
};

export const defaultBannerStyle: DefaultBannerStyle = {
  backgroundColor: "var(--muted)",
  backgroundImage: [
    "linear-gradient(to top, color-mix(in srgb, var(--primary) 16%, transparent) 0%, transparent 72%)",
    "repeating-linear-gradient(135deg, color-mix(in srgb, var(--foreground) 7%, transparent) 0 2px, transparent 2px 12px)",
  ].join(", "),
};
