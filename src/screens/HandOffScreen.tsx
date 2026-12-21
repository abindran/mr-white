import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { currentHolder } from "../engine/index.ts";
import type { SessionState } from "../engine/types.ts";
import { useSession } from "../session/SessionProvider.tsx";
import {
  inkTextStyle,
  onPrimaryTextStyle,
  primaryPillStyle,
} from "../ui/chrome.ts";
import { GameCard } from "../ui/GameCard.tsx";
import { primaryPressOpacity } from "../ui/motion.ts";
import { ThumbZoneFooter } from "../ui/ThumbZoneFooter.tsx";

function handOffCopy(session: SessionState): {
  purpose: string;
  progress: string;
} {
  if (session.stage === "HandOffReveal") {
    return {
      purpose: "to see your secret",
      progress: `Player ${String(session.revealIndex + 1)} of ${String(session.playerOrder.length)}`,
    };
  }
  if (session.stage === "HandOffVote") {
    return {
      purpose: "to vote privately",
      progress: `Player ${String(session.voterIndex + 1)} of ${String(session.voteOrder.length)}`,
    };
  }
  if (session.stage === "HandOffRevote") {
    return {
      purpose: "to revote",
      progress: `Player ${String(session.voterIndex + 1)} of ${String(session.voteOrder.length)}`,
    };
  }
  return {
    purpose: "for the final guess",
    progress: "Player 1 of 1",
  };
}

/**
 * Hand-off screen that names the next player and shows no secrets.
 * @returns Hand-off screen element.
 */
export function HandOffScreen(): ReactElement {
  const { session, dispatch } = useSession();
  if (session === null) {
    return <View />;
  }
  const holder = currentHolder(session) ?? "Unknown";
  const copy = handOffCopy(session);
  return (
    <View style={styles.stage}>
      <GameCard>
        <Text accessibilityRole="header" style={[styles.header, inkTextStyle]}>
          Pass the device
        </Text>
        <Text
          accessibilityLabel={`Pass the device to ${holder}`}
          style={inkTextStyle}
        >
          Pass the device to {holder}
        </Text>
        <Text style={inkTextStyle}>{copy.purpose}</Text>
        <Text style={inkTextStyle}>{copy.progress}</Text>
      </GameCard>
      <ThumbZoneFooter>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${holder} is ready`}
          onPress={() => {
            dispatch({ type: "confirmHandOff" });
          }}
          style={({ pressed }) => [
            primaryPillStyle,
            { opacity: primaryPressOpacity(pressed) },
          ]}
        >
          <Text accessible={false} style={onPrimaryTextStyle}>
            {holder} is ready
          </Text>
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
  stage: {
    flexGrow: 1,
    gap: 12,
    width: "100%",
  },
});
