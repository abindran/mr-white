import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import type { ReactElement } from "react";

import { SessionProvider } from "../session/SessionProvider.tsx";

/**
 * Root layout for the Mr. White app.
 * @returns The root stack layout.
 */
export default function RootLayout(): ReactElement {
  return (
    <SessionProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </SessionProvider>
  );
}
