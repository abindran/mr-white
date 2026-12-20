# Tasks: Mr. White game (Full v1)

## Source spec

[spec](spec.md). Plan: [plan](plan.md).

## Tasks

- [x] T1. `REQ-SCR-001` `REQ-UI-001`. Install owner-approved exact pins
      `@react-native-async-storage/async-storage` `2.2.0` and
      `expo-crypto` `58.0.9` into `package.json`, refresh
      `pnpm-lock.yaml`, and verify `pnpm install --frozen-lockfile`.
- [x] T2. `REQ-GAM-001` `REQ-GAM-002` `REQ-GAM-003` `REQ-GAM-004`
      `REQ-GAM-005` `REQ-GAM-006` `REQ-GAM-007`. Implement the pure
      deterministic engine under `src/engine/` (`types`, `validation`,
      `prng`, `shuffle`, `assign`, `speaking-order`, `vote`,
      `elimination`, `guess`, `win`, `session`, `index`) matching the
      Plan PRNG, Fisher-Yates, and all 8 golden vectors.
- [x] T3. `REQ-WDL-001` `REQ-WDL-002`. Implement `src/words/schema.ts`
      and `src/words/list.ts` with at least 40 curated distinct English
      pairs and strict Zod validation.
- [x] T4. `REQ-SCR-001` `REQ-SCR-002` `REQ-WDL-002`. Implement
      `src/persistence/` (`keys`, `schema`, `storage`, `scoreboard`,
      `last-pair`) with AsyncStorage, corrupt-read fallbacks, write
      retry, and confirm-to-reset success only after a clean write.
- [x] T5. `REQ-UI-001` `REQ-UI-008`. Implement `src/session/`
      (`SessionProvider.tsx`, `entropy.ts`) with React state over the
      pure reducer and `expo-crypto` seed entropy once on Setup start.
- [x] T6. `REQ-UI-001` through `REQ-UI-007` `REQ-SCR-002`. Implement
      shared screens under `src/screens/` and
      `PersistenceErrorBanner` under `src/components/`, enforcing
      secret invariants on Hand-off, Reveal, and Guess.
- [x] T7. `REQ-HRN-001` `REQ-HRN-018` `REQ-SEO-001` `REQ-SEO-002`
      `REQ-SEO-003`. Update `src/app/` and `src/seo/` for the
      play-entry `/` and how-to-play `/rules` routes with exact SEO
      tables, and keep sitemap auto-generation listing both canonical
      URLs.
- [x] T8. `REQ-GAM-001` through `REQ-GAM-007` `REQ-WDL-001`
      `REQ-WDL-002` `REQ-SCR-001` `REQ-SCR-002` `REQ-HRN-001`
      `REQ-HRN-018` `REQ-SEO-001` `REQ-SEO-002` `REQ-SEO-003`
      `REQ-UI-001` through `REQ-UI-008`. Add unit, property, golden,
      and RNTL component tests under `tests/` with `[REQ-...]` names
      and 100% coverage on every executable `src/` file.
- [x] T9. `REQ-HRN-001` `REQ-HRN-007` `REQ-HRN-018` `REQ-SEO-001`
      through `REQ-SEO-003` `REQ-UI-001` through `REQ-UI-007`
      `REQ-SCR-001` `REQ-SCR-002`. Extend `automation/` page objects,
      registries, Zod case schema, and the 15 YAML cases from the
      Plan, including JS-off SEO and web reload persistence.
- [x] T10. `REQ-HRN-004` `REQ-HRN-006` `REQ-HRN-008` `REQ-HRN-017`.
      Run fresh-context code review (max two rounds), fix Blockers and
      Should-fix findings, log rounds in `status.md`, then run
      `pnpm install --frozen-lockfile` and `pnpm check` to exit 0.
