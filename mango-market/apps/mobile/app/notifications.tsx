import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { registerForPushNotificationsAsync } from "../lib/push";
import { useMobileStore } from "../lib/store";
import { COLORS, RADIUS } from "../lib/theme";

export default function NotificationsScreen() {
  const { notifications, markAllRead, markRead } = useMobileStore();
  const [pushStatus, setPushStatus] = useState<string | null>(null);

  async function enablePush() {
    const res = await registerForPushNotificationsAsync();
    setPushStatus(res.statusNote);
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.pushCard}>
        <Text style={styles.pushTitle}>Push Notifications</Text>
        <Text style={styles.pushSub}>
          Receive instant alerts for counteroffers, dispatches, and mandi updates.
        </Text>
        <Pressable style={styles.pushBtn} onPress={enablePush}>
          <Text style={styles.pushBtnText}>Enable Push Permission</Text>
        </Pressable>
        {pushStatus && <Text style={styles.pushNote}>{pushStatus}</Text>}
      </View>

      <View style={styles.rowBetween}>
        <Text style={styles.heading}>Inbox ({notifications.length})</Text>
        <Pressable onPress={markAllRead}>
          <Text style={styles.markAll}>Mark all read</Text>
        </Pressable>
      </View>

      {notifications.map((n) => (
        <Pressable
          key={n.id}
          onPress={() => markRead(n.id)}
          style={[styles.card, !n.read && styles.unread]}
        >
          <View style={styles.rowBetween}>
            <Text style={styles.title}>{n.title}</Text>
            <Text style={styles.time}>{n.createdAt}</Text>
          </View>
          <Text style={styles.msg}>{n.message}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.cream },
  content: { padding: 16, paddingBottom: 32 },
  pushCard: {
    backgroundColor: COLORS.orchard900,
    borderRadius: RADIUS.lg,
    padding: 16,
    marginBottom: 18,
  },
  pushTitle: { color: COLORS.white, fontSize: 16, fontWeight: "800" },
  pushSub: { color: "#d1fae5", fontSize: 12, marginTop: 4, lineHeight: 18 },
  pushBtn: {
    backgroundColor: COLORS.mango400,
    borderRadius: RADIUS.sm,
    paddingVertical: 11,
    alignItems: "center",
    marginTop: 12,
  },
  pushBtnText: { color: COLORS.orchard950, fontWeight: "800", fontSize: 13 },
  pushNote: { color: COLORS.mango200, fontSize: 11, marginTop: 8 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  heading: { fontSize: 16, fontWeight: "800", color: COLORS.orchard900 },
  markAll: { fontSize: 12, fontWeight: "700", color: COLORS.orchard700 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 10,
  },
  unread: { borderColor: COLORS.mango400, backgroundColor: COLORS.mango50 },
  title: { fontSize: 14, fontWeight: "800", color: COLORS.orchard900, flex: 1 },
  time: { fontSize: 11, color: COLORS.muted },
  msg: { fontSize: 12, color: COLORS.muted, marginTop: 4, lineHeight: 18 },
});
