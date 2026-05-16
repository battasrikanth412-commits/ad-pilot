import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AdPilot — AI-Powered Google Ads Optimizer",
  description:
    "Stop wasting money on Google Ads. AdPilot uses AI to find your wasted spend, optimize keywords, and boost ROI — in plain English. Built for small businesses spending $500–$5,000/month.",
  keywords: [
    "Google Ads optimization",
    "AI ads manager",
    "small business advertising",
    "PPC optimization",
    "ad spend optimizer",
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || "";
  const clerkConfigured = clerkKey.startsWith("pk_");

  const body = (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );

  if (clerkConfigured) {
    // Only import ClerkProvider when keys are valid
    const { ClerkProvider } = await import("@clerk/nextjs");
    return (
      <ClerkProvider
        appearance={{
          variables: {
            colorPrimary: "#6366f1",
            colorBackground: "#09090b",
            colorInputBackground: "#18181b",
            colorInputText: "#fafafa",
          },
          elements: {
            card: "bg-zinc-950 border border-zinc-800 shadow-xl shadow-black/20",
            headerTitle: "text-white",
            headerSubtitle: "text-zinc-400",
            formButtonPrimary:
              "bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold shadow-lg shadow-indigo-500/25",
            footerActionLink: "text-indigo-400 hover:text-indigo-300",
            formFieldInput:
              "bg-zinc-900 border-zinc-800 text-white focus:border-indigo-500",
            formFieldLabel: "text-zinc-300",
            identityPreviewEditButton: "text-indigo-400",
            socialButtonsIconButton:
              "bg-zinc-900 border-zinc-800 hover:bg-zinc-800",
          },
        }}
      >
        {body}
      </ClerkProvider>
    );
  }

  // Dev mode: no Clerk wrapper
  return body;
}
