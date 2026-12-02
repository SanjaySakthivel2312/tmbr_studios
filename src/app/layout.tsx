import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Cormorant_Garamond, Oswald, Geist_Mono, Caveat } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site";

const sans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const serif = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

// The footer wordmark. Self-hosted by next/font instead of a render-blocking
// Google Fonts stylesheet.
const display = Oswald({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "700",
  display: "swap",
});

// The typed text on the FAQ's index cards. Not preloaded: it is only used
// far down the page, so it shouldn't compete with the hero for bandwidth.
const typed = Geist_Mono({
  variable: "--font-typed",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

// The handwriting in the About notebook.
const hand = Caveat({
  variable: "--font-hand",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});


const TITLE = "Timberfry Studios — Bespoke Teak Interiors & Architectural Craftsmanship";
const DESCRIPTION =
  "Bespoke teak interiors and handcrafted interior architecture from our Mettupalayam, Coimbatore atelier, for homes across Tamil Nadu, Kerala and Karnataka. Hand-drawn layouts, master joinery and one architect from first measure to handover.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Other pages set their own title ("Privacy Policy"), shown as "Privacy Policy · Timberfry Studios".
  title: { default: TITLE, template: "%s · Timberfry Studios" },
  description: DESCRIPTION,
  applicationName: "Timberfry Studios",
  icons: {
    icon: "/images/timberfry-studios-mark.png",
    apple: "/images/timberfry-studios-mark.png",
  },
  keywords: [
    "interior design Mettupalayam Coimbatore",
    "interior design Coimbatore",
    "teak furniture",
    "Chettinad interiors",
    "interior architecture Tamil Nadu",
    "bespoke home decor",
    "pooja room design",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Timberfry Studios",
    title: TITLE,
    description: DESCRIPTION,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3F0E8" },
    { media: "(prefers-color-scheme: dark)", color: "#08090B" },
  ],
  colorScheme: "light",
};

const MOTION_FLAG_SCRIPT = `(function(){try{if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.setAttribute("data-motion","on")}catch(e){}})()`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${serif.variable} ${display.variable} ${typed.variable} ${hand.variable} dark antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Flags motion before first paint so scroll/text reveals can start
            hidden without a flash (see "Motion system" in globals.css). */}
        <script dangerouslySetInnerHTML={{ __html: MOTION_FLAG_SCRIPT }} />
        {/* General Sans isn't on Google Fonts, so it still loads from Fontshare. */}
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
        <link
          href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-ivory text-ink min-h-screen selection:bg-terracotta selection:text-ivory font-sans">
        {children}
      </body>
    </html>
  );
}
