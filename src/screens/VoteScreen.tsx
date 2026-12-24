import { useState, type ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { currentHolder, currentVoteTargets } from "../engine/index.ts";
import { useSession } from "../session/SessionProvider.tsx";
import {
  inkTextStyle,
  onPrimaryTextStyle,
  outlinedChoiceSelectedStyle,
  outlinedChoiceStyle,
  primaryPillStyle,
} from "../ui/chrome.ts";
import { GameCard } from "../ui/GameCard.tsx";
import { primaryPressOpacity } from "../ui/motion.ts";
import { PlayStage } from "../ui/PlayStage.tsx";
import { tokens } from "../ui/tokens.ts";

/**
 * Private vote or revote screen for the current voter.
 * @returns Vote screen element.
 */
export function VoteScreen(): ReactElement {
  const { session, dispatch } = useSession();
  const [selected, setSelected] = useState<string | null>(null);
  if (session === null) {
    return <View />;
  }
  const voter = currentHolder(session) ?? "";
  const targets = currentVoteTargets(session);
  const title = session.stage === "Revote" ? "Revote" : "Vote";
  const confirmDisabled = selected === null;
  return (
    <PlayStage
      focal={
        <GameCard animateEnter>
          <Text
            accessibilityRole="header"
            style={[styles.header, inkTextStyle]}
          >
            {title}
          </Text>
          <Text accessibilityLabel={`Voter ${voter}`} style={inkTextStyle}>
            {voter}, cast your vote
          </Text>
          {targets.map((target) => {
            const isSelected = selected === target;
            return (
              <Pressable
                key={target}
                accessibilityRole="button"
                accessibilityLabel={`Vote for ${target}`}
                accessibilityState={{ selected: isSelected }}
                onPress={() => {
                  setSelected(target);
                }}
                style={({ pressed }) => [
                  isSelected
                    ? outlinedChoiceSelectedStyle
                    : outlinedChoiceStyle,
                  { opacity: primaryPressOpacity(pressed) },
                ]}
              >
                <Text style={inkTextStyle}>
                  {isSelected ? `✓ Vote for ${target}` : `Vote for ${target}`}
                </Text>
              </Pressable>
            );
          })}
        </GameCard>
      }
      footer={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Confirm vote"
          accessibilityState={{ disabled: confirmDisabled }}
          onPress={() => {
            if (selected === null) {
              return;
            }
            dispatch({ type: "castVote", target: selected });
          }}
          style={({ pressed }) => [
            primaryPillStyle,
            {
              opacity: confirmDisabled ? 0.5 : primaryPressOpacity(pressed),
            },
          ]}
        >
          <Text accessible={false} style={onPrimaryTextStyle}>
            Confirm vote
          </Text>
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
});
