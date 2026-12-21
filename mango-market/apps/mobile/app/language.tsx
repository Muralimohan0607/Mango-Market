import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { MOBILE_LOCALES } from "../lib/data";
import { useMobileStore } from "../lib/store";
import { COLORS, RADIUS } from "../lib/theme";

export default function LanguageSettingsScreen() {
  const { locale, setAppLocale } = useMobileStore();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return MOBILE_LOCALES;
    return MOBILE_LOCALES.filter(
      (l) =>
        l.englishName.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <TextInput
          style={styles.search}
          placeholder="Search 23 Indian languages (हिन्दी, Tamil, ur...)"
          value={query}
          onChangeText={setQuery}
        />
        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            Critical payment, invoice, and legal text stays in reviewed English until certified legal translations are approved.
          </Text>
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.code}
        contentContainerStyle={{ padding: 14, paddingBottom: 28 }}
        renderItem={({ item }) => {
          const active = item.code === locale;
          return (
            <Pressable
              style={[styles.row, active && styles.rowActive]}
              onPress={() => setAppLocale(item.code)}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.native}>{item.nativeName}</Text>
                <Text style={styles.sub}>
                  {item.englishName} · {item.code.toUpperCase()}
                  {item.dir === "rtl" ? " · RTL" : ""}
                </Text>
              </View>
              {active && <Ionicons name="checkmark-circle" size={22} color={COLORS.orchard700} />}
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.cream },
  header: { backgroundColor: COLORS.white, padding: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  search: {
    backgroundColor: COLORS.orchard50,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
  },
  notice: {
    backgroundColor: COLORS.mango50,
    borderWidth: 1,
    borderColor: COLORS.mango200,
    borderRadius: 8,
    padding: 9,
    marginTop: 10,
  },
  noticeText: { fontSize: 11, color: COLORS.orchard900, lineHeight: 16 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 8,
  },
  rowActive: { borderColor: COLORS.orchard700, backgroundColor: COLORS.orchard50 },
  native: { fontSize: 16, fontWeight: "800", color: COLORS.orchard900 },
  sub: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
});
