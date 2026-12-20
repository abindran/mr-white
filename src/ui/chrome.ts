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
