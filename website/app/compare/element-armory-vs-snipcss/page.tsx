import type { Metadata } from "next";
import type { ReactElement } from "react";
import { ComparePage } from "@/components/ComparePage";
import { snipcssData as data } from "@/data/comparisons/snipcss";
import { buildComparisonMetadata } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata: Metadata = buildComparisonMetadata(data.meta);

export default function CompareVsSnipCSSPage(): ReactElement {
  return <ComparePage data={data} />;
}
