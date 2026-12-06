"use client";

import { useEffect, useRef } from "react";

import type { MediaItem, Work, WorkPageData } from "@/sanity/types";

import { imageUrl, ratioOf, usable, videoEmbed } from "../media";
import { VideoFacade } from "../VideoFacade";
import { MFrame } from "./MFrame";
import { mX, type MStage } from "./useMobile";

const typeNames = (w: Work) => (w.types || []).flatMap((t) => (t ? [t.title] : [])).join(", ");
const hasDetail = (w: Work) => !!(w.media || []).filter(usable).length;

const Lines = ({ text, className }: { text?: string | null; className?: string }) =>
  text ? (
    <div className={className}>
      {text.split("\n").map((line, i) => (
        <p key={i} className={/^\s/.test(line) ? "in" : undefined}>
          {line.trim()}
        </p>
      ))}
    </div>
  ) : null;

/** 이미지 · 영상 하나. 가로 줄에서는 높이 고정, 세로 줄에서는 폭 고정 */
function Media({ m, label, height, width }: { m: MediaItem; label: string; height?: number; width?: number }) {
  const r = ratioOf(m);
  // 세로 줄은 높이를 정수로 : 스크롤 끝에서 마지막 사진 밑선이 그리드 여백선과 어긋나지 않게
  const line = m.outline === false ? "no-line" : undefined;
  const size = height ? { height, width: height / r } : { width, height: Math.round((width || 0) * r) };
  if (m._type === "image")
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={imageUrl(m, 1200)} alt={m.alt || label} draggable={false} loading="lazy" className={line} style={size} />;
  const video = m.url ? videoEmbed(m.url) : null;
  if (video) return <VideoFacade embed={video} label={label} className={line} style={size} />;
  const embed = m._type === "linkEmbed" ? m.url : null;
  if (embed) return <iframe src={embed} title={label} className={line} style={size} allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowFullScreen />;
  if (m.file) return <video src={m.file} controls playsInline preload="metadata" className={line} style={size} />;
  return null;
}

/** 캡션 끔 세로 줄 전체 높이(사진 + 간격 5.5)를 정수로 맞추는 위쪽 여백 : 스크롤 끝에서 마지막 사진 밑선 = 여백선 */
const vPad = (list: MediaItem[], width: number) => {
  const total = list.reduce((sum, m) => sum + Math.round(width * ratioOf(m)), 0) + 5.5 * Math.max(0, list.length - 1);
  return Math.ceil(total) - total;
};

/** 모바일 작업 : 표(7p) → 상세(9p 캡션 켬 = 가로 / 10p 캡션 끔 = 세로) */
/** PC 화면과 같은 상태를 씀 : 창 폭을 바꿔 화면이 바뀌어도 보던 작업·검색어가 그대로 */
export type WorkState = {
  query: string;
  setQuery: (v: string) => void;
  selected: string;
  setSelected: (v: string) => void;
  captions: boolean;
  setCaptions: (f: (c: boolean) => boolean) => void;
  grid: boolean;
  setGrid: (f: (g: boolean) => boolean) => void;
};

export function MWork({ s, works, st }: { s: MStage; st: WorkState } & WorkPageData) {
  const { query, setQuery, selected, setSelected, captions, grid, setCaptions, setGrid } = st;
  const strip = useRef<HTMLDivElement>(null);
  const work = works.find((w) => w._id === selected);

  // 마우스로 볼 때 가로 사진 줄은 세로 휠로도 넘김
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [work, captions]);

  const q = query.trim().toLowerCase();
  const rows = works.filter((w) => !q || [w.title, w.summary, typeNames(w), w.year?.value].join(" ").toLowerCase().includes(q));
  const media = (work?.media || []).filter(usable);
  const label = work?.title || "";
  const cols = `${176 + s.g * 3}px ${118 + s.g * 2}px ${55 + s.g}px`;

  return (
    <MFrame s={s} view="work" grid={grid && !!work}>
      <button
        className="m-t m-btn"
        style={{ left: mX(s, 72), top: 7.15, letterSpacing: -0.3 }}
        onClick={() => {
          setSelected("");
          setQuery("");
        }}
      >
        All Works
      </button>
      <input
        className="m-search"
        style={{ left: 249 + s.g * 4 }}
        type="text"
        placeholder="Search"
        aria-label="Search"
        spellCheck={false}
        autoComplete="off"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setSelected("");
        }}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      />

      {!work && (
        <div className="m-scr m-table">
          {rows.map((w) => {
            const go = hasDetail(w);
            return (
              <div
                key={w._id}
                className={`m-row${go ? " go" : ""}`}
                style={{ gridTemplateColumns: cols }}
                role={go ? "button" : undefined}
                onClick={go ? () => { setSelected(w._id); setCaptions(() => true); } : undefined}
              >
                <span>{w.title}</span>
                <span>{typeNames(w)}</span>
                <span>{w.year?.value}</span>
              </div>
            );
          })}
        </div>
      )}

      {work && captions && (
        <div className="m-scr m-detail" key={work._id}>
          <div className={media.length === 1 ? "m-strip one" : "m-strip"} ref={strip}>
            {media.length === 1
              ? <Media m={media[0]} label={`${label} 1`} width={349 + s.e} />   /* 이미지 하나 : 그리드 전체 폭(6단)에 꽉 차게 */
              : media.map((m, i) => <Media key={m._key} m={m} label={`${label} ${i + 1}`} height={493.4} />)}
          </div>
          <div className="m-cap" style={{ gridTemplateColumns: `${172 + s.g * 3}px ${172 + s.g * 3}px` }}>
            <div>
              <p>{work.year?.value}</p>
              <p>{typeNames(work)}</p>
              <p>&nbsp;</p>
              <Lines text={work.specKo} />
              {work.specKo && work.specEn && <p>&nbsp;</p>}
              <Lines text={work.specEn} className="en" />
            </div>
            <div className="desc">
              {work.captionKo && <p className="pre">{work.captionKo}</p>}
              {work.captionKo && work.captionEn && <p>&nbsp;</p>}
              {work.captionEn && <p className="pre en">{work.captionEn}</p>}
            </div>
          </div>
        </div>
      )}
      {work && !captions && media.length === 1 && (() => {
        // 이미지 하나 : 화면 세로 정중앙, 가로는 그리드 단에 맞춰 가운데 (위아래 여백선 안에 들어가는 가장 넓은 6 · 4 · 2단)
        const m = media[0], r = ratioOf(m), col = 54 + s.g, step = 59 + s.g, room = s.height - 60.5 - 12.5;
        const n = [6, 4, 2].find((c) => (c * col + (c - 1) * 5) * r <= room) ?? 2;
        let w = n * col + (n - 1) * 5;
        if (w * r > room) w = room / r;   // 아주 긴 이미지는 높이에 맞춤
        const left = 13 + ((6 - n) / 2) * step + (n * col + (n - 1) * 5 - w) / 2, top = Math.max(60.5, s.mid - (w * r) / 2);
        return (
          <div className="m-one" key={`${work._id}-1`} style={{ left, top }}>
            <Media m={m} label={`${label} 1`} width={w} />
          </div>
        );
      })()}
      {work && !captions && media.length !== 1 && (
        <div className="m-scr m-vert" key={`${work._id}-v`} style={{ paddingTop: vPad(media, 349 + s.e) }}>
          {media.map((m, i) => <Media key={m._key} m={m} label={`${label} ${i + 1}`} width={349 + s.e} />)}
        </div>
      )}

      {work && (
        <>
          <button className="m-t m-btn m-tool m-grid-btn" style={{ top: s.mid - 20 }} onClick={() => setGrid((g) => !g)}>
            <span>Grid ({grid ? "on" : "off"})</span>
          </button>
          <button className="m-t m-btn m-tool" style={{ top: s.mid }} onClick={() => setCaptions((c) => !c)}>
            <span>Captions ({captions ? "on" : "off"})</span>
          </button>
        </>
      )}
    </MFrame>
  );
}
