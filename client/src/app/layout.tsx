import type { Metadata } from "next";
import { Hind_Siliguri, Space_Grotesk, Space_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/site/theme-provider";
import { Toaster } from "@/components/ui/toast";
import "./globals.css";

// Space Grotesk on Google Fonts tops out at 700; heavier weights (800/900) fall back to 700.
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "700"],
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["500", "700"],
  display: "swap",
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rohanul Haque Rohan",
  description: "MERN Stack Developer from Dhaka, Bangladesh.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${hindSiliguri.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <body className="bg-dot-grid flex min-h-full flex-col bg-background font-sans text-foreground">
        <ThemeProvider>
          <Toaster>{children}</Toaster>
        </ThemeProvider>
      </body>
    </html>
  );
}
