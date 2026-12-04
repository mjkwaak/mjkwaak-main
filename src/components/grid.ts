/**
 * 1920 x 1080 기준 12단 그리드 (인디자인 [메인웹] 과 같은 값).
 * 화면은 min(가로/1920, 세로/1080) 배율로 통째로 확대/축소하고, 1920 보다 넓으면 남는 폭(gc)을 12단에 똑같이 나눔.
 * 단 수는 항상 12단 (창을 줄이는 동안 선·글자가 튀지 않게).
 */
export const MARGIN = 23;
export const COL = 143.23;
export const GUTTER = 14.17;
export const PITCH = 157.4;

export type Stage = {
  k: number;
  width: number;
  height: number;
  /** 단 하나에 더해지는 폭 */
  gc: number;
  extraH: number;
  mid: number;
  /** 단 수 (항상 12) */
  cols: number;
  /** 빠진 단 수 (항상 0) */
  drop: number;
};

export function makeStage(w: number, h: number): Stage {
  const k = Math.min(w / 1920, h / 1080);
  const width = w / k;
  const height = h / k;
  return { k, width, height, gc: Math.max(0, (width - 1920) / 12), extraH: height - 1080, mid: height / 2, cols: 12, drop: 0 };
}

/** n 번째 단(0~11)의 왼쪽 x */
export const colAt = (s: Stage, a: number) => MARGIN + a * (PITCH + s.gc);
export const colX = colAt;
/** 단 n 개의 너비 */
export const span = (s: Stage, n: number) => n * (COL + s.gc) + (n - 1) * GUTTER;
