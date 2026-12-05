import type { MediaItem } from "@/sanity/types";

import { type Box, imageUrl, videoEmbed } from "./media";

/** 이미지 · 영상 · 외부 링크 하나를 주어진 자리에 표시 */
export function MediaView({ item, box, label }: { item: MediaItem; box: Box; label: string }) {
  const video = item._type === "videoItem" && item.url ? videoEmbed(item.url) : null;
  return (
    <div className={`wd-media${item.outline === false ? " no-line" : ""}`} style={box}>
      {item._type === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl(item)} alt={item.alt || label} draggable={false} />
      )}
      {item._type === "videoItem" &&
        (video ? (
          <iframe src={video} title={label} allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowFullScreen />
        ) : item.file ? (
          <video src={item.file} controls playsInline preload="metadata" />
        ) : null)}
      {item._type === "linkEmbed" && item.url && (
        <>
          <iframe src={item.url} title={item.title || item.url} loading="lazy" sandbox="allow-scripts allow-same-origin allow-popups allow-forms" />
          <a className="wd-open" href={item.url} target="_blank" rel="noopener noreferrer">
            {item.title || "새 창에서 열기"} ↗
          </a>
        </>
      )}
    </div>
  );
}
