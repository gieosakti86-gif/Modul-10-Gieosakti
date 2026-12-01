import { useEffect, useState } from "react";
import { View, Text, Button, FlatList, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useAppDispatch, useAppSelector } from "../../src/store";
import { runDiary } from "../../src/diarySlice";
import { signedOut } from "../../src/authSlice";
import { clearToken } from "../../src/session";
import { styles } from "../../src/ui";

export default function Home() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector(s => s.auth.user);
  const { entries, busy, error } = useAppSelector(s => s.diary);
  const [logoutError, setLogoutError] = useState("");
  const [leaving, setLeaving] = useState(false);
  useEffect(() => { dispatch(runDiary({ method: "GET" })); }, [dispatch]);
  async function logout() {
    setLeaving(true);
    try { await clearToken(); dispatch(signedOut()); }
    catch { setLogoutError("Gagal menghapus sesi, coba lagi"); }
    finally { setLeaving(false); }
  }
  return <View style={styles.page}>
    <Text style={styles.title}>Halo, {user?.name}!</Text>
    <Button title="Logout" disabled={busy || leaving} onPress={logout} />
    <Button title="Tambah Diary" disabled={busy || leaving}
      onPress={() => router.push("/create")} />
    <Text style={styles.error}>{logoutError || error}</Text>
    <FlatList data={entries} keyExtractor={item => String(item.id)}
      refreshing={busy} onRefresh={() => dispatch(runDiary({ method: "GET" }))}
      ListEmptyComponent={<Text>{busy ? "Memuat..." : "Belum ada diary"}</Text>}
      renderItem={({item}) => <Pressable style={styles.card} disabled={busy || leaving}
        onPress={() => router.push({ pathname: "/detail/[id]",
          params: { id: String(item.id) } })}>
        <Text>{item.mood} {item.title}</Text>
        <Text>{item.diary_date}</Text>
        <Text numberOfLines={2}>{item.body}</Text>
      </Pressable>} />
  </View>;
}
