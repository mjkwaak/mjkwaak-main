import type { Layout, MediaItem, Slide, Work } from "@/sanity/types";

import { colAt, GUTTER, MARGIN, span, type Stage } from "./grid";

export type Box = { left: number; top: number; width: number; height: number };

export const usable = (m: MediaItem | null | undefined): m is MediaItem =>
  !!m && (m._type === "image" ? !!m.src : m._type === "videoItem" ? !!(m.url || m.file) : !!m.url);

/** 세로 / 가로 */
export function ratioOf(m: MediaItem) {
  if (m._type === "image") {
    const r = imageRect(m);
    if (!r) return 1.414;
    return m.rotate === 90 || m.rotate === 270 ? r[2] / r[3] : r[3] / r[2];
  }
  const [w, h] = (m.ratio || (m._type === "videoItem" ? "16:9" : "4:3")).split(":").map(Number);
  return w && h ? h / w : 9 / 16;
}

/** 크롭 적용 후 잘라낼 픽셀 범위 [x, y, w, h] */
function imageRect(m: MediaItem) {
  if (!m.width || !m.height) return null;
  const c = m.crop || {};
  const x = Math.round((c.left || 0) * m.width), y = Math.round((c.top || 0) * m.height);
  const w = Math.max(1, Math.round((1 - (c.left || 0) - (c.right || 0)) * m.width));
  const h = Math.max(1, Math.round((1 - (c.top || 0) - (c.bottom || 0)) * m.height));
  return [x, y, w, h] as const;
}

/** w : 받을 최대 폭. PC 기본 1800, 모바일은 화면 폭 x 3 정도인 1200 */
export const imageUrl = (m: MediaItem, w = 1800) => {
  const r = imageRect(m);
  const cropped = r && (r[0] || r[1] || r[2] !== m.width || r[3] !== m.height);
  const or = m.rotate && [90, 180, 270].includes(m.rotate) ? `&or=${m.rotate}` : "";
  return `${m.src}?${cropped ? `rect=${r.join(",")}&` : ""}w=${w}&fit=max&auto=format&q=85${or}`;
};

/** YouTube · Vimeo 주소를 끼워 넣기용 주소로 */
export function videoEmbed(url: string) {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}`;
    if (host.endsWith("youtube.com")) {
      const id = u.searchParams.get("v") || u.pathname.match(/\/(?:shorts|embed|live)\/([\w-]+)/)?.[1];
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (host.endsWith("vimeo.com")) {
      const m = u.pathname.match(/(\d+)(?:\/(\w+))?/);
      return m ? `https://player.vimeo.com/video/${m[1]}${m[2] ? `?h=${m[2]}` : ""}` : null;
    }
  } catch {}
  return null;
}

/** 캡션 끔 화면 목록 : 직접 만든 화면 먼저, 그다음 나머지 기본 이미지를 순서대로 */
export function slidesOf(work: Work): { key: string; layout: Layout; items: MediaItem[] }[] {
  const custom = (work.offSlides || [])
    .map((s: Slide) => ({ key: s._key, layout: s.layout || "single", items: (s.items || []).filter(usable) }))
    .filter((s) => s.items.length);
  // 직접 만든 화면에 없는 기본 이미지 · 영상은 그 뒤에 이어서 자동 배치 (기본 칸에 새로 넣으면 캡션 끔에도 바로 나옴)
  const id = (m: MediaItem) => m.src || m.url || m.file || m._key;
  const used = new Set(custom.flatMap((c) => c.items.map(id)));
  const list = (work.media || []).filter(usable).filter((m) => !used.has(id(m)));
  const size = work.offDefault === "row" ? 2 : 1;
  const out: { key: string; layout: Layout; items: MediaItem[] }[] = [...custom];
  for (let i = 0; i < list.length; i += size) {
    const items = list.slice(i, i + size);
    out.push({ key: items[0]._key, layout: items.length > 1 ? "row" : "single", items });
  }
  return out;
}

/**
 * 캡션 끔 배치 : 가로는 항상 그리드 단의 선에 맞춤.
 * 위·아래 여백선 안에 들어가는 가장 넓은 단 수를 골라 가운데에 놓음. 어떤 비율의 이미지를 올려도 자동으로 적용.
 */
export function slideBoxes(s: Stage, layout: Layout, items: MediaItem[]): Box[] {
  // 위쪽은 캡션 켬 이미지 시작선(60)보다 올라가지 않게, 아래쪽은 여백선까지
  const TOP = 60;
  const room = s.height - TOP - MARGIN;
  const ratios = items.map(ratioOf);
  const pair = items.length > 1;
  const row = pair && layout !== "column";
  const choices = (row ? [4, 3, 2, 1] : [8, 6, 4, 3, 2, 1]).filter((c) => (row ? 2 * c : c) <= s.cols);
  const heightFor = (n: number) => {
    const w = span(s, n);
    if (!pair) return w * ratios[0];
    return row ? w * Math.max(...ratios) : w * (ratios[0] + ratios[1]) + GUTTER;
  };
  const n = choices.find((c) => heightFor(c) <= room) ?? 1;
  // 아주 긴 이미지는 한 단 폭에서도 넘치므로, 그때만 높이에 맞춰 줄임 (왼쪽 선은 그리드에 맞음)
  const fit = Math.min(1, room / heightFor(n));
  const w = span(s, n) * fit;
  if (row) {
    const first = Math.floor(s.cols / 2) - n;
    return ratios.map((r, i) => ({ left: colAt(s, first + i * n), top: TOP + (room - w * r) / 2, width: w, height: w * r }));
  }
  const left = colAt(s, Math.floor((s.cols - n) / 2));
  let top = TOP + (room - heightFor(n) * fit) / 2;
  return ratios.map((r) => {
    const box = { left, top, width: w, height: w * r };
    top += w * r + GUTTER;
    return box;
  });
}
