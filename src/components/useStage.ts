"use client";

import { useMemo, useSyncExternalStore } from "react";

import { makeStage } from "./grid";

const subscribe = (cb: () => void) => {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
};

/** 창 크기에 맞는 그리드 값. 서버에서는 크기를 모르므로 null */
export function useStage() {
  const size = useSyncExternalStore(subscribe, () => `${window.innerWidth}x${window.innerHeight}`, () => "");
  return useMemo(() => {
    if (!size) return null;
    const [w, h] = size.split("x").map(Number);
    return makeStage(w, h);
  }, [size]);
}
