import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { AlertHost } from "@/components/alert-host";
import Providers from "./providers";

// Rendering: this layout is fully static (no cookies/headers/DB here), so
// public pages below prerender at build and are edge-cached by Amplify's
// CloudFront (Next sends s-maxage on static pages). Auth-guarded sections
// opt into per-request rendering themselves via auth() in their own layouts,
// and /login stays prerenderable because its useSearchParams() consumer sits
// inside a Suspense boundary (see app/login/page.tsx).

export const metadata: Metadata = {
  title: "Swasthara Hospital Management",
  description: "Hospital Bed Allocation & Management System",
  icons: {
    icon: [{ url: "/logo.png", type: "image/png" }, { url: "/favicon.png", type: "image/png" }, { url: "/favicon.ico" }],
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* TODO: add Adobe Fonts kit ID — e.g. https://use.typekit.net/<kit-id>.css */}
      </head>
      <body className="antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange themes={["dark", "system", "forest", "sage", "clay"]}>
          <Providers>
            {children}
          </Providers>
          <Toaster />
          <AlertHost />
        </ThemeProvider>
      </body>
    </html>
  );
}
