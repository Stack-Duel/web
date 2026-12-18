type InputModule = typeof import("@/shared/components/ui/input");

export const renderCounts = new Map<string, number>();

export function countingInput(actual: InputModule): InputModule {
  return {
    ...actual,
    Input: (props: React.ComponentProps<typeof actual.Input>) => {
      const key = `input:${props.id ?? props["aria-label"] ?? "unknown"}`;
      renderCounts.set(key, (renderCounts.get(key) ?? 0) + 1);
      return <actual.Input {...props} />;
    },
  };
}
