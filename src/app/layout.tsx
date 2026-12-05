import type { Metadata } from "next";
import Script from "next/script";
import { LegacyFrame } from "@/components/legacy/LegacyFrame";

import "./globals.css";

export const metadata: Metadata = {
  title: "mjkwaak",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        {/* 서체가 준비될 때까지 글을 숨김 : globals.css (스크립트 없이 CSS 로만, 3초가 지나면 그냥 보여 줌) */}
      </head>
      <body>
        {/* 홈 · 나 화면 (정적 사이트). 모든 페이지에서 한 번만 불러와 계속 씀 */}
        <LegacyFrame />
        {children}
        {/* Adobe Fonts (산돌명조 Neo1) */}
        <Script src="https://use.typekit.net/nrh5zlj.js" strategy="afterInteractive" id="typekit" />
        <Script id="typekit-load" strategy="afterInteractive">
          {`(function wait(){ if (window.Typekit) { try { window.Typekit.load({ kitId: "nrh5zlj", async: true }) } catch (e) {} } else setTimeout(wait, 50) })()`}
        </Script>
      </body>
    </html>
  );
}
