import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

// Self-hosted at build time; the browser never calls Google (docs/12-development-rules.md).
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const DESCRIPTION = "Catat mata kuliah, tugas, dan deadline kuliahmu di satu tempat. Datamu tersimpan di browser, tanpa akun.";

// Vercel sets this at build time; the final subdomain is recorded on first deploy (DR-001).
const SITE = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "TaskSync Campus", template: "%s · TaskSync Campus" },
  description: DESCRIPTION,
  applicationName: "TaskSync Campus",
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
  openGraph: {
    title: "TaskSync Campus",
    description: DESCRIPTION,
    type: "website",
    locale: "id_ID",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Logo TaskSync Campus" }],
  },
  // Only the home page is indexable (DR-001); pages override this.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#131C2E" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={jakarta.variable}>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
