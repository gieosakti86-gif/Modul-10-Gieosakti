import { useState } from "react";
import { View, Text, TextInput, Button } from "react-native";
import { Link } from "expo-router";
import { api } from "../../src/api";
import type { LoginResult } from "../../src/api";
import { saveToken } from "../../src/session";
import { signedIn } from "../../src/authSlice";
import { useAppDispatch } from "../../src/store";
import { Password, styles } from "../../src/ui";

export default function Login() {
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function login() {
    setBusy(true); setError("");
    try {
      const result = await api<LoginResult>("/api/auth/login", "POST",
        { email, password });
      await saveToken(result.token); dispatch(signedIn(result));
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  return <View style={styles.page}>
    <Text style={styles.title}>Login Diary</Text>
    <TextInput style={styles.input} placeholder="Email" value={email}
      onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
    <Password value={password} onChange={setPassword} />
    <Button title={busy ? "Memproses..." : "Login"} onPress={login} disabled={busy} />
    <Text style={styles.error}>{error}</Text>
    <Link href="/register">Belum punya akun? Daftar</Link>
  </View>;
}
