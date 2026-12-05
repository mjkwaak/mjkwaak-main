"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import type { Work } from "@/sanity/types";

import { colX, MARGIN, span, type Stage } from "./grid";
import { imageUrl, ratioOf, slideBoxes, slidesOf, usable } from "./media";
import { MediaView } from "./MediaView";

const TOP = 60;
const GAP = 15;
const TEXT_GAP = 58; // 사양 글 아래 → 캡션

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

/** 캡션 켬 : 왼쪽에 이미지 세로 배열(휠로 스크롤), 오른쪽에 타이틀 · 인쇄사양 · 캡션 */
export function CaptionsOn({ work, stage }: { work: Work; stage: Stage }) {
  const media = (work.media || []).filter(usable);
  const width = span(stage, Math.max(2, 4 - stage.drop));
  const left = colX(stage, 2);
  const boxes = media.reduce<{ left: number; top: number; width: number; height: number }[]>((list, m) => {
    const prev = list[list.length - 1];
    return [...list, { left, top: prev ? prev.top + prev.height + GAP : 0, width, height: width * ratioOf(m) }];
  }, []);
  const last = boxes[boxes.length - 1];
  const view = stage.height - TOP - MARGIN;
  const max = Math.max(0, (last ? last.top + last.height : 0) - view);
  const [scroll, setScroll] = useState(0);
  const y = Math.min(scroll, max);
  const caption = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      // 캡션이 넘칠 때 캡션 위에서는 캡션만 스크롤
      const c = caption.current;
      if (c && c.contains(e.target as Node) && c.scrollHeight > c.clientHeight) return;
      e.preventDefault();
      const d = ((e.deltaMode === 1 ? 16 : 1) * e.deltaY) / stage.k;
      setScroll((v) => Math.max(0, Math.min(max, Math.min(v, max) + d)));
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [max, stage.k]);

  const textTop = MARGIN + 37 * (1 + Math.min(stage.extraH, 270) / 1034);
  const title = useRef<HTMLDivElement>(null);
  const spec = useRef<HTMLDivElement>(null);
  const [captionTop, setCaptionTop] = useState(536);
  useLayoutEffect(() => {
    const measure = () => {
      const bottom = Math.max(...[title.current, spec.current].map((el) => (el && el.offsetHeight ? el.offsetTop + el.offsetHeight : textTop)));
      setCaptionTop(bottom + TEXT_GAP);
    };
    measure();
    document.fonts?.ready.then(measure);
  }, [work, stage, textTop]);

  const captionLeft = colX(stage, 7) + 0.5;
  const label = work.title || "";
  return (
    <>
      <div className="wd-clip" style={{ top: TOP, height: view, width: stage.width }}>
        {media.map((m, i) => (
          <MediaView key={m._key} item={m} box={{ ...boxes[i], top: boxes[i].top - y }} label={`${label} ${i + 1}`} />
        ))}
      </div>
      <div ref={title} className="wd-title" style={{ left: colX(stage, 6), top: textTop, width: span(stage, 2) }}>
        <Lines text={work.detailTitle || work.title} />
      </div>
      <div ref={spec} className="wd-spec" style={{ left: colX(stage, 8) + 0.5, top: textTop, width: span(stage, 3) }}>
        <Lines text={work.specKo} className="ko" />
        <Lines text={work.specEn} className="en" />
      </div>
      <div
        ref={caption}
        className="wd-caption"
        style={{ left: captionLeft, top: captionTop, width: stage.width - MARGIN - captionLeft, maxHeight: Math.max(0, stage.height - MARGIN - captionTop) }}
      >
        {work.captionKo && <p className="ko">{work.captionKo}</p>}
        {work.captionEn && <p className="en">{work.captionEn}</p>}
      </div>
    </>
  );
}

/** 캡션 끔 : 정한 순서와 배치대로, 화면을 클릭하면 다음 */
export function CaptionsOff({ work, stage }: { work: Work; stage: Stage }) {
  const slides = useMemo(() => slidesOf(work), [work]);
  const [index, setIndex] = useState(0);
  const slide = slides[index % Math.max(1, slides.length)];

  useEffect(() => {
    // 다음 화면 이미지를 미리 받아 빈 화면이 보이지 않게 함
    slides.forEach((s) => s.items.forEach((m) => m._type === "image" && (new Image().src = imageUrl(m))));
    const onClick = (e: MouseEvent) => {
      const t = e.target;
      if (t instanceof Element && t.closest("button, a, input, video, iframe")) return;   // 글자 등 Element 가 아닌 곳을 눌러도 오류 없이
      setIndex((i) => (i + 1) % Math.max(1, slides.length));
    };
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, [slides]);

  if (!slide) return null;
  const boxes = slideBoxes(stage, slide.layout, slide.items.slice(0, 2));
  return (
    <div className="wd-off">
      {boxes.map((box, i) => (
        <MediaView key={`${slide.key}-${slide.items[i]._key}`} item={slide.items[i]} box={box} label={`${work.title || ""} ${i + 1}`} />
      ))}
      {/* 사진 번호 : Captions 버튼에서 두 줄 띄우고 세로로 하나씩, 지금 화면에 칼표. 누르면 그 화면으로 */}
      {slides.length > 1 && (
        <div className="tool small off-nav" style={{ left: colX(stage, 1), top: stage.mid + 15 + 25 * 3 }}>
          {slides.map((sl, i) => (
            <button key={sl.key} className={`mi${i === index % slides.length ? " sel" : ""}`} onClick={() => setIndex(i)}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
