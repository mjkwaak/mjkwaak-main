"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import type { Work, WorkPageData } from "@/sanity/types";

import { Frame } from "./Frame";
import { colX, PITCH, span } from "./grid";
import { imageUrl, slidesOf, usable } from "./media";
import { MWork } from "./mobile/MWork";
import { useMStage, useNarrow } from "./mobile/useMobile";
import { useStage } from "./useStage";
import { CaptionsOff, CaptionsOn } from "./WorkDetail";

const typeNames = (w: Work) => (w.types || []).flatMap((t) => (t ? [t.title] : [])).join(", ");
/** 작업 이미지를 미리 받아 둠 (같은 주소라 누를 때 바로 보임). first=true 면 첫 장만 */
const warmed = new Set<string>();
const warm = (w: Work, first = false) => {
  const list = (w.media || []).filter((m) => usable(m) && m._type === "image");
  (first ? list.slice(0, 1) : list).forEach((m) => {
    const u = imageUrl(m);
    if (warmed.has(u)) return;
    warmed.add(u);
    new Image().src = u;
  });
};
const hasDetail = (w: Work) =>
  !!(w.media?.length || w.offSlides?.length || w.specKo || w.specEn || w.captionKo || w.captionEn);

export function WorkPage({ years, types, works }: WorkPageData) {
  const stage = useStage();
  const [year, setYear] = useState("");
  const [type, setType] = useState("");
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState({ year: false, type: false });
  const [selected, setSelected] = useState("");
  const [captions, setCaptions] = useState(true);
  const [grid, setGrid] = useState(false);
  const narrow = useNarrow();
  const ms = useMStage();

  const work = works.find((w) => w._id === selected);
  const close = () => {
    setSelected("");
    setCaptions(true);
  };

  // 페이지가 뜨면 잠시 뒤 각 작업의 첫 이미지를 차례로 미리 받아 둠
  useEffect(() => {
    const t = setTimeout(() => works.forEach((w) => warm(w, true)), 600);
    return () => clearTimeout(t);
  }, [works]);

  // Sanity 에서 고친 뒤 이 탭으로 돌아오면 새 데이터를 다시 받아옴 (새로고침하지 않아도 반영)
  const router = useRouter();
  useEffect(() => {
    const onVisible = () => document.visibilityState === "visible" && router.refresh();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelected("");
        setCaptions(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (narrow)
    return ms ? (
      <MWork s={ms} years={years} types={types} works={works} st={{ query, setQuery, selected, setSelected, captions, setCaptions, grid, setGrid }} />
    ) : null;
  if (!stage) return null;

  const q = query.trim().toLowerCase();
  const rows = works.filter(
    (w) =>
      (!year || w.year?._id === year) &&
      (!type || w.types?.some((t) => t?._id === type)) &&
      (!q || [w.title, w.summary, typeNames(w), w.year?.value].join(" ").toLowerCase().includes(q)),
  );
  const all = !year && !type && !q;
  const cut = (stage.drop * PITCH) / 2; // 단이 빠지면 앞의 두 열을 나눠 줄임
  const cols = [472 + 3 * stage.gc - cut, 472 + 3 * stage.gc - cut, 256 + 2 * stage.gc, 45];

  const sub = <T extends { _id: string }>(
    name: "year" | "type",
    title: string,
    list: T[],
    value: string,
    set: (v: string) => void,
    label: (item: T) => string | number,
  ) => (
    <>
      <button className="mi" onClick={() => setOpen((o) => ({ ...o, [name]: !o[name] }))} aria-expanded={open[name]}>
        {title}
      </button>
      <div className={`sub${open[name] ? " open" : ""}${value ? " has-sel" : ""}`}>
        <div>
          {list.map((item) => (
            <button
              key={item._id}
              className={`si${value === item._id ? " sel" : ""}`}
              tabIndex={open[name] ? 0 : -1}
              onClick={() => {
                set(value === item._id ? "" : item._id);
                close();
              }}
            >
              {label(item)}
            </button>
          ))}
        </div>
      </div>
    </>
  );

  return (
    <main className="stage" style={{ width: stage.width, height: stage.height, transform: `scale(${stage.k})` }}>
      <Frame stage={stage} bars="work" grid={grid} />
      {work && (captions ? <CaptionsOn key={work._id} work={work} stage={stage} /> : <CaptionsOff key={work._id} work={work} stage={stage} />)}

      <Link href="/" className="head work on">
        작업
        <br />
        <span>Work</span>
      </Link>
      <Link href="/me" className="head me">
        나
        <br />
        <span>Me</span>
      </Link>

      <nav className="menu" style={{ left: colX(stage, 1) }}>
        <button
          className={`mi${all ? " sel" : ""}`}
          onClick={() => {
            setYear("");
            setType("");
            setQuery("");
            setSearching(false);
            close();
          }}
        >
          All Works
        </button>
        {sub("year", "Year", years, year, setYear, (y) => y.value)}
        {sub("type", "Type", types, type, setType, (t) => t.title)}
      </nav>

      <div className="search" style={{ left: colX(stage, 2) }}>
        {searching ? (
          <input
            autoFocus
            aria-label="Search"
            spellCheck={false}
            value={query}
            style={{ width: span(stage, 1) }}
            onChange={(e) => {
              setQuery(e.target.value);
              close();
            }}
            onBlur={() => !query.trim() && setSearching(false)}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          />
        ) : (
          <button onClick={() => setSearching(true)}>Search</button>
        )}
      </div>

      <button className={`tool${work ? " small" : ""}`} style={{ left: colX(stage, 1), top: stage.mid - (work ? 10 : 11) }} onClick={() => setGrid((g) => !g)}>
        {/* off 와 ) 사이를 아주 살짝 띄움 */}
        Grid ({grid ? "on" : <>off<span style={{ marginRight: 1.5 }} /></>})
      </button>
      {work && slidesOf(work).length > 0 && (
        <button className="tool small" style={{ left: colX(stage, 1), top: stage.mid + 15 }} onClick={() => setCaptions((c) => !c)}>
          Captions ({captions ? "on" : "off"})
        </button>
      )}

      {!work && (
        <div className="table-wrap" style={{ left: colX(stage, 3), width: span(stage, 9 - stage.drop), height: stage.height - 62 - 23 }}>
          <table className="table" style={{ width: cols.reduce((a, b) => a + b, 0) }}>
            <colgroup>
              {cols.map((c, i) => <col key={i} style={{ width: c }} />)}
            </colgroup>
            <tbody>
              {rows.map((w) => {
                const go = hasDetail(w);
                return (
                  <tr
                    key={w._id}
                    className={go ? "go" : undefined}
                    tabIndex={go ? 0 : undefined}
                    onMouseEnter={go ? () => warm(w) : undefined}
                    onClick={go ? () => setSelected(w._id) : undefined}
                    onKeyDown={go ? (e) => e.key === "Enter" && setSelected(w._id) : undefined}
                  >
                    {/* 타이틀은 두 단(+칼표 자리)까지만 */}
                    <td><span style={{ maxWidth: span(stage, 2) + 20 }}>{w.title}</span></td>
                    <td><span>{w.summary}</span></td>
                    <td>{typeNames(w)}</td>
                    <td>{w.year?.value}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
