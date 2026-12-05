import type { MediaItem } from "@/sanity/types";

import { type Box, imageUrl, videoEmbed } from "./media";
import { VideoFacade } from "./VideoFacade";

/** 이미지 · 영상 · 외부 링크 하나를 주어진 자리에 표시 */
export function MediaView({ item, box, label }: { item: MediaItem; box: Box; label: string }) {
  const video = item.url && item._type !== "image" ? videoEmbed(item.url) : null;
  return (
    <div className={`wd-media${item.outline === false ? " no-line" : ""}`} style={box}>
      {item._type === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl(item)} alt={item.alt || label} draggable={false} />
      )}
      {item._type === "videoItem" &&
        (video ? (
          <VideoFacade embed={video} label={label} />
        ) : item.file ? (
          <video src={item.file} controls playsInline preload="metadata" />
        ) : null)}
      {item._type === "linkEmbed" && video && <VideoFacade embed={video} label={label} />}
      {item._type === "linkEmbed" && item.url && !video && (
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
