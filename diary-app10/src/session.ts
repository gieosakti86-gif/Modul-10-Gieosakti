import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
const KEY = "diary10_token";

export async function saveToken(token: string) {
  if (Platform.OS === "web") return; // Web: sesi di RAM saja
  await SecureStore.setItemAsync(KEY, token);
}
export async function loadToken() {
  if (Platform.OS === "web") return null;
  return SecureStore.getItemAsync(KEY);
}
export async function clearToken() {
  if (Platform.OS === "web") return;
  await SecureStore.deleteItemAsync(KEY);
}
