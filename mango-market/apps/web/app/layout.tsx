import type { Metadata, Viewport } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { AdvancedStoreProvider } from "@/lib/advanced-store";
import { QuickCommerceProvider } from "@/lib/quick-commerce";
import { I18nProvider } from "@/lib/i18n";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { QuickCartDrawer } from "@/components/commerce/QuickCartDrawer";
import { FloatingCartBar } from "@/components/commerce/FloatingCartBar";
import { LocationModal } from "@/components/commerce/LocationModal";
import { OfflineIndicator } from "@/components/ui/OfflineIndicator";
import { PageBackBar } from "@/components/ui/BackButton";
import { MangoVoiceAssistant } from "@/components/ai/MangoVoiceAssistant";
import { MangoSplashOverlay } from "@/components/ui/MangoSplashOverlay";
import { ToastViewport } from "@/components/ui/ToastViewport";

export const viewport: Viewport = {
  themeColor: "#d97706",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Mango Market | India's Premier Mango Marketplace",
  description:
    "Connect mango farmers, wholesalers, retailers, exporters, and buyers across India with transparent pricing, quality grading, and cold-chain logistics.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "MangoMarket",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <I18nProvider>
          <StoreProvider>
            <AdvancedStoreProvider>
              <QuickCommerceProvider>
                <Navbar />
                <PageBackBar />
                <main className="flex-1 pb-20 md:pb-0">{children}</main>
                <Footer />
                <MobileBottomNav />
                <FloatingCartBar />
                <MangoVoiceAssistant />
                <QuickCartDrawer />
                <LocationModal />
                <OfflineIndicator />
                <MangoSplashOverlay />
                <ToastViewport />
              </QuickCommerceProvider>
            </AdvancedStoreProvider>
          </StoreProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
