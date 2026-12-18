import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import type { ReactElement } from "react";

/**
 * Root layout for the Mr. White app.
 * @returns The root stack layout.
 */
export default function RootLayout(): ReactElement {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
