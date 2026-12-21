import { Link, router } from "expo-router";
import Head from "expo-router/head";
import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text } from "react-native";

import { useSession } from "../../session/SessionProvider.tsx";
import {
  RULES_DESCRIPTION,
  RULES_TITLE,
  buildRulesJsonLd,
  canonicalUrlFor,
} from "../../seo/constants.ts";
import {
  inkTextStyle,
  mutedTextStyle,
  onPrimaryTextStyle,
  primaryPillStyle,
} from "../../ui/chrome.ts";
import { GameCard } from "../../ui/GameCard.tsx";
import { primaryPressOpacity } from "../../ui/motion.ts";
import { ScreenShell } from "../../ui/ScreenShell.tsx";
import { tokens } from "../../ui/tokens.ts";

const RULE_SECTIONS = [
  {
    heading: "Setup",
    body: "Enter 3 to 10 unique player names and a role distribution with Civilians, Undercovers, and at most one Mr. White.",
  },
  {
    heading: "Roles",
    body: "Civilians share one civilian word. Undercovers share a different undercover word. Mr. White has no word.",
  },
  {
    heading: "Hand-off and reveal",
    body: "Pass the device so each player privately sees only their own secret, then hide it before the next hand-off.",
  },
  {
    heading: "Clue rounds",
    body: "Alive players speak one clue each in the seeded speaking order. Clues are spoken at the table.",
  },
  {
    heading: "Voting",
    body: "Every alive player privately votes for someone else. A tie triggers one revote among the tied players, then a seeded tie-break if needed.",
  },
  {
    heading: "Elimination",
    body: "The eliminated player's role is revealed to the table as Civilian, Undercover, or Mr. White.",
  },
  {
    heading: "Mr. White guess",
    body: "An eliminated Mr. White gets one guess at the civilian word.",
  },
  {
    heading: "Win conditions",
    body: "Civilians win when every Undercover and Mr. White is gone. Undercovers win when they meet or beat the alive Civilian count. Mr. White wins with a correct guess or when only two players remain and one is Mr. White.",
  },
] as const;

/**
 * How-to-play rules route for `/rules`.
 * @returns The rules page element.
 */
export default function RulesScreen(): ReactElement {
  const jsonLd = buildRulesJsonLd();
  const canonical = canonicalUrlFor("/rules");
  const { goSetup } = useSession();
  return (
    <ScreenShell>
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
      <GameCard animateEnter>
        <Link href="/" accessibilityRole="link" style={styles.link}>
          Back to Mr. White
        </Link>
        <Text accessibilityRole="header" style={[styles.title, inkTextStyle]}>
          How to play
        </Text>
        <Text style={mutedTextStyle}>
          Mr. White is a pass-and-play party game. Civilian, Undercover, and Mr.
          White keep secrets hidden until the table is ready to vote.
        </Text>
      </GameCard>
      {RULE_SECTIONS.map((section) => (
        <GameCard key={section.heading}>
          <Text
            accessibilityRole="header"
            style={[styles.section, inkTextStyle]}
          >
            {section.heading}
          </Text>
          <Text style={inkTextStyle}>{section.body}</Text>
        </GameCard>
      ))}
      <GameCard>
        <Link
          href="/"
          accessibilityRole="link"
          accessibilityLabel="Back to Mr. White from rules footer"
          style={styles.link}
        >
          Back home
        </Link>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Start setup from rules footer"
          onPress={() => {
            goSetup();
            router.replace("/");
          }}
          style={({ pressed }) => [
            primaryPillStyle,
            { opacity: primaryPressOpacity(pressed) },
          ]}
        >
          <Text accessible={false} style={onPrimaryTextStyle}>
            Start setup
          </Text>
        </Pressable>
      </GameCard>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 28,
    fontWeight: "800",
  },
  section: {
    fontSize: 20,
    fontWeight: "700",
  },
  link: {
    color: tokens.color.accentIndigo,
    fontWeight: "700",
    minHeight: tokens.size.tapMin,
    paddingVertical: 10,
  },
});
