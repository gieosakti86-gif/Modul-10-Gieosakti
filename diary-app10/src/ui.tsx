import { useState } from "react";
import { View, TextInput, Pressable, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export function Password({ value, onChange, label = "Password" }: {
  value: string; onChange: (s: string) => void; label?: string;
}) {
  const [visible, setVisible] = useState(false);
  return <View style={styles.row}>
    <TextInput style={[styles.input, { flex: 1 }]} value={value}
      onChangeText={onChange} placeholder={label}
      autoCapitalize="none" secureTextEntry={!visible} />
    <Pressable accessibilityRole="button"
      accessibilityLabel={visible ? "Sembunyikan password" : "Lihat password"}
      onPress={() => setVisible(!visible)}>
      <Ionicons name={visible ? "eye-off" : "eye"} size={24} />
    </Pressable>
  </View>;
}

export const styles = StyleSheet.create({
  page: { flex: 1, padding: 20, gap: 12, backgroundColor: "#F8FAFC" },
  title: { fontSize: 25, fontWeight: "bold" },
  input: { padding: 12, borderWidth: 1, borderColor: "#CBD5E1",
    borderRadius: 10, backgroundColor: "white" },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  card: { padding: 14, backgroundColor: "white", borderRadius: 10,
    marginBottom: 10 },
  error: { color: "#B91C1C" },
});
