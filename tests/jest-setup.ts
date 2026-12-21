import type { ReactNode } from "react";

const insetState = { top: 0, right: 0, bottom: 0, left: 0 };

jest.mock("react-native-safe-area-context", () => {
  return {
    SafeAreaProvider: ({ children }: { children: ReactNode }): ReactNode =>
      children,
    SafeAreaView: ({ children }: { children: ReactNode }): ReactNode =>
      children,
    useSafeAreaInsets: (): typeof insetState => insetState,
    initialWindowMetrics: {
      frame: { x: 0, y: 0, width: 390, height: 844 },
      insets: insetState,
    },
  };
});

/**
 * Mutable inset used by ScreenShell tests.
 * @param top - Mocked top inset in pixels.
 */
export function setTestSafeAreaTop(top: number): void {
  insetState.top = top;
}
