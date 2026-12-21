import { useState, type ReactElement } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { useSession } from "../session/SessionProvider.tsx";
import {
  inkTextStyle,
  inputStyle,
  mutedTextStyle,
  onPrimaryTextStyle,
  primaryPillStyle,
} from "../ui/chrome.ts";
import { GameCard } from "../ui/GameCard.tsx";
import { primaryPressOpacity } from "../ui/motion.ts";
import { ThumbZoneFooter } from "../ui/ThumbZoneFooter.tsx";

/**
 * Mr. White guess screen that never shows the civilian word.
 * @returns Guess screen element.
 */
export function GuessScreen(): ReactElement {
  const { dispatch } = useSession();
  const [guess, setGuess] = useState("");
  return (
    <View style={styles.stage}>
      <GameCard animateEnter>
        <Text accessibilityRole="header" style={[styles.header, inkTextStyle]}>
          Mr. White guess
        </Text>
        <Text style={mutedTextStyle}>Civilian word</Text>
        <TextInput
          accessibilityLabel="Civilian word guess"
          placeholder="Civilian word"
          value={guess}
          onChangeText={setGuess}
          style={inputStyle}
        />
      </GameCard>
      <ThumbZoneFooter>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Submit guess"
          onPress={() => {
            dispatch({ type: "submitGuess", guess });
          }}
          style={({ pressed }) => [
            primaryPillStyle,
            { opacity: primaryPressOpacity(pressed) },
          ]}
        >
          <Text style={onPrimaryTextStyle}>Submit guess</Text>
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
