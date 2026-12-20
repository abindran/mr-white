import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { currentHolder, currentVoteTargets } from "../engine/index.ts";
import { useSession } from "../session/SessionProvider.tsx";
import {
  inkTextStyle,
  onPrimaryTextStyle,
  primaryPillStyle,
} from "../ui/chrome.ts";
import { GameCard } from "../ui/GameCard.tsx";
import { primaryPressOpacity } from "../ui/motion.ts";

/**
 * Private vote or revote screen for the current voter.
 * @returns Vote screen element.
 */
export function VoteScreen(): ReactElement {
  const { session, dispatch } = useSession();
  if (session === null) {
    return <View />;
  }
  const voter = currentHolder(session) ?? "";
  const targets = currentVoteTargets(session);
  const title = session.stage === "Revote" ? "Revote" : "Vote";
  return (
    <GameCard animateEnter>
      <Text accessibilityRole="header" style={[styles.header, inkTextStyle]}>
        {title}
      </Text>
      <Text accessibilityLabel={`Voter ${voter}`} style={inkTextStyle}>
        {voter}, cast your vote
      </Text>
      {targets.map((target) => (
        <Pressable
          key={target}
          accessibilityRole="button"
          accessibilityLabel={`Vote for ${target}`}
          onPress={() => {
            dispatch({ type: "castVote", target });
          }}
          style={({ pressed }) => [
            primaryPillStyle,
            { opacity: primaryPressOpacity(pressed) },
          ]}
        >
          <Text style={onPrimaryTextStyle}>{target}</Text>
        </Pressable>
      ))}
    </GameCard>
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: 24,
    fontWeight: "800",
  },
});
