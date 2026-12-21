import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const ACCESS_TOKEN_KEY = "mm_access_token";
const REFRESH_TOKEN_KEY = "mm_refresh_token";
const ONBOARDING_KEY = "mm_onboarding_done";
const LOCALE_KEY = "mm_locale";
const STATE_CACHE_KEY = "mm_offline_state_v1";

/** Secure hardware-backed token storage (Keychain on iOS / Keystore on Android). */
export async function saveTokens(accessToken: string, refreshToken: string): Promise<void> {
  if (Platform.OS === "web") {
    await Promise.all([
      AsyncStorage.setItem(ACCESS_TOKEN_KEY, accessToken),
      AsyncStorage.setItem(REFRESH_TOKEN_KEY, refreshToken),
    ]);
    return;
  }
  await Promise.all([
    SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken),
    SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken),
  ]);
}

export async function getAccessToken(): Promise<string | null> {
  try {
    if (Platform.OS === "web") return await AsyncStorage.getItem(ACCESS_TOKEN_KEY);
    return await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function getRefreshToken(): Promise<string | null> {
  try {
    if (Platform.OS === "web") return await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
    return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function clearTokens(): Promise<void> {
  if (Platform.OS === "web") {
    await Promise.all([
      AsyncStorage.removeItem(ACCESS_TOKEN_KEY).catch(() => {}),
      AsyncStorage.removeItem(REFRESH_TOKEN_KEY).catch(() => {}),
    ]);
    return;
  }
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY).catch(() => {}),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY).catch(() => {}),
  ]);
}

/** Non-sensitive preferences stored in AsyncStorage. */
export async function getOnboardingDone(): Promise<boolean> {
  const val = await AsyncStorage.getItem(ONBOARDING_KEY);
  return val === "1";
}

export async function setOnboardingDone(): Promise<void> {
  await AsyncStorage.setItem(ONBOARDING_KEY, "1");
}

export async function getSavedLocale(): Promise<string> {
  return (await AsyncStorage.getItem(LOCALE_KEY)) ?? "en";
}

export async function saveLocale(code: string): Promise<void> {
  await AsyncStorage.setItem(LOCALE_KEY, code);
}

export async function loadCachedState<T>(): Promise<Partial<T> | null> {
  try {
    const raw = await AsyncStorage.getItem(STATE_CACHE_KEY);
    return raw ? (JSON.parse(raw) as Partial<T>) : null;
  } catch {
    return null;
  }
}

export async function saveCachedState(data: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(STATE_CACHE_KEY, JSON.stringify(data));
  } catch {
    // ignore cache failures
  }
}
