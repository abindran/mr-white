import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { roleDisplayLabel } from "../engine/index.ts";
import { useSession } from "../session/SessionProvider.tsx";
import {
  inkTextStyle,
  onPrimaryTextStyle,
  primaryPillStyle,
} from "../ui/chrome.ts";
import { GameCard } from "../ui/GameCard.tsx";
import { primaryPressOpacity } from "../ui/motion.ts";
import { PlayStage } from "../ui/PlayStage.tsx";
import { RoleChip } from "../ui/RoleChip.tsx";
import { tokens } from "../ui/tokens.ts";

/**
 * Public elimination screen naming the eliminated player and role.
 * @returns Elimination screen element.
 */
export function EliminationScreen(): ReactElement {
  const { session, dispatch } = useSession();
  if (session?.eliminatedName == null || session.eliminatedRole == null) {
    return <View />;
  }
  const roleLabel = roleDisplayLabel(session.eliminatedRole);
  return (
    <PlayStage
      focal={
        <GameCard animateEnter>
          <Text
            accessibilityRole="header"
            style={[styles.header, inkTextStyle]}
          >
            Eliminated
          </Text>
          <Text
            accessibilityLabel={`${session.eliminatedName} was ${roleLabel}`}
            style={[styles.hero, inkTextStyle]}
          >
            {session.eliminatedName}
          </Text>
          <RoleChip centered role={session.eliminatedRole} />
        </GameCard>
      }
      footer={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Continue after elimination"
          onPress={() => {
            dispatch({ type: "continueElimination" });
          }}
          style={({ pressed }) => [
            primaryPillStyle,
            { opacity: primaryPressOpacity(pressed) },
          ]}
        >
          <Text style={onPrimaryTextStyle}>Continue</Text>
        </Pressable>
      }
    />
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: tokens.type.header.fontSize,
    fontWeight: tokens.type.header.fontWeight,
  },
  hero: {
    fontSize: tokens.type.hero.fontSize,
    fontWeight: tokens.type.hero.fontWeight,
    textAlign: "center",
  },
});
