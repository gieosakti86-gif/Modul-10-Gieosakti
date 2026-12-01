import { useState, useEffect } from "react";
import { View, Text, TextInput, Button } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAppDispatch, useAppSelector } from "../../../src/store";
import { runDiary } from "../../../src/diarySlice";
import type { Diary } from "../../../src/api";
import { styles } from "../../../src/ui";

export default function Edit() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const { entries, busy, error } = useAppSelector(s => s.diary);
  const entry = entries.find(e => e.id === Number(id));
  useEffect(() => { dispatch(runDiary({ method: "GET" })); }, [dispatch]);
  if (!entry) return <View style={styles.page}>
    <Text>{busy ? "Memuat..." : error || "Diary tidak ditemukan"}</Text>
  </View>;
  return <EditForm key={entry.id} entry={entry} />;
}

function EditForm({ entry }: { entry: Diary }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { busy, error } = useAppSelector(s => s.diary);
  const [title, setTitle] = useState(entry.title);
  const [body, setBody] = useState(entry.body);
  const [mood, setMood] = useState(entry.mood);
  async function save() {
    try {
      await dispatch(runDiary({ method: "PUT", id: entry.id, data: {
        title, body, mood, diary_date: entry.diary_date,
      }})).unwrap();
      router.back();
    } catch { /* error ditampilkan dari Redux */ }
  }
  return <View style={styles.page}>
    <Text style={styles.title}>Edit Diary</Text>
    <TextInput style={styles.input} value={title} onChangeText={setTitle} maxLength={150} />
    <TextInput style={[styles.input,{ minHeight:120 }]} multiline
      value={body} onChangeText={setBody} />
    <TextInput style={styles.input} value={mood} onChangeText={setMood} maxLength={20} />
    <Button title="Simpan Perubahan" onPress={save}
      disabled={busy || !title.trim() || !body.trim()} />
    <Text style={styles.error}>{error}</Text>
  </View>;
}
