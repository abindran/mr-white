import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Reads a JSON string from AsyncStorage.
 * @param key - Storage key.
 * @returns Raw string, or null when missing.
 */
export async function readRaw(key: string): Promise<string | null> {
  return AsyncStorage.getItem(key);
}

/**
 * Writes a JSON string to AsyncStorage.
 * @param key - Storage key.
 * @param value - Serialized JSON.
 * @returns Void when successful.
 */
export async function writeRaw(key: string, value: string): Promise<void> {
  await AsyncStorage.setItem(key, value);
}
