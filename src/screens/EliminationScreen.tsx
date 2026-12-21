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
import { RoleChip } from "../ui/RoleChip.tsx";
import { ThumbZoneFooter } from "../ui/ThumbZoneFooter.tsx";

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
    <View style={styles.stage}>
      <GameCard animateEnter>
        <Text accessibilityRole="header" style={[styles.header, inkTextStyle]}>
          Eliminated
        </Text>
        <Text
          accessibilityLabel={`${session.eliminatedName} was ${roleLabel}`}
          style={[styles.name, inkTextStyle]}
        >
          {session.eliminatedName} was {roleLabel}
        </Text>
        <RoleChip role={session.eliminatedRole} />
      </GameCard>
      <ThumbZoneFooter>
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
      </ThumbZoneFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: 24,
    fontWeight: "800",
  },
  name: {
    fontSize: 22,
    fontWeight: "700",
  },
  stage: {
    flexGrow: 1,
    gap: 12,
    width: "100%",
  },
});
