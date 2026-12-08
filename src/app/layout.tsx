import type { Metadata } from "next";
import { Bricolage_Grotesque, IBM_Plex_Sans_KR } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--nf-display",
  subsets: ["latin"],
});

const body = IBM_Plex_Sans_KR({
  variable: "--nf-body",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  preload: false,
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Digest: 오늘의 개발 소식",
    template: "%s | Digest",
  },
  description:
    "프론트엔드를 중심으로 매일 아침 릴리스, 커뮤니티 화제, 기술블로그, 트렌딩을 한국어로 요약합니다.",
  openGraph: {
    type: "website",
    siteName: "Digest",
    locale: "ko_KR",
  },
};

export default function RootLayout({ children, modal }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${display.variable} ${body.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-24 sm:px-8">{children}</main>
        <SiteFooter />
        {modal}
      </body>
    </html>
  );
}
