import type { ReactElement } from "react";
import { Text, View } from "react-native";

import type { Role } from "../engine/types.ts";
import { roleChipBoxStyle, roleChipStyles } from "./chrome.ts";

/**
 * Labeled role chip using locked fill and ink tokens.
 * @param props - Role to display and optional centering.
 * @returns Role chip element.
 */
export function RoleChip(props: {
  readonly role: Role;
  readonly centered?: boolean;
}): ReactElement {
  const palette = roleChipStyles[props.role];
  const label = props.role === "MrWhite" ? "Mr. White" : props.role;
  return (
    <View
      accessibilityLabel={`${label} role chip`}
      style={[
        roleChipBoxStyle,
        { backgroundColor: palette.backgroundColor },
        props.centered === true ? { alignSelf: "center" } : null,
      ]}
    >
      <Text style={{ color: palette.color, fontWeight: "700" }}>{label}</Text>
    </View>
  );
}
