import { useEffect, useState, type ReactElement, type ReactNode } from "react";
import { Animated, View } from "react-native";

import { gameCardStyle } from "./chrome.ts";
import {
  ENTER_DURATION_MS,
  ENTER_TRANSLATE_Y,
  readReducedMotion,
  subscribeReducedMotion,
} from "./motion.ts";

/**
 * Shared game-card container with optional enter motion.
 * @param props - Card children and motion flags.
 * @returns Game card element.
 */
export function GameCard(props: {
  readonly children: ReactNode;
  readonly animateEnter?: boolean;
}): ReactElement {
  const animateEnter = props.animateEnter === true;
  const [reducedMotion, setReducedMotion] = useState<boolean | undefined>(
    animateEnter ? undefined : false,
  );
  const [opacity] = useState(() => new Animated.Value(1));
  const [translateY] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let cancelled = false;
    void readReducedMotion().then((value) => {
      if (!cancelled) {
        setReducedMotion(value);
      }
      return value;
    });
    const unsubscribe = subscribeReducedMotion((value) => {
      setReducedMotion(value);
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (
      !animateEnter ||
      reducedMotion === true ||
      reducedMotion === undefined
    ) {
      opacity.setValue(1);
      translateY.setValue(0);
      return;
    }
    opacity.setValue(0);
    translateY.setValue(ENTER_TRANSLATE_Y);
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: ENTER_DURATION_MS,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: ENTER_DURATION_MS,
        useNativeDriver: true,
      }),
    ]).start();
  }, [animateEnter, opacity, reducedMotion, translateY]);

  if (!animateEnter) {
    return <View style={gameCardStyle}>{props.children}</View>;
  }

  return (
    <Animated.View
      style={[gameCardStyle, { opacity, transform: [{ translateY }] }]}
    >
      {props.children}
    </Animated.View>
  );
}
