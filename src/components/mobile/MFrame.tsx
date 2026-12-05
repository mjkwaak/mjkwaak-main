"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";

import type { MStage } from "./useMobile";

const GRAY = ["#231f20", "#414042", "#58595b", "#6d6e71", "#808285", "#939598", "#a7a9ac", "#bcbec0", "#d1d3d4", "#e6e7e8", "#ffffff"];
const CMYK = ["#fff200", "#ec008c", "#00aeef", "#2e3192", "#00a651", "#ed1c24", "#231f20", "#fff799", "#f49ac2", "#6dcff6", "#939598"];

export type MView = "home" | "work" | "me";

/** 모바일 공통 : 재단선 · 맞춤표 · 컬러바 · 그리드 · 머리글(작업 / 나) */
export function MFrame({ s, view, grid, children }: { s: MStage; view: MView; grid?: boolean; children?: ReactNode }) {
  const { width: w, height: h } = s;
  // 메인에서 작업으로 올 때 : 메인의 위쪽 컬러바가 위로 빠지고 왼쪽 컬러바가 들어옴 (정적 사이트 모바일과 같은 움직임)
  const [fromHome] = useState(() => {
    const t = window as Window & { __fromHome?: boolean };
    const v = view === "work" && !!t.__fromHome;
    if (view === "work") t.__fromHome = false;
    return v;
  });
  const cross = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <path d={`M${x - 5.5} ${y}h11M${x} ${y - 5.5}v11`} />
      <circle cx={x} cy={y} r="2.9" />
    </g>
  );
  const bar = (colors: string[], style: React.CSSProperties, cls: string) => (
    <div className={`m-bars ${cls}`} style={style}>
      {colors.map((c, i) => <i key={i} style={{ background: c }} />)}
    </div>
  );
  return (
    <main className="m-stage" style={{ width: w, height: h, transform: `scale(${s.k})` }}>
      <svg className="m-marks" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        <g fill="none" stroke="#000" strokeWidth=".5">
          {/* 재단선 = 그리드 여백선 (선 안쪽 가장자리) */}
          <path d={`M13.25 0v13.25H0M${w - 13.25} 0v13.25H${w}M13.25 ${h}v-12.75H0M${w - 13.25} ${h}v-12.75H${w}`} />
          {[cross(w / 2, 5.2), cross(w / 2, h - 5.9), cross(5.1, h / 2), cross(w - 5.5, h / 2)]}
        </g>
      </svg>
      {view === "home" && (
        <>
          {bar(GRAY, { left: 50 + s.e * 0.133 }, "top")}
          {bar(CMYK, { left: 230 + s.e * 0.613 }, "top")}
        </>
      )}
      {view !== "home" && (
        <>
          {fromHome && bar(GRAY, { left: 50 + s.e * 0.133 }, "top m-out-up")}
          {fromHome && bar(CMYK, { left: 230 + s.e * 0.613 }, "top m-out-up")}
          {bar(GRAY, { top: 34, [view === "work" ? "left" : "right"]: 0 }, `side${view === "work" ? " m-in-left" : ""}`)}
          {bar(CMYK, { bottom: 33, [view === "work" ? "left" : "right"]: 0 }, `side${view === "work" ? " m-in-left" : ""}`)}
        </>
      )}
      {grid && (
        <svg className="m-grid" shapeRendering="crispEdges" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => {
            // 선(0.5) 이 단 안쪽 가장자리에 오게 : 이미지 테두리(안쪽 0.5)와 겹침
            const x = 13 + Math.floor(i / 2) * (59 + s.g) + (i % 2 ? 54 + s.g - 0.25 : 0.25);
            return <line key={i} className={i === 0 || i === 11 ? "mg" : ""} x1={x} x2={x} y1={13} y2={h - 13} />;
          })}
          {[13.25, h - 12.75].map((y) => <line key={y} className="mg" x1={13} x2={w - 13} y1={y} y2={y} />)}
        </svg>
      )}

      <Link href={view === "work" ? "/" : "/work"} className={`m-head m-work${view === "work" ? " on" : ""}`}>
        <span className="m-hl" style={{ top: 4.39 }}>작업</span>
        <span className="m-hl" style={{ top: 20.99 }}>
          Work<i className="m-sym dd" aria-hidden="true" />
        </span>
      </Link>
      <Link href={view === "me" ? "/" : "/me"} className={`m-head m-me${view === "me" ? " on" : ""}`}>
        <span className="m-hl" style={{ top: 4.39 }}>나</span>
        <span className="m-hl" style={{ top: 20.99 }}>
          <i className="m-sym dd" aria-hidden="true" />Me
        </span>
      </Link>
      {children}
    </main>
  );
}
