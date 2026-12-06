"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

type LegacyWindow = Window & { legacyGo?: (view: string, opt?: { fromWork?: boolean }) => void };
type TopWindow = Window & { feNavigate?: (path: string, from?: string) => void };

/**
 * 직접 만든 정적 사이트(public/legacy, 원본은 main-web-new)를 맨 처음 한 번만 불러와 모든 페이지에서 계속 띄워 둠.
 * 홈(/) · 나(/me) 는 이 화면, 작업(/work) 에서는 가려 둠 → 페이지를 오가도 다시 불러오지 않아 흰 화면이 번쩍이지 않음.
 * 홈 ↔ 나 는 그 안에서 원래 전환 효과(컬러바가 바깥에서 안으로)로 넘어감.
 */
export function LegacyFrame() {
  const path = usePathname();
  const router = useRouter();
  const view = path === "/me" ? "me" : path === "/" ? "home" : "hidden";
  const [src] = useState(() => `/legacy/index.html?view=${view === "me" ? "me" : "home"}`);
  const frame = useRef<HTMLIFrameElement>(null);
  const prev = useRef(view);

  // 정적 사이트 안에서 "작업" 을 누르면 다시 불러오지 않고 fe 안에서 이동
  useEffect(() => {
    (window as TopWindow).feNavigate = (p: string, from?: string) => {
      // 메인 화면에서 작업으로 갈 때 : 작업 페이지가 위쪽 컬러바를 이어받아 빠지게 함
      if (p === "/work" && (from ?? prev.current) === "home") (window as Window & { __fromHome?: boolean }).__fromHome = true;
      router.push(p);
    };
  }, [router]);

  // 주소가 바뀌면 화면을 맞춤 (화면에 그리기 전에). 작업에서 나로 올 때는 위쪽 컬러바 없이 오른쪽 컬러바만 들어옴
  useLayoutEffect(() => {
    const w = frame.current?.contentWindow as LegacyWindow | null;
    if (view === "hidden") w?.legacyGo?.("home");
    else w?.legacyGo?.(view, { fromWork: prev.current === "hidden" });
    prev.current = view;
  }, [view]);

  // 크기는 CSS 파일이 아니라 여기서 바로 지정 : CSS 가 늦게 오면 기본 크기(300x150)로 먼저 떠서 화면이 아주 작게 계산되는 것 방지
  return (
    <iframe
      ref={frame}
      className="legacy"
      src={src}
      title="mjkwaak"
      allow="autoplay; fullscreen"
      // 불러오기가 끝나기 전에 주소가 바뀌었으면 끝난 뒤 맞춤
      onLoad={() => {
        const w = frame.current?.contentWindow as LegacyWindow | null;
        w?.legacyGo?.(view === "hidden" ? "home" : view);
      }}
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100dvh",
        border: 0,
        visibility: view === "hidden" ? "hidden" : "visible",
        pointerEvents: view === "hidden" ? "none" : "auto",
      }}
    />
  );
}
