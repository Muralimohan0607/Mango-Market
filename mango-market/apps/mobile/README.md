# Mango Market Mobile App (React Native + Expo)

Cross-platform Android and iOS application sharing the exact FastAPI `/api/v1` backend contract with the Next.js web app.

> **Important honesty note:** These build configs prepare Android **APK** (`preview`), Android **AAB** (`production`), and **iOS** EAS builds, **but are NOT yet store-ready**. You must install dependencies, attach your Expo/Google Play/Apple Developer signing credentials, configure FCM/APNs push certificates, and test on physical Android and iOS devices before submitting to app stores.

## Screens Included

- Splash screen (`app/index.tsx`)
- Onboarding carousel (`app/onboarding.tsx`)
- Registration & Login with role selector (`app/auth.tsx`)
- Home Marketplace (`app/(tabs)/index.tsx`)
- Mango Product Listing with filters & native-script search (`app/(tabs)/marketplace.tsx`)
- Product Details + Bulk Bid modal (`app/listings/[id].tsx`)
- Shopping Cart (`app/cart.tsx`)
- Checkout with reviewed-English legal notice (`app/checkout.tsx`)
- Buyer Dashboard (`app/dashboard/buyer.tsx`)
- Farmer Dashboard with **camera & gallery image upload** (`app/dashboard/farmer.tsx`)
- Seller Dashboard with order status actions (`app/dashboard/seller.tsx`)
- Orders & Tracking timeline (`app/(tabs)/orders.tsx`, `app/orders/[id].tsx`)
- Buyer–Seller Messaging (`app/(tabs)/messages.tsx`)
- Notifications & Push Permission setup (`app/notifications.tsx`)
- User Profile & Role switcher (`app/(tabs)/profile.tsx`)
- Language Settings — all 23 Indian languages (`app/language.tsx`)

## Local Setup

```powershell
cd mango-market/apps/mobile
Copy-Item .env.example .env
# Edit EXPO_PUBLIC_API_URL for your emulator or LAN IP
npx expo install
npx expo start
```

## Cloud Build Profiles (EAS)

```powershell
# Android APK (internal testing)
npm run eas:android:apk

# Android AAB (Google Play upload after signing & device QA)
npm run eas:android:aab

# iOS Store Build (requires Apple Developer account & TestFlight QA)
npm run eas:ios
```

## Security & Platform Notes

- JWT access and refresh tokens are stored using **`expo-secure-store`** (Keychain on iOS / Keystore on Android), never in plain AsyncStorage.
- Offline fallback keeps browsing and demo actions usable while clearly surfacing network status when FastAPI is unreachable.
- Push notifications use `expo-notifications`; remote push delivery requires EAS project ID, FCM (Android), and APNs (iOS) credentials.
- Camera/photo permissions are configured in `app.json` for `expo-image-picker`.
