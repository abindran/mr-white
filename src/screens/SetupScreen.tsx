import { useState, type ReactElement } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { useSession } from "../session/SessionProvider.tsx";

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
    <View style={styles.container}>
      <Text accessibilityRole="header">Setup</Text>
      <Text accessible={false}>Player count</Text>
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
        style={styles.input}
      />
      <Text accessible={false}>Player names (comma separated)</Text>
      <TextInput
        accessibilityLabel="Player names"
        value={namesText}
        onChangeText={setNamesText}
        style={styles.input}
      />
      <Text accessible={false}>Civilians</Text>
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
        style={styles.input}
      />
      <Text accessible={false}>Undercovers</Text>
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
        style={styles.input}
      />
      <Text accessible={false}>Mr. White</Text>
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
        style={styles.input}
      />
      {validationError === null ? null : (
        <Text accessibilityRole="alert">{validationError}</Text>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Start session"
        onPress={onStart}
        style={styles.button}
      >
        <Text accessible={false}>Start session</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back to home"
        onPress={goLanding}
        style={styles.button}
      >
        <Text accessible={false}>Back to home</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 8,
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
