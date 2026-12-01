import { useState, useEffect } from "react";
import { View, Text, Button } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAppDispatch, useAppSelector } from "../../../src/store";
import { runDiary } from "../../../src/diarySlice";
import { styles } from "../../../src/ui";

export default function Detail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const { entries, busy, error } = useAppSelector(s => s.diary);
  const entry = entries.find(e => e.id === Number(id));
  const [confirm, setConfirm] = useState(false);
  useEffect(() => { dispatch(runDiary({ method: "GET" })); }, [dispatch]);
  async function remove() {
    if (!entry) return;
    try {
      await dispatch(runDiary({ method: "DELETE", id: entry.id })).unwrap();
      router.replace("/");
    } catch { /* error ditampilkan dari Redux */ }
  }
  if (!entry) return <View style={styles.page}>
    <Text>{busy ? "Memuat..." : error || "Diary tidak ditemukan"}</Text>
    <Button title="Home" onPress={() => router.replace("/")} />
  </View>;
  return <View style={styles.page}>
    <Text style={styles.title}>{entry.mood} {entry.title}</Text>
    <Text>{entry.diary_date}</Text><Text>{entry.body}</Text>
    <Button title="Edit" disabled={busy} onPress={() => router.push({
      pathname: "/edit/[id]", params: { id: String(entry.id) }
    })} />
    {confirm ? <>
      <Text>Hapus catatan ini secara permanen?</Text>
      <Button title="Ya, hapus" color="#B91C1C" disabled={busy} onPress={remove} />
      <Button title="Batal" onPress={() => setConfirm(false)} />
    </> : <Button title="Hapus" disabled={busy} onPress={() => setConfirm(true)} />}
    <Text style={styles.error}>{error}</Text>
  </View>;
}
