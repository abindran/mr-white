import { Link } from "expo-router";
import Head from "expo-router/head";
import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { PlayRouter } from "../screens/PlayRouter.tsx";
import { useSession } from "../session/SessionProvider.tsx";
import {
  HOME_BODY,
  HOME_DESCRIPTION,
  HOME_TITLE,
  buildHomeJsonLd,
  canonicalUrlFor,
} from "../seo/constants.ts";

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
      <View style={styles.flex}>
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
      </View>
    );
  }

  return (
    <View style={styles.container}>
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
      <Text accessibilityRole="header">{HOME_TITLE}</Text>
      <Text>{HOME_BODY}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Start setup"
        onPress={goSetup}
        style={styles.button}
      >
        <Text accessible={false}>Start setup</Text>
      </Pressable>
      <Link href="/rules" accessibilityRole="link">
        How to play
      </Link>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open scoreboard"
        onPress={goScoreboard}
        style={styles.button}
      >
        <Text accessible={false}>Scoreboard</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 16,
  },
  button: {
    padding: 12,
    backgroundColor: "#ddd",
  },
});
