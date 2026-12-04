"use client";

import Link from "next/link";

import { Frame } from "./Frame";
import { MHome } from "./mobile/MHome";
import { useMStage, useNarrow } from "./mobile/useMobile";
import { useStage } from "./useStage";

export function Home() {
  const stage = useStage();
  const narrow = useNarrow();
  const ms = useMStage();
  if (narrow) return ms ? <MHome s={ms} /> : null;
  if (!stage) return null;
  return (
    <main className="stage" style={{ width: stage.width, height: stage.height, transform: `scale(${stage.k})` }}>
      <Frame stage={stage} bars="home" />
      <Link href="/work" className="head work">
        작업
        <br />
        <span>Work</span>
      </Link>
      <Link href="/me" className="head me">
        나
        <br />
        <span>Me</span>
      </Link>
    </main>
  );
}
