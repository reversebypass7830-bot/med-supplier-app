import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { VisualEditsMessenger } from "orchids-visual-edits";
import { AuthProvider } from "@/lib/AuthContext";
import { CartProvider } from "@/lib/CartContext";
import { Shell } from "@/components/shared/Shell";
import { Toaster } from "sonner";
import { DynamicBranding } from "@/components/shared/DynamicBranding";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { InternetStatus } from "@/components/shared/InternetStatus";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MedPharma - Premium B2B Medical Supply",
  description: "Advanced B2B Medical Supplier Platform with Real-time Analytics",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
          <body
            className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-950 text-slate-100 min-h-screen`}
          >
            <ErrorBoundary>
              <InternetStatus />
              <DynamicBranding />
              <AuthProvider>
                <CartProvider>
                  <Shell>
                    {children}
                  </Shell>
                  <Toaster position="top-right" richColors theme="dark" />
                  <VisualEditsMessenger />
                </CartProvider>
              </AuthProvider>
            </ErrorBoundary>
          </body>
    </html>
  );
}
