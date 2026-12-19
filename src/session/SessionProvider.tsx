import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";

import {
  createSession,
  reduceSession,
  type SessionAction,
  type SessionState,
  type SetupInput,
  type ValidationError,
  type WordPair,
} from "../engine/index.ts";
import {
  readLastPair,
  writeLastPair,
} from "../persistence/last-pair.ts";
import {
  awardPoints,
  listScoreRows,
  readScoreboard,
  resetScoreboard,
  writeScoreboard,
  type ScoreboardDocument,
} from "../persistence/scoreboard.ts";
import { WORD_LIST } from "../words/list.ts";
import { readSessionSeed } from "./entropy.ts";

/** Top-level in-app view outside or around a session. */
export type AppView = "landing" | "setup" | "play" | "scoreboard";

type SessionContextValue = {
  view: AppView;
  session: SessionState | null;
  validationError: string | null;
  persistenceError: string | null;
  scoreboard: ScoreboardDocument;
  scoreRows: { name: string; score: number }[];
  goLanding: () => void;
  goSetup: () => void;
  goScoreboard: () => void;
  startSetup: (input: Omit<SetupInput, "seed">) => Promise<void>;
  dispatch: (action: SessionAction) => void;
  continueAfterSummary: () => void;
  confirmResetScoreboard: () => Promise<boolean>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

/**
 * Provides session, scoreboard, and navigation state for all targets.
 * @param props - Children.
 * @returns Provider element.
 */
export function SessionProvider(props: {
  children: ReactNode;
}): ReactElement {
  const [view, setView] = useState<AppView>("landing");
  const [session, setSession] = useState<SessionState | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [persistenceError, setPersistenceError] = useState<string | null>(null);
  const [scoreboard, setScoreboard] = useState<ScoreboardDocument>({
    version: 1,
    scores: {},
  });
  const [pendingLastPair, setPendingLastPair] = useState<WordPair | null>(null);
  const scoredKeyRef = useRef<string | null>(null);

  const loadScoreboard = useCallback(async (): Promise<void> => {
    const document = await readScoreboard();
    setScoreboard(document);
  }, []);

  useEffect(() => {
    void loadScoreboard();
  }, [loadScoreboard]);

  const goLanding = useCallback((): void => {
    setView("landing");
    setSession(null);
    setValidationError(null);
    scoredKeyRef.current = null;
  }, []);

  const goSetup = useCallback((): void => {
    setView("setup");
    setSession(null);
    setValidationError(null);
    scoredKeyRef.current = null;
  }, []);

  const goScoreboard = useCallback((): void => {
    void loadScoreboard().then(() => {
      setView("scoreboard");
    });
  }, [loadScoreboard]);

  const persistScores = useCallback(
    async (document: ScoreboardDocument): Promise<void> => {
      const result = await writeScoreboard(document);
      setScoreboard(result.document);
      if (!result.ok) {
        setPersistenceError(result.error);
        return;
      }
      setPersistenceError(null);
    },
    [],
  );

  const persistLastPair = useCallback(async (pair: WordPair): Promise<void> => {
    const result = await writeLastPair(pair);
    if (!result.ok) {
      setPendingLastPair(result.pair);
      setPersistenceError(result.error);
      return;
    }
    setPendingLastPair(null);
  }, []);

  useEffect(() => {
    if (session === null || session.stage !== "Summary" || session.winningTeam === null) {
      return;
    }
    const key = `${session.seed}:${session.winningTeam}:${session.players.map((player) => player.name).join(",")}`;
    if (scoredKeyRef.current === key) {
      return;
    }
    scoredKeyRef.current = key;
    const awarded = awardPoints(scoreboard, session.players, session.winningTeam);
    void persistScores(awarded);
    void persistLastPair(session.wordPair);
  }, [persistLastPair, persistScores, scoreboard, session]);

  const startSetup = useCallback(
    async (input: Omit<SetupInput, "seed">): Promise<void> => {
      const seed = readSessionSeed();
      const excluded = pendingLastPair ?? (await readLastPair());
      const created = createSession({ ...input, seed }, WORD_LIST, excluded);
      if (!created.ok) {
        const error: ValidationError = created.error;
        setValidationError(error.message);
        return;
      }
      setValidationError(null);
      setSession(created.state);
      setView("play");
      scoredKeyRef.current = null;
      if (pendingLastPair !== null) {
        void persistLastPair(pendingLastPair);
      }
    },
    [pendingLastPair, persistLastPair],
  );

  const dispatch = useCallback((action: SessionAction): void => {
    setSession((current) => {
      if (current === null) {
        return current;
      }
      return reduceSession(current, action);
    });
  }, []);

  const continueAfterSummary = useCallback((): void => {
    goSetup();
  }, [goSetup]);

  const confirmResetScoreboard = useCallback(async (): Promise<boolean> => {
    const result = await resetScoreboard();
    if (!result.ok) {
      setPersistenceError(result.error);
      return false;
    }
    setScoreboard(result.document);
    setPersistenceError(null);
    return true;
  }, []);

  const scoreRows = useMemo(() => listScoreRows(scoreboard), [scoreboard]);

  const value = useMemo(
    (): SessionContextValue => ({
      view,
      session,
      validationError,
      persistenceError,
      scoreboard,
      scoreRows,
      goLanding,
      goSetup,
      goScoreboard,
      startSetup,
      dispatch,
      continueAfterSummary,
      confirmResetScoreboard,
    }),
    [
      view,
      session,
      validationError,
      persistenceError,
      scoreboard,
      scoreRows,
      goLanding,
      goSetup,
      goScoreboard,
      startSetup,
      dispatch,
      continueAfterSummary,
      confirmResetScoreboard,
    ],
  );

  return (
    <SessionContext.Provider value={value}>
      {props.children}
    </SessionContext.Provider>
  );
}

/**
 * Reads the session context.
 * @returns Session context value.
 */
export function useSession(): SessionContextValue {
  const value = useContext(SessionContext);
  if (value === null) {
    throw new Error("useSession requires SessionProvider");
  }
  return value;
}
