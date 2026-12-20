import { Link } from "expo-router";
import Head from "expo-router/head";
import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text } from "react-native";

import { PlayRouter } from "../screens/PlayRouter.tsx";
import { useSession } from "../session/SessionProvider.tsx";
import {
  HOME_BODY,
  HOME_DESCRIPTION,
  HOME_TITLE,
  buildHomeJsonLd,
  canonicalUrlFor,
} from "../seo/constants.ts";
import {
  inkTextStyle,
  onPrimaryTextStyle,
  primaryPillStyle,
  secondaryPillStyle,
} from "../ui/chrome.ts";
import { GameCard } from "../ui/GameCard.tsx";
import { primaryPressOpacity } from "../ui/motion.ts";
import { ScreenShell } from "../ui/ScreenShell.tsx";
import { tokens } from "../ui/tokens.ts";

/**
 * Play-entry landing and in-app session host for `/`.
 * @returns The home route element.
 */
export default function HomeScreen(): ReactElement {
  const { view, goSetup, goScoreboard } = useSession();
  const jsonLd = buildHomeJsonLd();
  const canonical = canonicalUrlFor("/");

  if (view !== "landing") {
    return (
      <>
        <Head>
          <title>{HOME_TITLE}</title>
          <meta name="description" content={HOME_DESCRIPTION} />
          <link rel="canonical" href={canonical} />
          <meta property="og:title" content={HOME_TITLE} />
          <meta property="og:description" content={HOME_DESCRIPTION} />
          <meta property="og:type" content="website" />
          <meta property="og:url" content={canonical} />
          <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        </Head>
        <PlayRouter />
      </>
    );
  }

  return (
    <ScreenShell>
      <Head>
        <title>{HOME_TITLE}</title>
        <meta name="description" content={HOME_DESCRIPTION} />
        <link rel="canonical" href={canonical} />
        <meta property="og:title" content={HOME_TITLE} />
        <meta property="og:description" content={HOME_DESCRIPTION} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonical} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Head>
      <GameCard animateEnter>
        <Text accessibilityRole="header" style={[styles.header, inkTextStyle]}>
          {HOME_TITLE}
        </Text>
        <Text style={inkTextStyle}>{HOME_BODY}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Start setup"
          onPress={goSetup}
          style={({ pressed }) => [
            primaryPillStyle,
            { opacity: primaryPressOpacity(pressed) },
          ]}
        >
          <Text accessible={false} style={onPrimaryTextStyle}>
            Start setup
          </Text>
        </Pressable>
        <Link href="/rules" accessibilityRole="link" style={styles.link}>
          How to play
        </Link>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open scoreboard"
          onPress={goScoreboard}
          style={({ pressed }) => [
            secondaryPillStyle,
            { opacity: primaryPressOpacity(pressed) },
          ]}
        >
          <Text accessible={false} style={inkTextStyle}>
            Scoreboard
          </Text>
        </Pressable>
      </GameCard>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: 28,
    fontWeight: "800",
  },
  link: {
    color: tokens.color.accentIndigo,
    fontWeight: "700",
    minHeight: tokens.size.tapMin,
    paddingVertical: 10,
  },
});
