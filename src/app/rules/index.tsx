import { Link } from "expo-router";
import Head from "expo-router/head";
import type { ReactElement } from "react";
import { StyleSheet, Text, View } from "react-native";

import {
  RULES_DESCRIPTION,
  RULES_TITLE,
  buildRulesJsonLd,
  canonicalUrlFor,
} from "../../seo/constants.ts";

/**
 * How-to-play rules route for `/rules`.
 * @returns The rules page element.
 */
export default function RulesScreen(): ReactElement {
  const jsonLd = buildRulesJsonLd();
  const canonical = canonicalUrlFor("/rules");
  return (
    <View style={styles.container}>
      <Head>
        <title>{RULES_TITLE}</title>
        <meta name="description" content={RULES_DESCRIPTION} />
        <link rel="canonical" href={canonical} />
        <meta property="og:title" content={RULES_TITLE} />
        <meta property="og:description" content={RULES_DESCRIPTION} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonical} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Head>
      <Text accessibilityRole="header">How to play</Text>
      <Text>
        Setup: enter 3 to 10 unique player names and a role distribution with
        Civilians, Undercovers, and at most one Mr. White.
      </Text>
      <Text>
        Roles: Civilians share one civilian word. Undercovers share a different
        undercover word. Mr. White has no word.
      </Text>
      <Text>
        Hand-off and reveal: pass the device so each player privately sees only
        their own secret, then hide it before the next hand-off.
      </Text>
      <Text>
        Clue rounds: alive players speak one clue each in the seeded speaking
        order. Clues are spoken at the table.
      </Text>
      <Text>
        Voting: every alive player privately votes for someone else. A tie
        triggers one revote among the tied players, then a seeded tie-break if
        needed.
      </Text>
      <Text>
        Elimination: the eliminated player&apos;s role is revealed to the table
        as Civilian, Undercover, or Mr. White.
      </Text>
      <Text>
        Mr. White guess: an eliminated Mr. White gets one guess at the civilian
        word.
      </Text>
      <Text>
        Win conditions: Civilians win when every Undercover and Mr. White is
        gone. Undercovers win when they meet or beat the alive Civilian count.
        Mr. White wins with a correct guess or when only two players remain and
        one is Mr. White.
      </Text>
      <Link href="/" accessibilityRole="link">
        Back to Mr. White
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 10,
  },
});
