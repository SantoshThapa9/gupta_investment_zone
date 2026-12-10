import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import Chatbot from "@/components/Chatbot";
import { Inter } from "next/font/google";
import { accountOpeningHref, courseAppUrl } from "@/data/siteConfig";
import { Providers } from "@/app/providers";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://gupta-investment-zone.vercel.app/"),

  applicationName: "Gupta Investment Zone",

  title: {
    default: "Gupta Investment Zone | Trusted by 1,000+ Active Users",
    template: "%s | Gupta Investment Zone",
  },

  description:
    "Trusted by 1,000+ active users, Gupta Investment Zone is a Jamshedpur-based authorized Angel One partner offering online demat account guidance, trading tools information, and investor education. Account availability depends on Angel One's eligibility requirements and service areas.",

  keywords: [
    "Gupta Investment Zone",
    "Gupta Investment Zone Jamshedpur",
    "trusted investment guidance 1000+ active users",
    "demat account Mango Jamshedpur",
    "demat account Jamshedpur",
    "Angel One demat account",
    "stock market trading",
    "stock market trading Jamshedpur",
    "trading platform",
    "investor education",
  ],

  authors: [
    {
      name: "Gupta Investment Zone",
    },
  ],

  creator: "Santosh Thapa",

  publisher: "Gupta Investment Zone",

  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  alternates: {
    canonical: "https://gupta-investment-zone.vercel.app/",
  },

  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },

  openGraph: {
    title: "Gupta Investment Zone | Trusted by 1,000+ Active Users",
    description:
      "Trusted by 1,000+ active users, Gupta Investment Zone provides online Angel One demat account guidance and investor education from Jamshedpur. Account availability depends on Angel One's eligibility requirements and service areas.",
    url: "https://gupta-investment-zone.vercel.app/",
    siteName: "Gupta Investment Zone",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/darkLogo.png",
        alt: "Gupta Investment Zone",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Gupta Investment Zone | Trusted by 1,000+ Active Users",
    description:
      "Trusted by 1,000+ active users, Gupta Investment Zone provides online Angel One demat account guidance and investor education from Jamshedpur. Account availability depends on Angel One's eligibility requirements and service areas.",
    images: ["/darkLogo.png"],
  },

  category: "Finance",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <Providers googleClientId={process.env.GOOGLE_CLIENT_ID ?? ""}>
          <Navigation
            accountOpeningHref={accountOpeningHref}
            courseUrl={courseAppUrl}
          />
          {children}
          <Footer />
          <Chatbot />
        </Providers>
      </body>
    </html>
  );
}
