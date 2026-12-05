import { sanityFetch } from "@/sanity/fetch";
import { CAMERAS_QUERY } from "@/sanity/queries";

type Cam = { _id: string; group: "film" | "digicam"; name: string; sub?: string; photos?: { url: string; w: number; h: number }[] | null };

/** 나 › 사진을 찍습니다 (public/legacy) 가 <script> 로 읽는 카메라 · 사진 목록. Sanity 에서 추가 · 순서 변경한 그대로 */
export async function GET() {
  const cams = await sanityFetch<Cam[]>(CAMERAS_QUERY);
  const CAMS = cams.map((c) => ({ key: c._id.replace(/[^a-zA-Z0-9]/g, "_"), group: c.group, lines: [c.name, c.sub].filter(Boolean) }));
  const PHOTOS = Object.fromEntries(
    cams.map((c, i) => [CAMS[i].key, (c.photos || []).filter((p) => p?.url).map((p) => [`${p.url}?w=1600&fit=max&auto=format&q=85`, p.w, p.h])]),
  );
  return new Response(`window.CAMS=${JSON.stringify(CAMS)};window.PHOTOS=${JSON.stringify(PHOTOS)};`, {
    headers: { "content-type": "text/javascript; charset=utf-8" },
  });
}
