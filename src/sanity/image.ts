import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";

import { dataset, projectId } from "./env";

const builder = createImageUrlBuilder({ projectId, dataset });

/** Sanity 이미지 주소 만들기 : urlFor(image).width(900).url() */
export const urlFor = (source: SanityImageSource) => builder.image(source);
