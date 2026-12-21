import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { MobileRole } from "../lib/data";
import { useMobileStore } from "../lib/store";
import { COLORS, RADIUS } from "../lib/theme";

const ROLES: MobileRole[] = ["buyer", "farmer", "seller", "wholesaler"];

export default function AuthScreen() {
  const router = useRouter();
  const { apiBanner, signInDemoOrApi, registerDemoOrApi } = useMobileStore();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<MobileRole>("buyer");
  const [busy, setBusy] = useState(false);

  async function handleSubmit() {
    setBusy(true);
    const res =
      mode === "login"
        ? await signInDemoOrApi(email, password)
        : await registerDemoOrApi({ fullName, phone, email, password, role });
    setBusy(false);

    if (!res.ok) {
      Alert.alert("Authentication Error", res.error ?? "Please check your details.");
      return;
    }
    router.replace("/(tabs)");
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView style={styles.page} contentContainerStyle={styles.content}>
        <Text style={styles.heading}>
          {mode === "login" ? "Welcome back" : "Create your account"}
        </Text>
        <Text style={styles.sub}>Tokens are saved securely using device Keychain / Keystore.</Text>

        {apiBanner && (
          <View style={styles.banner}>
            <Text style={styles.bannerText}>{apiBanner}</Text>
          </View>
        )}

        <View style={styles.switcher}>
          {(["login", "register"] as const).map((m) => (
            <Pressable
              key={m}
              onPress={() => setMode(m)}
              style={[styles.switchTab, mode === m && styles.switchTabActive]}
            >
              <Text style={[styles.switchText, mode === m && styles.switchTextActive]}>
                {m === "login" ? "Sign In" : "Register"}
              </Text>
            </Pressable>
          ))}
        </View>

        {mode === "register" && (
          <>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Rajesh Desai"
              value={fullName}
              onChangeText={setFullName}
            />
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder="+91 98765 43210"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
            <Text style={styles.label}>Account Role</Text>
            <View style={styles.roleRow}>
              {ROLES.map((r) => (
                <Pressable
                  key={r}
                  onPress={() => setRole(r)}
                  style={[styles.rolePill, role === r && styles.rolePillActive]}
                >
                  <Text style={[styles.roleText, role === r && styles.roleTextActive]}>{r}</Text>
                </Pressable>
              ))}
            </View>
          </>
        )}

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="Minimum 8 characters"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Pressable style={styles.submitBtn} disabled={busy} onPress={handleSubmit}>
          {busy ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.submitText}>
              {mode === "login" ? "Sign In" : "Create Account"}
            </Text>
          )}
        </Pressable>

        <Pressable style={styles.guestBtn} onPress={() => router.replace("/(tabs)")}>
          <Text style={styles.guestText}>Continue exploring in offline demo mode →</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.cream },
  content: { padding: 22, paddingBottom: 40 },
  heading: { fontSize: 26, fontWeight: "800", color: COLORS.orchard900 },
  sub: { fontSize: 13, color: COLORS.muted, marginTop: 6 },
  banner: {
    marginTop: 14,
    padding: 12,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.mango100,
    borderWidth: 1,
    borderColor: COLORS.mango400,
  },
  bannerText: { fontSize: 12, color: COLORS.orchard900, fontWeight: "600" },
  switcher: {
    flexDirection: "row",
    backgroundColor: COLORS.orchard50,
    borderRadius: RADIUS.sm,
    padding: 4,
    marginTop: 20,
    marginBottom: 8,
  },
  switchTab: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: "center" },
  switchTabActive: { backgroundColor: COLORS.white },
  switchText: { fontWeight: "600", color: COLORS.muted },
  switchTextActive: { fontWeight: "800", color: COLORS.orchard900 },
  label: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.orchard800,
    textTransform: "uppercase",
    marginTop: 14,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.orchard900,
  },
  roleRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  rolePill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  rolePillActive: { backgroundColor: COLORS.orchard700, borderColor: COLORS.orchard700 },
  roleText: { fontSize: 12, fontWeight: "700", color: COLORS.orchard800, textTransform: "capitalize" },
  roleTextActive: { color: COLORS.white },
  submitBtn: {
    backgroundColor: COLORS.orchard700,
    borderRadius: RADIUS.md,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 24,
  },
  submitText: { color: COLORS.white, fontWeight: "800", fontSize: 15 },
  guestBtn: { marginTop: 16, alignItems: "center", padding: 8 },
  guestText: { color: COLORS.orchard700, fontWeight: "700", fontSize: 13 },
});
