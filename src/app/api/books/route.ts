import { sanityFetch } from "@/sanity/fetch";
import { BOOKS_QUERY } from "@/sanity/queries";
import type { Book } from "@/sanity/types";

/** 나 › 책을 읽습니다 (public/legacy) 가 읽는 책 목록 */
export async function GET() {
  return Response.json(await sanityFetch<Book[]>(BOOKS_QUERY));
}
