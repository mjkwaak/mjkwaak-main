"use client";

import { MFrame } from "./MFrame";
import type { MStage } from "./useMobile";

/** 모바일 메인 (1p) */
export function MHome({ s }: { s: MStage }) {
  return <MFrame s={s} view="home" />;
}
