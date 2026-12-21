import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useMobileStore } from "../../lib/store";
import { COLORS, RADIUS } from "../../lib/theme";

export default function MessagesScreen() {
  const { conversations, sendMessage } = useMobileStore();
  const [selectedId, setSelectedId] = useState(conversations[0]?.id ?? "");
  const [draft, setDraft] = useState("");
  const active = conversations.find((c) => c.id === selectedId) ?? conversations[0];

  function handleSend() {
    if (!active || !draft.trim()) return;
    sendMessage(active.id, draft);
    setDraft("");
  }

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={90}
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.threadBar} contentContainerStyle={{ gap: 8, paddingHorizontal: 14 }}>
        {conversations.map((c) => (
          <Pressable
            key={c.id}
            style={[styles.threadPill, active?.id === c.id && styles.threadPillActive]}
            onPress={() => setSelectedId(c.id)}
          >
            <Text
              numberOfLines={1}
              style={[styles.threadText, active?.id === c.id && { color: COLORS.white }]}
            >
              {c.peerName.split("·")[0].trim()}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView style={styles.chatArea} contentContainerStyle={{ padding: 14, gap: 10 }}>
        {active?.messages.map((m) => (
          <View
            key={m.id}
            style={[styles.bubble, m.sender === "me" ? styles.bubbleMe : styles.bubbleOther]}
          >
            <Text style={[styles.msgText, m.sender === "me" && { color: COLORS.white }]}>
              {m.body}
            </Text>
            <Text style={[styles.time, m.sender === "me" && { color: "#bbf7d0" }]}>
              {m.timestamp}
            </Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.composer}>
        <TextInput
          style={styles.input}
          placeholder="Message seller about pricing or dispatch…"
          value={draft}
          onChangeText={setDraft}
        />
        <Pressable style={styles.sendBtn} onPress={handleSend}>
          <Ionicons name="send" size={18} color={COLORS.white} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.cream },
  threadBar: {
    maxHeight: 54,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 10,
  },
  threadPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.orchard50,
  },
  threadPillActive: { backgroundColor: COLORS.orchard700, borderColor: COLORS.orchard700 },
  threadText: { fontSize: 12, fontWeight: "700", color: COLORS.orchard900 },
  chatArea: { flex: 1 },
  bubble: { maxWidth: "82%", borderRadius: 16, padding: 12 },
  bubbleMe: { alignSelf: "flex-end", backgroundColor: COLORS.orchard700 },
  bubbleOther: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  msgText: { fontSize: 14, color: COLORS.orchard900, lineHeight: 20 },
  time: { fontSize: 10, color: COLORS.muted, marginTop: 4 },
  composer: {
    flexDirection: "row",
    gap: 8,
    padding: 12,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.orchard50,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  sendBtn: {
    width: 44,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.orchard700,
    alignItems: "center",
    justifyContent: "center",
  },
});
