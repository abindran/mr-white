import {
  createContext,
  use,
  useCallback,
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
import { readLastPair, writeLastPair } from "../persistence/last-pair.ts";
import {
  readRememberedGroup,
  writeRememberedGroup,
  type RememberedGroup,
} from "../persistence/remembered-group.ts";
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

/** Session navigation, play state, and scoreboard context value. */
export type SessionContextValue = {
  view: AppView;
  session: SessionState | null;
  validationError: string | null;
  validationCode: string | null;
  persistenceError: string | null;
  rememberedGroup: RememberedGroup | null;
  skipRememberedPrefill: boolean;
  scoreboardReady: boolean;
  scoreboard: ScoreboardDocument;
  scoreRows: { name: string; score: number }[];
  goLanding: () => void;
  goSetup: () => void;
  goScoreboard: () => void;
  startSetup: (input: Omit<SetupInput, "seed">) => Promise<void>;
  dispatch: (action: SessionAction) => void;
  continueAfterSummary: () => void;
  playAgainWithSamePlayers: () => void;
  confirmResetScoreboard: () => Promise<boolean>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

/**
 * Provides session, scoreboard, and navigation state for all targets.
 * @param props - Children.
 * @returns Provider element.
 */
export function SessionProvider(props: {
  readonly children: ReactNode;
}): ReactElement {
  const [view, setView] = useState<AppView>("landing");
  const [session, setSession] = useState<SessionState | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [validationCode, setValidationCode] = useState<string | null>(null);
  const [rememberedGroup, setRememberedGroup] =
    useState<RememberedGroup | null>(null);
  const [skipRememberedPrefill, setSkipRememberedPrefill] = useState(false);
  const [persistenceError, setPersistenceError] = useState<string | null>(null);
  const [scoreboardReady, setScoreboardReady] = useState(false);
  const [scoreboard, setScoreboard] = useState<ScoreboardDocument>({
    version: 1,
    scores: {},
  });
  const [pendingLastPair, setPendingLastPair] = useState<WordPair | null>(null);
  const [dirtyScores, setDirtyScores] = useState(false);
  const [writePending, setWritePending] = useState(false);
  const scoredKeyRef = useRef<string | null>(null);
  const scoreboardRef = useRef(scoreboard);
  const dirtyScoresRef = useRef(dirtyScores);
  const writePendingRef = useRef(writePending);

  useEffect(() => {
    scoreboardRef.current = scoreboard;
  }, [scoreboard]);

  useEffect(() => {
    dirtyScoresRef.current = dirtyScores;
  }, [dirtyScores]);

  useEffect(() => {
    writePendingRef.current = writePending;
  }, [writePending]);

  useEffect(() => {
    let cancelled = false;
    void (async (): Promise<void> => {
      const document = await readScoreboard();
      if (cancelled) {
        return;
      }
      setScoreboard(document);
      setScoreboardReady(true);
      setDirtyScores(false);
      const remembered = await readRememberedGroup();
      if (!cancelled) {
        setRememberedGroup(remembered);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const goLanding = useCallback((): void => {
    setView("landing");
    setSession(null);
    setValidationError(null);
    setValidationCode(null);
    scoredKeyRef.current = null;
  }, []);

  const goSetup = useCallback((): void => {
    setView("setup");
    setSession(null);
    setValidationError(null);
    setValidationCode(null);
    setSkipRememberedPrefill(false);
    scoredKeyRef.current = null;
  }, []);

  const goScoreboard = useCallback((): void => {
    if (dirtyScores || writePending) {
      setView("scoreboard");
      return;
    }
    void (async (): Promise<void> => {
      const document = await readScoreboard();
      if (dirtyScoresRef.current || writePendingRef.current) {
        setView("scoreboard");
        return;
      }
      setScoreboard(document);
      setView("scoreboard");
    })();
  }, [dirtyScores, writePending]);

  const persistScores = useCallback(
    async (document: ScoreboardDocument): Promise<void> => {
      setWritePending(true);
      const result = await writeScoreboard(document);
      setWritePending(false);
      setScoreboard(result.document);
      if (!result.ok) {
        setDirtyScores(true);
        setPersistenceError(result.error);
        return;
      }
      setDirtyScores(false);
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
    if (session?.stage !== "Summary" || session.winningTeam === null) {
      return;
    }
    if (!scoreboardReady) {
      return;
    }
    const key = `${String(session.seed)}:${session.winningTeam}:${session.players.map((player) => player.name).join(",")}`;
    if (scoredKeyRef.current === key) {
      return;
    }
    scoredKeyRef.current = key;
    const awarded = awardPoints(
      scoreboardRef.current,
      session.players,
      session.winningTeam,
    );
    setScoreboard(awarded);
    setDirtyScores(true);
    setWritePending(true);
    void persistScores(awarded);
    void persistLastPair(session.wordPair);
  }, [persistLastPair, persistScores, scoreboardReady, session]);

  const startSetup = useCallback(
    async (input: Omit<SetupInput, "seed">): Promise<void> => {
      const seed = readSessionSeed();
      const excluded = pendingLastPair ?? (await readLastPair());
      const created = createSession({ ...input, seed }, WORD_LIST, excluded);
      if (!created.ok) {
        const error: ValidationError = created.error;
        setValidationError(error.message);
        setValidationCode(error.code);
        return;
      }
      setValidationError(null);
      setValidationCode(null);
      const nextGroup: RememberedGroup = {
        names: input.names.map((name) => name.trim()),
        civilians: input.civilians,
        undercovers: input.undercovers,
        mrWhites: input.mrWhites,
      };
      setRememberedGroup(nextGroup);
      setSkipRememberedPrefill(false);
      try {
        await writeRememberedGroup(nextGroup);
      } catch {
        setPersistenceError("remembered group write failed");
      }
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
    setView("setup");
    setSession(null);
    setValidationError(null);
    setValidationCode(null);
    setSkipRememberedPrefill(true);
    scoredKeyRef.current = null;
  }, []);

  const playAgainWithSamePlayers = useCallback((): void => {
    goSetup();
  }, [goSetup]);

  const confirmResetScoreboard = useCallback(async (): Promise<boolean> => {
    const result = await resetScoreboard();
    if (!result.ok) {
      setPersistenceError(`reset:${result.error}`);
      return false;
    }
    setScoreboard(result.document);
    setDirtyScores(false);
    setWritePending(false);
    setPersistenceError(null);
    return true;
  }, []);

  const scoreRows = useMemo(() => listScoreRows(scoreboard), [scoreboard]);

  const value = useMemo(
    (): SessionContextValue => ({
      view,
      session,
      validationError,
      validationCode,
      persistenceError,
      rememberedGroup,
      skipRememberedPrefill,
      scoreboardReady,
      scoreboard,
      scoreRows,
      goLanding,
      goSetup,
      goScoreboard,
      startSetup,
      dispatch,
      continueAfterSummary,
      playAgainWithSamePlayers,
      confirmResetScoreboard,
    }),
    [
      view,
      session,
      validationError,
      validationCode,
      persistenceError,
      rememberedGroup,
      skipRememberedPrefill,
      scoreboardReady,
      scoreboard,
      scoreRows,
      goLanding,
      goSetup,
      goScoreboard,
      startSetup,
      dispatch,
      continueAfterSummary,
      playAgainWithSamePlayers,
      confirmResetScoreboard,
    ],
  );

  return <SessionContext value={value}>{props.children}</SessionContext>;
}

/**
 * Reads the session context.
 * @returns Session context value.
 */
export function useSession(): SessionContextValue {
  const value = use(SessionContext);
  if (value === null) {
    throw new Error("useSession requires SessionProvider");
  }
  return value;
}
