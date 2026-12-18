import type { Metadata } from "next";
import type { ReactElement } from "react";
import { ComparePage } from "@/components/ComparePage";
import { visbugData as data } from "@/data/comparisons/visbug";
import { buildComparisonMetadata } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata: Metadata = buildComparisonMetadata(data.meta);

export default function CompareVsVisBugPage(): ReactElement {
  return <ComparePage data={data} />;
}
