import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Inter } from "next/font/google";
import "./globals.css";
import "./assistant.css";
import "./media.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Chatbot } from "@/components/Chatbot";
import JsonLd from "@/components/JsonLd";
import { organizationJsonLd, financialServiceJsonLd, baseUrl } from "@/lib/seo";

const plexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-latin",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ISG | بوابة الحلول المبتكرة — استشارات مالية وتجارية",
    template: "%s | ISG — بوابة الحلول المبتكرة",
  },
  description:
    "ISG شريك استشاري لهيكلة الشركات وتطوير أعمالها وتحولها الرقمي والمالي، نقدّم الاستشارات الإدارية وتطوير الأعمال والاستشارات المالية، ونرفع كفاءة الأعمال بالنظم الحديثة والذكاء الاصطناعي، ونؤهل الشركات للنمو والاستثمار.",
  metadataBase: baseUrl() ? new URL(baseUrl()) : undefined,
  alternates: { canonical: "/" },
  openGraph: {
    title: "ISG | بوابة الحلول المبتكرة",
    description: "نبني شركات أقوى ونجهّزها للنمو المستدام والتحوّل المالي والتقني.",
    type: "website",
    locale: "ar_SA",
    siteName: "ISG — بوابة الحلول المبتكرة",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "ISG — بوابة الحلول المبتكرة" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ISG | بوابة الحلول المبتكرة",
    description: "نبني شركات أقوى ونجهّزها للنمو المستدام والتحوّل المالي والتقني.",
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a2540",
};

const themeScript = `(function(){try{var t;try{t=localStorage.getItem('isg-theme')}catch(e){}if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.setAttribute('data-theme','dark')}}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={`${plexSansArabic.variable} ${inter.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <a className="skip-link" href="#main">
          تجاوز إلى المحتوى
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Chatbot />
        <JsonLd data={organizationJsonLd()} />
        <JsonLd data={financialServiceJsonLd()} />
      </body>
    </html>
  );
}
