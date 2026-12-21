import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { MobileStoreProvider } from "../lib/store";
import { COLORS } from "../lib/theme";

export default function RootLayout() {
  return (
    <MobileStoreProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.orchard800 },
          headerTintColor: COLORS.white,
          headerTitleStyle: { fontWeight: "700" },
          contentStyle: { backgroundColor: COLORS.cream },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ title: "Sign In / Register" }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="listings/[id]" options={{ title: "Mango Details" }} />
        <Stack.Screen name="cart" options={{ title: "Shopping Cart" }} />
        <Stack.Screen name="checkout" options={{ title: "Checkout" }} />
        <Stack.Screen name="orders/[id]" options={{ title: "Order Tracking" }} />
        <Stack.Screen name="dashboard/buyer" options={{ title: "Buyer Dashboard" }} />
        <Stack.Screen name="dashboard/farmer" options={{ title: "Farmer Dashboard" }} />
        <Stack.Screen name="dashboard/seller" options={{ title: "Seller Dashboard" }} />
        <Stack.Screen name="notifications" options={{ title: "Notifications" }} />
        <Stack.Screen name="language" options={{ title: "Language Settings" }} />
      </Stack>
    </MobileStoreProvider>
  );
}
