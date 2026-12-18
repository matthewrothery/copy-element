import type { Metadata } from "next";
import type { ReactElement } from "react";
import { ComparePage } from "@/components/ComparePage";
import { csspeeperData as data } from "@/data/comparisons/csspeeper";
import { buildComparisonMetadata } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata: Metadata = buildComparisonMetadata(data.meta);

export default function CompareVsCssPeeperPage(): ReactElement {
  return <ComparePage data={data} />;
}
