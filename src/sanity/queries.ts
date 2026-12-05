import { defineQuery } from "next-sanity";

const media = `{
  _key, _type, alt, title, ratio, "outline": noOutline != true,
  "src": asset->url,
  "width": asset->metadata.dimensions.width,
  "height": asset->metadata.dimensions.height,
  url,
  "file": file.asset->url,
  crop, rotate
}`;

export const WORK_PAGE_QUERY = defineQuery(`{
  "years": *[_type == "year"] | order(orderRank) { _id, value },
  "types": *[_type == "workType"] | order(orderRank) { _id, title },
  "works": *[_type == "work" && hidden != true] | order(orderRank) {
    _id, title, summary,
    "year": year->{ _id, value },
    "types": types[]->{ _id, title },
    detailTitle, specKo, specEn, captionKo, captionEn,
    "media": media[] ${media},
    offDefault,
    "offSlides": offSlides[] { _key, layout, "items": items[] ${media} }
  }
}`);

/** 나 Me › 책을 읽습니다 */
export const BOOKS_QUERY = defineQuery(`*[_type == "book" && hidden != true] | order(orderRank) {
  _id, title, author, translator, publisher, year, pages, width, height, no3d,
  "front": front.asset->url + "?w=1200&fit=max&auto=format&q=85", "spine": spine.asset->url + "?w=1200&fit=max&auto=format&q=85", "back": back.asset->url + "?w=1200&fit=max&auto=format&q=85"
}`);

/** 나 › 사진을 찍습니다 : 카메라 목록과 사진 (순서 그대로) */
export const CAMERAS_QUERY = defineQuery(`*[_type == "camera" && hidden != true] | order(orderRank) {
  _id, group, name, sub,
  "photos": photos[]{ "url": asset->url, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height }
}`);
