/**
 * Locked light-mode visual tokens for the playful card UI.
 */
export const tokens = {
  color: {
    page: "#FFF7ED",
    card: "#FFFFFF",
    ink: "#172033",
    inkMuted: "#4B5568",
    border: "#E7E0D6",
    controlBorder: "#6B7280",
    primary: "#FF5C3A",
    onPrimary: "#172033",
    accentIndigo: "#4338CA",
    accentTeal: "#0F766E",
    accentAmber: "#B45309",
    chipIndigo: "#EEF0FF",
    chipTeal: "#E6F7F4",
    chipAmber: "#FEF3C7",
    error: "#B91C1C",
    errorBorder: "#B91C1C",
    destructive: "#B91C1C",
    onDestructive: "#FFFFFF",
  },
  radius: {
    card: 20,
    pill: 999,
  },
  space: {
    cardPadding: 20,
    shellTopFallback: 16,
  },
  border: {
    cardWidth: 1.5,
  },
  shadow: {
    card: {
      offset: { width: 0, height: 4 },
      radius: 12,
      opacity: 0.12,
      color: "#172033",
      elevation: 4,
    },
  },
  size: {
    tapMin: 44,
  },
} as const;
