import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // 정적 사이트 사진(public/legacy/assets)만. index.html 은 캐시하지 않아 수정이 바로 보임 : 한 번 받으면 브라우저에 하루 동안 저장, 그 뒤에도 일주일은 바로 보여 주고 뒤에서 새로 받음
  async headers() {
    return [
      {
        source: "/legacy/assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default nextConfig;
