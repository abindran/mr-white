import { tokens } from "../src/ui/tokens.ts";

function channel(value: number): number {
  const scaled = value / 255;
  return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const value = hex.replace("#", "");
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);
  return (
    0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue)
  );
}

function contrast(foreground: string, background: string): number {
  const first = luminance(foreground);
  const second = luminance(background);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

test("[REQ-VIS-001] token module exports the locked light-mode values", () => {
  expect(tokens.color.page).toBe("#FFF7ED");
  expect(tokens.color.card).toBe("#FFFFFF");
  expect(tokens.color.ink).toBe("#172033");
  expect(tokens.color.inkMuted).toBe("#4B5568");
  expect(tokens.color.border).toBe("#E7E0D6");
  expect(tokens.color.controlBorder).toBe("#6B7280");
  expect(tokens.color.primary).toBe("#FF5C3A");
  expect(tokens.color.onPrimary).toBe("#172033");
  expect(tokens.color.accentIndigo).toBe("#4338CA");
  expect(tokens.color.accentTeal).toBe("#0F766E");
  expect(tokens.color.accentAmber).toBe("#B45309");
  expect(tokens.color.chipIndigo).toBe("#EEF0FF");
  expect(tokens.color.chipTeal).toBe("#E6F7F4");
  expect(tokens.color.chipAmber).toBe("#FEF3C7");
  expect(tokens.color.chipCoral).toBe("#FFE4DC");
  expect(tokens.radius.card).toBe(20);
  expect(tokens.radius.pill).toBe(999);
  expect(tokens.radius.spotlight).toBe(16);
  expect(tokens.space.cardPadding).toBe(20);
  expect(tokens.space.row).toBe(12);
  expect(tokens.space.spotlight).toBe(16);
  expect(tokens.border.cardWidth).toBe(1.5);
  expect(tokens.border.selected).toBe(3);
  expect(tokens.type.homeTitle).toEqual({ fontSize: 32, fontWeight: "800" });
  expect(tokens.type.hero).toEqual({ fontSize: 28, fontWeight: "800" });
  expect(tokens.type.secret).toEqual({ fontSize: 36, fontWeight: "800" });
  expect(tokens.type.header).toEqual({ fontSize: 24, fontWeight: "800" });
  expect(tokens.size.homeAccent).toEqual({ width: 48, height: 4 });
  expect(tokens.shadow.card.offset).toEqual({ width: 0, height: 4 });
  expect(tokens.shadow.card.radius).toBe(12);
  expect(tokens.shadow.card.opacity).toBeCloseTo(0.12);
  expect(tokens.shadow.card.color).toBe("#172033");
  expect(tokens.shadow.card.elevation).toBe(4);
  expect(tokens.size.tapMin).toBe(44);
});

test("[REQ-VIS-001] locked contrast pairs meet WCAG 2.2 AA", () => {
  expect(contrast(tokens.color.ink, tokens.color.page)).toBeGreaterThanOrEqual(
    4.5,
  );
  expect(contrast(tokens.color.ink, tokens.color.card)).toBeGreaterThanOrEqual(
    4.5,
  );
  expect(
    contrast(tokens.color.inkMuted, tokens.color.page),
  ).toBeGreaterThanOrEqual(4.5);
  expect(
    contrast(tokens.color.inkMuted, tokens.color.card),
  ).toBeGreaterThanOrEqual(4.5);
  expect(
    contrast(tokens.color.onPrimary, tokens.color.primary),
  ).toBeGreaterThanOrEqual(4.5);
  expect(
    contrast(tokens.color.accentIndigo, tokens.color.chipIndigo),
  ).toBeGreaterThanOrEqual(4.5);
  expect(
    contrast(tokens.color.accentTeal, tokens.color.chipTeal),
  ).toBeGreaterThanOrEqual(4.5);
  expect(
    contrast(tokens.color.accentAmber, tokens.color.chipAmber),
  ).toBeGreaterThanOrEqual(4.5);
  expect(
    contrast(tokens.color.primary, tokens.color.card),
  ).toBeGreaterThanOrEqual(3);
  expect(
    contrast(tokens.color.controlBorder, tokens.color.page),
  ).toBeGreaterThanOrEqual(3);
  expect(
    contrast(tokens.color.controlBorder, tokens.color.card),
  ).toBeGreaterThanOrEqual(3);
  expect(
    contrast(tokens.color.ink, tokens.color.chipAmber),
  ).toBeGreaterThanOrEqual(4.5);
  expect(
    contrast(tokens.color.ink, tokens.color.chipCoral),
  ).toBeGreaterThanOrEqual(4.5);
  expect(
    contrast(tokens.color.inkMuted, tokens.color.chipCoral),
  ).toBeGreaterThanOrEqual(4.5);
  expect(
    contrast(tokens.color.controlBorder, tokens.color.chipCoral),
  ).toBeGreaterThanOrEqual(3);
});
