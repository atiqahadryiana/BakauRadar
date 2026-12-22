import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import "@/styles/tokens.css";
import { ThemeProvider } from "@/lib/theme/ThemeProvider";
import { ThemeScript } from "@/components/layout/ThemeScript";

const poppins = Poppins({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-poppins',
});

export const metadata: Metadata = {
  title: "BakauRadar — Mangrove Inspection & Preliminary Risk Assessment",
  description:
    "BakauRadar: AI Mangrove Inspection and Preliminary Risk Assessment Prototype implementing schema completeness gates, deterministic ecological rules, and hallucination-guarded synthesis.",
  icons: {
    icon: "/BakauRadarLogo.jpeg",
    apple: "/BakauRadarLogo.jpeg",
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={poppins.variable}>
      <head>
        <ThemeScript />
      </head>
      <body className={`${poppins.className} min-h-screen antialiased bg-[var(--color-bg)] text-[var(--color-text)] transition-colors`}>
        <ThemeProvider defaultTheme="system">
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
