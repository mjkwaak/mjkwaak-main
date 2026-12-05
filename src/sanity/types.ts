export type MediaItem = {
  _key: string;
  _type: "image" | "videoItem" | "linkEmbed";
  alt?: string | null;
  /** false 면 테두리 선 없음 (없으면 켬) */
  outline?: boolean | null;
  title?: string | null;
  ratio?: string | null;
  src?: string | null;
  width?: number | null;
  height?: number | null;
  url?: string | null;
  file?: string | null;
  /** Sanity 크롭 (0~1 비율) */
  crop?: { top?: number; bottom?: number; left?: number; right?: number } | null;
  /** 시계 방향 회전 0 · 90 · 180 · 270 */
  rotate?: number | null;
};

export type Layout = "single" | "row" | "column";
export type Slide = { _key: string; layout?: Layout | null; items?: MediaItem[] | null };

export type Work = {
  _id: string;
  title?: string | null;
  summary?: string | null;
  year?: { _id: string; value: number } | null;
  types?: ({ _id: string; title: string } | null)[] | null;
  detailTitle?: string | null;
  specKo?: string | null;
  specEn?: string | null;
  captionKo?: string | null;
  captionEn?: string | null;
  media?: MediaItem[] | null;
  offDefault?: "single" | "row" | null;
  offSlides?: Slide[] | null;
};

export type WorkPageData = {
  years: { _id: string; value: number }[];
  types: { _id: string; title: string }[];
  works: Work[];
};

export type Book = {
  _id: string;
  title: string;
  no3d?: boolean | null;
  author: string;
  translator?: string;
  publisher: string;
  year: number;
  pages: number;
  width: number;
  height: number;
  front?: string;
  spine?: string;
  /** 책등 이미지 가로 ÷ 세로 : 3D 책 두께를 이 비율에 맞춤 */
  spineRatio?: number;
  back?: string;
};
