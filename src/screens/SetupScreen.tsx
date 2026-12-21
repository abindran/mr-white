import { useState, type ReactElement } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useSession } from "../session/SessionProvider.tsx";
import { autoSuggestRoles } from "../setup/autoSuggestRoles.ts";
import { clampRoleStepper, type RoleKey } from "../setup/clampRoleStepper.ts";
import {
  freshDefaults,
  nextUnusedDefaultName,
} from "../setup/freshDefaults.ts";
import { setupErrorTargets } from "../setup/setupErrorTargets.ts";
import {
  errorInputStyle,
  errorTextStyle,
  inkTextStyle,
  inputStyle,
  mutedTextStyle,
  onPrimaryTextStyle,
  primaryPillStyle,
  secondaryPillStyle,
} from "../ui/chrome.ts";
import { GameCard } from "../ui/GameCard.tsx";
import { primaryPressOpacity } from "../ui/motion.ts";
import { tokens } from "../ui/tokens.ts";

/**
 * Setup screen for roster names, steppers, and role distribution.
 * @returns Setup screen element.
 */
export function SetupScreen(): ReactElement {
  const {
    startSetup,
    validationError,
    validationCode,
    goLanding,
    rememberedGroup,
    skipRememberedPrefill,
  } = useSession();
  const defaults = freshDefaults();
  const [names, setNames] = useState<string[]>(defaults.names);
  const [civilians, setCivilians] = useState(defaults.civilians);
  const [undercovers, setUndercovers] = useState(defaults.undercovers);
  const [mrWhites, setMrWhites] = useState(defaults.mrWhites);
  const prefillToken = skipRememberedPrefill
    ? "skip"
    : rememberedGroup === null
      ? "none"
      : JSON.stringify(rememberedGroup);
  const [appliedPrefill, setAppliedPrefill] = useState("none");
  const [dirty, setDirty] = useState(false);
  if (appliedPrefill !== prefillToken) {
    setAppliedPrefill(prefillToken);
    if (!dirty) {
      if (skipRememberedPrefill || rememberedGroup === null) {
        const next = freshDefaults();
        setNames(next.names);
        setCivilians(next.civilians);
        setUndercovers(next.undercovers);
        setMrWhites(next.mrWhites);
      } else {
        setNames([...rememberedGroup.names]);
        setCivilians(rememberedGroup.civilians);
        setUndercovers(rememberedGroup.undercovers);
        setMrWhites(rememberedGroup.mrWhites);
      }
    }
  }

  const targets = setupErrorTargets(validationCode, names);
  const rosterLength = names.length;

  const applySplit = (split: {
    civilians: number;
    undercovers: number;
    mrWhites: number;
  }): void => {
    setCivilians(split.civilians);
    setUndercovers(split.undercovers);
    setMrWhites(split.mrWhites);
  };

  const onAddPlayer = (): void => {
    setDirty(true);
    const nextNames = [...names, nextUnusedDefaultName(names)];
    setNames(nextNames);
    applySplit(autoSuggestRoles(nextNames.length));
  };

  const onRemovePlayer = (index: number): void => {
    setDirty(true);
    const nextNames = names.filter((_name, nameIndex) => nameIndex !== index);
    setNames(nextNames);
    applySplit(autoSuggestRoles(nextNames.length));
  };

  const onStepper = (role: RoleKey, delta: 1 | -1): void => {
    setDirty(true);
    applySplit(
      clampRoleStepper(
        rosterLength,
        { civilians, undercovers, mrWhites },
        role,
        delta,
      ),
    );
  };

  const onStart = (): void => {
    void startSetup({
      playerCount: names.length,
      names,
      civilians,
      undercovers,
      mrWhites,
    });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.avoid}
    >
      <GameCard animateEnter>
        <Text accessibilityRole="header" style={[styles.header, inkTextStyle]}>
          Setup
        </Text>
        {names.map((name, index) => {
          const ordinal = index + 1;
          const nameInvalid = targets.nameIndexes.includes(index);
          return (
            <View key={`player-${String(ordinal)}`} style={styles.row}>
              <Text style={mutedTextStyle} accessible={false}>
                {`Player ${String(ordinal)}`}
              </Text>
              <TextInput
                accessibilityLabel={`Player name ${String(ordinal)}`}
                value={name}
                onChangeText={(value) => {
                  setDirty(true);
                  setNames((current) =>
                    current.map((entry, entryIndex) =>
                      entryIndex === index ? value : entry,
                    ),
                  );
                }}
                style={[
                  nameInvalid ? errorInputStyle : inputStyle,
                  styles.grow,
                ]}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove player ${String(ordinal)}`}
                accessibilityState={{ disabled: rosterLength <= 3 }}
                disabled={rosterLength <= 3}
                onPress={() => {
                  onRemovePlayer(index);
                }}
                style={({ pressed }) => [
                  secondaryPillStyle,
                  { opacity: primaryPressOpacity(pressed) },
                ]}
              >
                <Text accessible={false} style={inkTextStyle}>
                  Remove
                </Text>
              </Pressable>
            </View>
          );
        })}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add player"
          accessibilityState={{ disabled: rosterLength >= 10 }}
          disabled={rosterLength >= 10}
          onPress={onAddPlayer}
          style={({ pressed }) => [
            secondaryPillStyle,
            { opacity: primaryPressOpacity(pressed) },
          ]}
        >
          <Text accessible={false} style={inkTextStyle}>
            Add player
          </Text>
        </Pressable>
        <RoleStepper
          caption="Civilians"
          valueLabel="Civilian count"
          value={civilians}
          increaseLabel="Increase Civilian count"
          decreaseLabel="Decrease Civilian count"
          invalid={targets.civilians}
          onIncrease={() => {
            onStepper("civilians", 1);
          }}
          onDecrease={() => {
            onStepper("civilians", -1);
          }}
        />
        <RoleStepper
          caption="Undercovers"
          valueLabel="Undercover count"
          value={undercovers}
          increaseLabel="Increase Undercover count"
          decreaseLabel="Decrease Undercover count"
          invalid={targets.undercovers}
          onIncrease={() => {
            onStepper("undercovers", 1);
          }}
          onDecrease={() => {
            onStepper("undercovers", -1);
          }}
        />
        <RoleStepper
          caption="Mr. White"
          valueLabel="Mr White count"
          value={mrWhites}
          increaseLabel="Increase Mr White count"
          decreaseLabel="Decrease Mr White count"
          invalid={targets.mrWhites}
          onIncrease={() => {
            onStepper("mrWhites", 1);
          }}
          onDecrease={() => {
            onStepper("mrWhites", -1);
          }}
        />
        {validationError === null ? null : (
          <Text accessibilityRole="alert" style={errorTextStyle}>
            {`! ${validationError}`}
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
    </KeyboardAvoidingView>
  );
}

function RoleStepper(props: {
  readonly caption: string;
  readonly valueLabel: string;
  readonly value: number;
  readonly increaseLabel: string;
  readonly decreaseLabel: string;
  readonly invalid: boolean;
  readonly onIncrease: () => void;
  readonly onDecrease: () => void;
}): ReactElement {
  return (
    <View style={props.invalid ? [styles.row, errorInputStyle] : styles.row}>
      <Text style={[mutedTextStyle, styles.grow]} accessible={false}>
        {props.caption}
      </Text>
      <View style={styles.stepperControls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={props.decreaseLabel}
          onPress={props.onDecrease}
          style={({ pressed }) => [
            secondaryPillStyle,
            styles.stepperButton,
            { opacity: primaryPressOpacity(pressed) },
          ]}
        >
          <Text accessible={false} style={inkTextStyle}>
            −
          </Text>
        </Pressable>
        <Text
          accessibilityLabel={props.valueLabel}
          style={[
            props.invalid ? errorTextStyle : inkTextStyle,
            styles.stepperValue,
          ]}
        >
          {String(props.value)}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={props.increaseLabel}
          onPress={props.onIncrease}
          style={({ pressed }) => [
            secondaryPillStyle,
            styles.stepperButton,
            { opacity: primaryPressOpacity(pressed) },
          ]}
        >
          <Text accessible={false} style={inkTextStyle}>
            +
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  avoid: {
    flexGrow: 1,
    width: "100%",
  },
  header: {
    fontSize: 24,
    fontWeight: "800",
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  grow: {
    flex: 1,
  },
  stepperControls: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  stepperButton: {
    paddingHorizontal: 0,
    width: tokens.size.tapMin,
  },
  stepperValue: {
    minWidth: 24,
    textAlign: "center",
  },
});
