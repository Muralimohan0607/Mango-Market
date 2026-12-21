import { useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { getOnboardingDone } from "../lib/storage";
import { COLORS } from "../lib/theme";

/** Branded Splash Screen checking onboarding state and routing automatically. */
export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(async () => {
      const done = await getOnboardingDone().catch(() => false);
      router.replace(done ? "/(tabs)" : "/onboarding");
    }, 1100);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <View style={styles.container}>
      <View style={styles.logoBadge}>
        <Text style={styles.emoji}>🥭</Text>
      </View>
      <Text style={styles.title}>
        Mango<Text style={{ color: COLORS.mango400 }}>Market</Text>
      </Text>
      <Text style={styles.subtitle}>From Indian Orchards to Markets Worldwide</Text>
      <ActivityIndicator color={COLORS.mango400} size="large" style={styles.spinner} />
      <Text style={styles.footer}>Android & iOS · 23 Indian Languages</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.orchard900,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  logoBadge: {
    width: 96,
    height: 96,
    borderRadius: 28,
    backgroundColor: COLORS.mango400,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },
  emoji: { fontSize: 48 },
  title: { fontSize: 36, fontWeight: "800", color: COLORS.white, letterSpacing: -0.8 },
  subtitle: { color: "#d1fae5", fontSize: 15, textAlign: "center", marginTop: 10 },
  spinner: { marginTop: 36 },
  footer: {
    position: "absolute",
    bottom: 40,
    color: COLORS.mango200,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.6,
  },
});
