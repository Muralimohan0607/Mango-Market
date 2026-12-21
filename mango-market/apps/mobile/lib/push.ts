import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export interface PushRegistrationResult {
  granted: boolean;
  token: string | null;
  statusNote: string;
}

/**
 * Requests notification permission safely.
 * Note: Remote FCM/APNs push delivery requires EAS projectId + store credentials.
 */
export async function registerForPushNotificationsAsync(): Promise<PushRegistrationResult> {
  try {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "Mango Market Alerts",
        importance: Notifications.AndroidImportance.DEFAULT,
        vibrationPattern: [0, 200, 150, 200],
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      return {
        granted: false,
        token: null,
        statusNote: "Permission denied. Enable notifications in device Settings.",
      };
    }

    try {
      const tokenRes = await Notifications.getExpoPushTokenAsync();
      return {
        granted: true,
        token: tokenRes.data,
        statusNote: "Push permission granted. Remote delivery requires FCM/APNs credentials.",
      };
    } catch {
      return {
        granted: true,
        token: null,
        statusNote: "Local notifications enabled. Configure EAS projectId for remote push tokens.",
      };
    }
  } catch {
    return {
      granted: false,
      token: null,
      statusNote: "Push registration unavailable on this simulator/device environment.",
    };
  }
}

export async function triggerLocalNotification(title: string, body: string): Promise<void> {
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: null,
    });
  } catch {
    // ignore on unsupported environments
  }
}
