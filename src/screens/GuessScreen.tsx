import { useState, type ReactElement } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useSession } from "../session/SessionProvider.tsx";

/**
 * Mr. White guess screen that never shows the civilian word.
 * @returns Guess screen element.
 */
export function GuessScreen(): ReactElement {
  const { dispatch } = useSession();
  const [guess, setGuess] = useState("");
  return (
    <View style={styles.container}>
      <Text accessibilityRole="header">Mr. White guess</Text>
      <Text>Enter your guess for the civilian word</Text>
      <TextInput
        accessibilityLabel="Civilian word guess"
        value={guess}
        onChangeText={setGuess}
        style={styles.input}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Submit guess"
        onPress={() => {
          dispatch({ type: "submitGuess", guess });
        }}
        style={styles.button}
      >
        <Text>Submit guess</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#333",
    padding: 8,
  },
  button: {
    padding: 12,
    backgroundColor: "#ddd",
    alignItems: "center",
  },
});
