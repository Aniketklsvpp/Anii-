import type { Metadata, Viewport } from "next";
import { Goldman, Jersey_15, JetBrains_Mono, Silkscreen } from "next/font/google";
import { PortfolioProvider } from "@/components/PortfolioProvider";
import LazySharkBackground from "@/components/LazySharkBackground";
import KoiFish from "@/components/KoiFish";
import IntroLoader from "@/components/IntroLoader";
import DotCursor from "@/components/DotCursor";
import PixelTitle from "@/components/PixelTitle";
import HoverDecode from "@/components/HoverDecode";
import ScrollDots from "@/components/ScrollDots";
import DotHeadings from "@/components/DotHeadings";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const silkscreen = Silkscreen({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-signature",
  display: "swap",
});

const jersey15 = Jersey_15({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-heading",
  display: "swap",
});

const goldman = Goldman({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-section",
  display: "swap",
});

const siteTitle = "Aniket Hubballi — AI & Full-Stack Developer";
const siteDescription =
  "Portfolio of Aniket Hubballi — AI systems, security, and full-stack software engineering. Computer Science @ BMSIT, Bengaluru.";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b1a3a" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

export const metadata: Metadata = {
  title: siteTitle,
  description: siteDescription,
  metadataBase: new URL("https://anii-sigma.vercel.app"),
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: "https://anii-sigma.vercel.app",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
};

const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem("portfolio-theme");
    if (stored === "light") {
      document.documentElement.classList.remove("dark");
    } else {
      document.documentElement.classList.add("dark");
    }
  } catch (e) {
    document.documentElement.classList.add("dark");
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark ${jetbrainsMono.variable} ${silkscreen.variable} ${jersey15.variable} ${goldman.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased bg-transparent selection:bg-[#6f86c9]/25">
        <IntroLoader />
        <DotCursor />
        <PixelTitle />
        <HoverDecode />
        <ScrollDots />
        <DotHeadings />
        <PortfolioProvider>
          <LazySharkBackground />
          <KoiFish />
          <div className="relative z-[1]">{children}</div>
        </PortfolioProvider>
      </body>
    </html>
  );
}
