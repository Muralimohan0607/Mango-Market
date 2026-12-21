import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { AdvancedStoreProvider } from "@/lib/advanced-store";
import { I18nProvider } from "@/lib/i18n";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ToastViewport } from "@/components/ui/ToastViewport";

export const metadata: Metadata = {
  title: "Mango Market | India's Premier Mango Marketplace",
  description:
    "Connect mango farmers, wholesalers, retailers, exporters, and buyers across India with transparent pricing, quality grading, and cold-chain logistics.",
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
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <I18nProvider>
          <StoreProvider>
            <AdvancedStoreProvider>
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
              <ToastViewport />
            </AdvancedStoreProvider>
          </StoreProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
