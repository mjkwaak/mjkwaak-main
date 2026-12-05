"use client";

import { type CSSProperties, useState } from "react";

/** 영상 썸네일 → 누르면 그때 플레이어를 불러와 바로 재생 (브라우저가 소리 있는 자동 재생을 막아서 음소거로 시작) (처음부터 iframe 을 띄우면 무겁고 하얗게 보임) */
export function VideoFacade({ embed, label, className, style }: { embed: string; label: string; className?: string; style?: CSSProperties }) {
  const [on, setOn] = useState(false);
  const yt = embed.match(/embed\/([\w-]{11})/)?.[1];
  const vm = embed.match(/player\.vimeo\.com\/video\/(\d+)/)?.[1];
  const thumb = yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : vm ? `https://vumbnail.com/${vm}.jpg` : null;
  if (on || !thumb)
    return (
      <iframe
        src={`${embed}${embed.includes("?") ? "&" : "?"}autoplay=1&mute=1&playsinline=1`}
        title={label}
        className={className}
        style={style}
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        allowFullScreen
      />
    );
  return (
    <button type="button" className={`v-facade${className ? ` ${className}` : ""}`} style={style} onClick={() => setOn(true)} aria-label={`${label} 재생`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={thumb} alt="" draggable={false} loading="lazy" />
      <span className="v-play" aria-hidden="true" />
    </button>
  );
}
