"use client";

import { useMemo, useSyncExternalStore } from "react";

/** 폭 767 이하 = 모바일 화면 */
const QUERY = "(max-width: 767px)";
const subscribeNarrow = (cb: () => void) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
export const useNarrow = () => useSyncExternalStore(subscribeNarrow, () => window.matchMedia(QUERY).matches, () => false);

export type MStage = { k: number; width: number; height: number; e: number; g: number; mid: number; dy: number };

const subscribeSize = (cb: () => void) => {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
};

/**
 * 인디자인 [메인웹_모바일_375_812] 좌표계.
 * 높이 700 이 다 보이는 배율로 맞추고, 남는 가로 폭(e)은 6단에 똑같이 나눔(g).
 */
export function useMStage(): MStage | null {
  const size = useSyncExternalStore(subscribeSize, () => `${document.documentElement.clientWidth}x${window.innerHeight}`, () => "");
  return useMemo(() => {
    if (!size) return null;
    const [W, H] = size.split("x").map(Number);
    const k = Math.min(W / 375, H / 700);
    const e = Math.max(0, W / k - 375);
    const height = H / k;
    return { k, width: 375 + e, height, e, g: e / 6, mid: height / 2, dy: height / 2 - 405.6 };
  }, [size]);
}

/** 인디자인 x 가 속한 단만큼 늘어난 폭을 따라 이동 */
export const mX = (s: MStage, x: number) => x + s.g * Math.max(0, Math.floor((x - 13) / 59 + 0.3));
