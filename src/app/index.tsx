import Head from "expo-router/head";
import type { ReactElement } from "react";
import { StyleSheet, Text, View } from "react-native";

import {
  CANONICAL_ORIGIN,
  HOME_DESCRIPTION,
  HOME_TITLE,
  buildHomeJsonLd,
} from "../seo/constants";

/**
 * Home shell screen for Mr. White.
 * @returns The shell screen element.
 */
export default function HomeScreen(): ReactElement {
  const jsonLd = buildHomeJsonLd();
  const canonical = `${CANONICAL_ORIGIN}/`;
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
