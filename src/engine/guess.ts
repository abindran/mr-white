/**
 * Compares a Mr. White guess to the civilian word case-insensitively.
 * @param guess - Submitted guess.
 * @param civilianWord - Civilian word from the session pair.
 * @returns True when the trimmed locale-lowered forms match.
 */
export function guessMatchesCivilian(
  guess: string,
  civilianWord: string,
): boolean {
  return (
    guess.trim().toLocaleLowerCase("en") ===
    civilianWord.trim().toLocaleLowerCase("en")
  );
}
