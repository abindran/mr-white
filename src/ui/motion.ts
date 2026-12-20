import { AccessibilityInfo, Platform } from "react-native";

/** Primary press opacity while a pill is held. */
export const PRESS_OPACITY = 0.85;

/** Card and reveal enter duration in milliseconds. */
export const ENTER_DURATION_MS = 220;

/** Card and reveal enter translateY start offset. */
export const ENTER_TRANSLATE_Y = 8;

/**
 * Reads the current reduced-motion preference.
 * @returns True when enter motion should be skipped.
 */
export async function readReducedMotion(): Promise<boolean> {
  if (Platform.OS === "web") {
    if (typeof globalThis !== "undefined" && typeof matchMedia === "function") {
      return matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    return false;
  }
  return AccessibilityInfo.isReduceMotionEnabled();
}

/**
 * Subscribes to reduced-motion changes.
 * @param onChange - Called with the latest reduced-motion flag.
 * @returns Unsubscribe function.
 */
export function subscribeReducedMotion(
  onChange: (reduced: boolean) => void,
): () => void {
  if (Platform.OS === "web") {
    if (typeof globalThis === "undefined" || typeof matchMedia !== "function") {
      return () => {
        return;
      };
    }
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (): void => {
      onChange(media.matches);
    };
    media.addEventListener("change", handler);
    return () => {
      media.removeEventListener("change", handler);
    };
  }
  const subscription = AccessibilityInfo.addEventListener(
    "reduceMotionChanged",
    onChange,
  );
  return () => {
    subscription.remove();
  };
}

/**
 * Opacity for a primary pill while pressed.
 * @param pressed - Whether the pill is currently pressed.
 * @returns Press opacity, or 1 when idle.
 */
export function primaryPressOpacity(pressed: boolean): number {
  return pressed ? PRESS_OPACITY : 1;
}
