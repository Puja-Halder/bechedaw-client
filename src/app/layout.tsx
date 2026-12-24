import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import WishlistProviderWrapper from "@/components/providers/WishlistProviderWrapper";
import AssistantWidget from "@/components/assistant/AssistantWidget";
import { CartProvider } from "@/context/CartContext";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Bechedaw | Community Buy & Sell Marketplace",
    template: "%s | Bechedaw",
  },
  description:
    "Buy and sell pre-owned products in your community with Bechedaw.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <WishlistProviderWrapper>
          <CartProvider>{children}</CartProvider>
        </WishlistProviderWrapper>

        <AssistantWidget />

        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}