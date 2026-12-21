import { useState, type ReactElement } from "react";
import { Pressable, StyleSheet, Text, TextInput } from "react-native";

import { useSession } from "../session/SessionProvider.tsx";
import {
  inkTextStyle,
  inputStyle,
  mutedTextStyle,
  onPrimaryTextStyle,
  primaryPillStyle,
  secondaryPillStyle,
} from "../ui/chrome.ts";
import { GameCard } from "../ui/GameCard.tsx";
import { primaryPressOpacity } from "../ui/motion.ts";

/**
 * Setup screen for player count, names, and role distribution.
 * @returns Setup screen element.
 */
export function SetupScreen(): ReactElement {
  const { startSetup, validationError, goLanding } = useSession();
  const [playerCount, setPlayerCount] = useState(4);
  const [namesText, setNamesText] = useState("Ada, Bea, Cal, Deb");
  const [civilians, setCivilians] = useState(2);
  const [undercovers, setUndercovers] = useState(1);
  const [mrWhites, setMrWhites] = useState(1);

  const onStart = (): void => {
    const names = namesText.split(",").map((name) => name.trim());
    void startSetup({
      playerCount,
      names,
      civilians,
      undercovers,
      mrWhites,
    });
  };

  return (
    <GameCard animateEnter>
      <Text accessibilityRole="header" style={[styles.header, inkTextStyle]}>
        Setup
      </Text>
      <Text style={mutedTextStyle} accessible={false}>
        Players
      </Text>
      <TextInput
        accessibilityLabel="Player count"
        keyboardType="number-pad"
        value={String(playerCount)}
        onChangeText={(value) => {
          const next = Number(value);
          if (Number.isSafeInteger(next)) {
            setPlayerCount(next);
          }
        }}
        style={inputStyle}
      />
      <Text style={mutedTextStyle} accessible={false}>
        Player names (comma separated)
      </Text>
      <TextInput
        accessibilityLabel="Player names"
        value={namesText}
        onChangeText={setNamesText}
        style={inputStyle}
      />
      <Text style={mutedTextStyle} accessible={false}>
        Civilians
      </Text>
      <TextInput
        accessibilityLabel="Civilian count"
        keyboardType="number-pad"
        value={String(civilians)}
        onChangeText={(value) => {
          const next = Number(value);
          if (Number.isSafeInteger(next)) {
            setCivilians(next);
          }
        }}
        style={inputStyle}
      />
      <Text style={mutedTextStyle} accessible={false}>
        Undercovers
      </Text>
      <TextInput
        accessibilityLabel="Undercover count"
        keyboardType="number-pad"
        value={String(undercovers)}
        onChangeText={(value) => {
          const next = Number(value);
          if (Number.isSafeInteger(next)) {
            setUndercovers(next);
          }
        }}
        style={inputStyle}
      />
      <Text style={mutedTextStyle} accessible={false}>
        Mr. White
      </Text>
      <TextInput
        accessibilityLabel="Mr White count"
        keyboardType="number-pad"
        value={String(mrWhites)}
        onChangeText={(value) => {
          const next = Number(value);
          if (Number.isSafeInteger(next)) {
            setMrWhites(next);
          }
        }}
        style={inputStyle}
      />
      {validationError === null ? null : (
        <Text accessibilityRole="alert" style={inkTextStyle}>
          {validationError}
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Start session"
        onPress={onStart}
        style={({ pressed }) => [
          primaryPillStyle,
          { opacity: primaryPressOpacity(pressed) },
        ]}
      >
        <Text style={onPrimaryTextStyle} accessible={false}>
          Start session
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back to home"
        onPress={goLanding}
        style={({ pressed }) => [
          secondaryPillStyle,
          { opacity: primaryPressOpacity(pressed) },
        ]}
      >
        <Text accessible={false} style={inkTextStyle}>
          Back to home
        </Text>
      </Pressable>
    </GameCard>
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: 24,
    fontWeight: "800",
  },
});
