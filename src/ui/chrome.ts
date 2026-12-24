import { StyleSheet } from "react-native";

import { tokens } from "./tokens.ts";

/**
 * Shared game-card chrome built from the locked tokens.
 */
export const gameCardStyle = StyleSheet.create({
  card: {
    backgroundColor: tokens.color.card,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.card,
    borderWidth: tokens.border.cardWidth,
    elevation: tokens.shadow.card.elevation,
    gap: 12,
    padding: tokens.space.cardPadding,
    shadowColor: tokens.shadow.card.color,
    shadowOffset: tokens.shadow.card.offset,
    shadowOpacity: tokens.shadow.card.opacity,
    shadowRadius: tokens.shadow.card.radius,
    width: "100%",
  },
}).card;

/**
 * Shared primary pill chrome. Render this only on a game card.
 */
export const primaryPillStyle = StyleSheet.create({
  pill: {
    alignItems: "center",
    backgroundColor: tokens.color.primary,
    borderRadius: tokens.radius.pill,
    justifyContent: "center",
    minHeight: tokens.size.tapMin,
    minWidth: tokens.size.tapMin,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
}).pill;

/**
 * Shared secondary pill chrome with an essential control border.
 */
export const secondaryPillStyle = StyleSheet.create({
  pill: {
    alignItems: "center",
    backgroundColor: tokens.color.card,
    borderColor: tokens.color.controlBorder,
    borderRadius: tokens.radius.pill,
    borderWidth: tokens.border.cardWidth,
    justifyContent: "center",
    minHeight: tokens.size.tapMin,
    minWidth: tokens.size.tapMin,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
}).pill;

/**
 * Shared text-input chrome with an essential control border.
 */
export const inputStyle = StyleSheet.create({
  input: {
    backgroundColor: tokens.color.card,
    borderColor: tokens.color.controlBorder,
    borderRadius: 12,
    borderWidth: tokens.border.cardWidth,
    color: tokens.color.ink,
    minHeight: tokens.size.tapMin,
    minWidth: tokens.size.tapMin,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
}).input;

/**
 * Primary body text on page or card surfaces.
 */
export const inkTextStyle = StyleSheet.create({
  text: {
    color: tokens.color.ink,
  },
}).text;

/**
 * Secondary body text on page or card surfaces.
 */
export const mutedTextStyle = StyleSheet.create({
  text: {
    color: tokens.color.inkMuted,
  },
}).text;

/**
 * Label text that sits on a primary pill fill.
 */
export const onPrimaryTextStyle = StyleSheet.create({
  text: {
    color: tokens.color.onPrimary,
    fontWeight: "700",
  },
}).text;

/**
 * Shared destructive pill chrome for irreversible actions.
 */
export const destructivePillStyle = StyleSheet.create({
  pill: {
    alignItems: "center",
    backgroundColor: tokens.color.destructive,
    borderRadius: tokens.radius.pill,
    justifyContent: "center",
    minHeight: tokens.size.tapMin,
    minWidth: tokens.size.tapMin,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
}).pill;

/**
 * Label text that sits on a destructive pill fill.
 */
export const onDestructiveTextStyle = StyleSheet.create({
  text: {
    color: tokens.color.onDestructive,
    fontWeight: "700",
  },
}).text;

/**
 * Text-input chrome with the locked error border.
 */
export const errorInputStyle = StyleSheet.create({
  input: {
    backgroundColor: tokens.color.card,
    borderColor: tokens.color.errorBorder,
    borderRadius: 12,
    borderWidth: tokens.border.cardWidth,
    color: tokens.color.ink,
    minHeight: tokens.size.tapMin,
    minWidth: tokens.size.tapMin,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
}).input;

/**
 * Outlined vote-choice chrome. Never uses the primary fill.
 */
export const outlinedChoiceStyle = StyleSheet.create({
  choice: {
    alignItems: "center",
    backgroundColor: tokens.color.card,
    borderColor: tokens.color.controlBorder,
    borderRadius: 12,
    borderWidth: tokens.border.cardWidth,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    minHeight: tokens.size.tapMin,
    minWidth: tokens.size.tapMin,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
}).choice;

/**
 * Selected outlined choice with a thicker essential border.
 */
export const outlinedChoiceSelectedStyle = StyleSheet.create({
  choice: {
    alignItems: "center",
    backgroundColor: tokens.color.chipCoral,
    borderColor: tokens.color.controlBorder,
    borderRadius: 12,
    borderWidth: tokens.border.selected,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    minHeight: tokens.size.tapMin,
    minWidth: tokens.size.tapMin,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
}).choice;

/**
 * Role chip fills and matching accent ink.
 */
export const roleChipStyles = {
  Civilian: {
    backgroundColor: tokens.color.chipIndigo,
    color: tokens.color.accentIndigo,
  },
  Undercover: {
    backgroundColor: tokens.color.chipTeal,
    color: tokens.color.accentTeal,
  },
  MrWhite: {
    backgroundColor: tokens.color.chipAmber,
    color: tokens.color.accentAmber,
  },
} as const;

/**
 * Shared role-chip container chrome.
 */
export const roleChipBoxStyle = StyleSheet.create({
  chip: {
    alignSelf: "flex-start",
    borderRadius: tokens.radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
}).chip;

/**
 * Error alert copy using the locked error ink.
 */
export const errorTextStyle = StyleSheet.create({
  text: {
    color: tokens.color.error,
    fontWeight: "700",
  },
}).text;

/**
 * Card-child spotlight panel using locked polish spacing and radius.
 */
export const spotlightPanelStyle = StyleSheet.create({
  panel: {
    alignItems: "center",
    borderRadius: tokens.radius.spotlight,
    gap: tokens.space.row,
    padding: tokens.space.spotlight,
    width: "100%",
  },
}).panel;

/**
 * Clue Round current-speaker spotlight fill.
 */
export const clueSpotlightStyle = StyleSheet.create({
  panel: {
    backgroundColor: tokens.color.chipAmber,
  },
}).panel;

/**
 * Reveal secret spotlight fill.
 */
export const revealSpotlightStyle = StyleSheet.create({
  panel: {
    backgroundColor: tokens.color.chipCoral,
  },
}).panel;

/**
 * Current-speaker status pill chrome with no essential border.
 */
export const speakingPillStyle = StyleSheet.create({
  pill: {
    backgroundColor: tokens.color.chipAmber,
    borderRadius: tokens.radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
}).pill;

/**
 * Already-spoken status pill chrome with an essential control border.
 */
export const spokenPillStyle = StyleSheet.create({
  pill: {
    backgroundColor: tokens.color.card,
    borderColor: tokens.color.controlBorder,
    borderRadius: tokens.radius.pill,
    borderWidth: tokens.border.cardWidth,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
}).pill;

/**
 * Upcoming-speaker status pill chrome with an essential control border.
 */
export const upcomingPillStyle = StyleSheet.create({
  pill: {
    backgroundColor: tokens.color.card,
    borderColor: tokens.color.controlBorder,
    borderRadius: tokens.radius.pill,
    borderWidth: tokens.border.cardWidth,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
}).pill;

/**
 * Summary words-pair panel using page fill and spotlight spacing.
 */
export const summaryWordsPairStyle = StyleSheet.create({
  panel: {
    backgroundColor: tokens.color.page,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.spotlight,
    borderWidth: tokens.border.cardWidth,
    gap: tokens.space.row,
    padding: tokens.space.spotlight,
  },
}).panel;
