import type { QueryParams } from "next-sanity";
import { cacheLife, cacheTag } from "next/cache";

import { client } from "./client";

/** Sanity 데이터 읽기. Publish 한 내용은 10초쯤 뒤 새로고침하면 반영됨 (Cache Components) */
export async function sanityFetch<T>(query: string, params: QueryParams = {}, tags: string[] = []): Promise<T> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 10, expire: 3600 });
  cacheTag("sanity", ...tags);
  return client.fetch<T>(query, params);
}
