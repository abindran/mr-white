import { useEffect, useState, type ReactElement } from "react";
import { AppState, Pressable, StyleSheet, Text, View } from "react-native";

import { currentHolder } from "../engine/index.ts";
import { useSession } from "../session/SessionProvider.tsx";
import {
  inkTextStyle,
  mutedTextStyle,
  onPrimaryTextStyle,
  primaryPillStyle,
  revealSpotlightStyle,
  secondaryPillStyle,
  spotlightPanelStyle,
} from "../ui/chrome.ts";
import { GameCard } from "../ui/GameCard.tsx";
import { primaryPressOpacity } from "../ui/motion.ts";
import { PlayStage } from "../ui/PlayStage.tsx";
import { tokens } from "../ui/tokens.ts";

/**
 * Private reveal screen for the device holder only.
 * @returns Reveal screen element.
 */
export function RevealScreen(): ReactElement {
  const { session, dispatch } = useSession();
  const [holding, setHolding] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (next) => {
      if (next !== "active") {
        setHolding(false);
        setShown(false);
      }
    });
    return () => {
      subscription.remove();
    };
  }, []);

  if (session === null) {
    return <View />;
  }
  const holder = currentHolder(session) ?? "Unknown";
  const player = session.players.find((entry) => entry.name === holder);
  const secret =
    player === undefined ? "No word" : (player.word ?? "You have no word");
  const revealed = holding || shown;
  const holderCue = `${holder}, your secret`;
  return (
    <PlayStage
      focal={
        <GameCard animateEnter>
          <Text
            accessibilityRole="header"
            style={[styles.header, inkTextStyle]}
          >
            {holderCue}
          </Text>
          <View style={[spotlightPanelStyle, revealSpotlightStyle]}>
            {revealed ? (
              <Text
                accessibilityLabel={`Your secret is ${secret}`}
                style={[styles.secret, inkTextStyle]}
              >
                {secret}
              </Text>
            ) : (
              <Text accessibilityLabel="Secret covered" style={mutedTextStyle}>
                Secret covered
              </Text>
            )}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hold to reveal"
            onPressIn={() => {
              setHolding(true);
            }}
            onPressOut={() => {
              setHolding(false);
            }}
            onTouchCancel={() => {
              setHolding(false);
            }}
            onHoverOut={() => {
              setHolding(false);
            }}
            style={({ pressed }) => [
              primaryPillStyle,
              { opacity: primaryPressOpacity(pressed) },
            ]}
          >
            <Text accessible={false} style={onPrimaryTextStyle}>
              Hold to reveal
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Show secret"
            onPress={() => {
              setShown((current) => !current);
            }}
            style={({ pressed }) => [
              secondaryPillStyle,
              { opacity: primaryPressOpacity(pressed) },
            ]}
          >
            <Text accessible={false} style={inkTextStyle}>
              Show secret
            </Text>
          </Pressable>
        </GameCard>
      }
      footer={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Hide secret"
          onPress={() => {
            setHolding(false);
            setShown(false);
            dispatch({ type: "dismissReveal" });
          }}
          style={({ pressed }) => [
            primaryPillStyle,
            { opacity: primaryPressOpacity(pressed) },
          ]}
        >
          <Text accessible={false} style={onPrimaryTextStyle}>
            Hide secret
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
    textAlign: "center",
  },
  secret: {
    fontSize: tokens.type.secret.fontSize,
    fontWeight: tokens.type.secret.fontWeight,
    textAlign: "center",
  },
});
