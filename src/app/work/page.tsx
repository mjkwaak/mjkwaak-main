import type { Metadata } from "next";

import { WorkPage } from "@/components/WorkPage";
import { sanityFetch } from "@/sanity/fetch";
import { WORK_PAGE_QUERY } from "@/sanity/queries";
import type { WorkPageData } from "@/sanity/types";

export const metadata: Metadata = { title: "작업 Work — mjkwaak" };

export default async function Page() {
  const data = await sanityFetch<WorkPageData>(WORK_PAGE_QUERY);
  return <WorkPage {...data} />;
}
