import { useState } from "react";

import { colAt, COL, MARGIN, type Stage } from "./grid";

const GRAY = ["#231f20", "#414042", "#58595b", "#6d6e71", "#808285", "#939598", "#a7a9ac", "#bcbec0", "#d1d3d4", "#e6e7e8", "#ffffff"];
const CMYK = ["#fff200", "#ec008c", "#00aeef", "#2e3192", "#00a651", "#ed1c24", "#231f20", "#fff799", "#f49ac2", "#6dcff6", "#939598"];

/** 재단선 · 맞춤표 · 컬러바 · 그리드 */
export function Frame({ stage, bars, grid }: { stage: Stage; bars: "home" | "work" | "me"; grid?: boolean }) {
  const { width: w, height: h, mid } = stage;
  // 오른쪽 여백선(마지막 단 오른쪽 끝 선)과 같은 x : 재단선을 그리드 여백선에 딱 맞춤
  const xr = colAt(stage, stage.cols - 1) + COL + stage.gc - 0.5;
  // 메인에서 작업으로 넘어올 때 : 메인의 위쪽 컬러바가 위로 빠지며 사라짐 (정적 사이트의 나 페이지 전환과 같은 움직임)
  const [fromHome] = useState(() => {
    const t = window as Window & { __fromHome?: boolean };
    const v = !!t.__fromHome;
    t.__fromHome = false;
    return v;
  });
  const cross = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <path d={`M${x - 13.5} ${y}h26M${x} ${y - 13}v26`} />
      <circle cx={x} cy={y} r="7" />
    </g>
  );
  return (
    <>
      <svg className="frame" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        <g fill="none" stroke="#000" strokeWidth="1" shapeRendering="crispEdges">
          <path d={`M23.5 0V23.5H0M${xr} 0V23.5H${w}M23.5 ${h}V${h - 22.5}H0M${xr} ${h}V${h - 22.5}H${w}`} />
          {[cross(w / 2 + 0.5, 13.5), cross(w / 2 + 0.5, h - 12.5), cross(11.5, mid + 0.5), cross(w - 10.5, mid + 0.5)]}
        </g>
        <g shapeRendering="crispEdges">
          {bars === "me" ? (
            <>
              {GRAY.map((c, i) => <rect key={`g${i}`} x={w - 10} y={30 + i * 10} width="10" height="10" fill={c} />)}
              {CMYK.map((c, i) => <rect key={`c${i}`} x={w - 10} y={h - 144 + i * 10} width="10" height="10" fill={c} />)}
            </>
          ) : bars === "work" ? (
            // 작업 페이지 : 왼쪽 컬러바가 화면 바깥에서 안으로 들어옴 (정적 사이트와 같은 움직임)
            <>
            {fromHome && (
              <g className="bars-out-up">
                {GRAY.map((c, i) => <rect key={`hg${i}`} x={w / 2 - 508 + i * 10} y="0" width="10" height="10" fill={c} />)}
                {CMYK.map((c, i) => <rect key={`hc${i}`} x={w / 2 + 399 + i * 10} y="0" width="10" height="10" fill={c} />)}
              </g>
            )}
            <g className="bars-in-left">
              {GRAY.map((c, i) => <rect key={`g${i}`} x="0" y={30 + i * 10} width="10" height="10" fill={c} />)}
              {CMYK.map((c, i) => <rect key={`c${i}`} x="0" y={h - 144 + i * 10} width="10" height="10" fill={c} />)}
            </g>
            </>
          ) : (
            <>
              {GRAY.map((c, i) => <rect key={`g${i}`} x={w / 2 - 508 + i * 10} y="0" width="10" height="10" fill={c} />)}
              {CMYK.map((c, i) => <rect key={`c${i}`} x={w / 2 + 399 + i * 10} y="0" width="10" height="10" fill={c} />)}
            </>
          )}
        </g>
      </svg>
      {grid && (
        <svg className="grid" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
          {Array.from({ length: stage.cols * 2 }, (_, i) => {
            const x = colAt(stage, Math.floor(i / 2)) + (i % 2 ? COL + stage.gc - 0.5 : 0.5);
            return <line key={i} className={i === 0 || i === stage.cols * 2 - 1 ? "mg" : ""} x1={x} x2={x} y1={MARGIN + 0.5} y2={h - MARGIN + 0.5} />;
          })}
          {[MARGIN + 0.5, h - MARGIN + 0.5].map((y) => <line key={y} className="mg" x1={MARGIN + 0.5} x2={xr} y1={y} y2={y} />)}
        </svg>
      )}
    </>
  );
}
