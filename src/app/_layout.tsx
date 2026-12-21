import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import type { ReactElement } from "react";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { SessionProvider } from "../session/SessionProvider.tsx";
import { tokens } from "../ui/tokens.ts";

const WEB_SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

/**
 * Root layout for the Mr. White app.
 * @returns The root stack layout.
 */
export default function RootLayout(): ReactElement {
  return (
    <SafeAreaProvider
      initialMetrics={Platform.OS === "web" ? WEB_SAFE_AREA_METRICS : null}
    >
      <SessionProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            contentStyle: { backgroundColor: tokens.color.page },
            headerShown: false,
          }}
        />
      </SessionProvider>
    </SafeAreaProvider>
  );
}
