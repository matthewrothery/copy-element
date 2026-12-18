import type { Metadata } from "next";
import type { ReactElement } from "react";
import { ComparePage } from "@/components/ComparePage";
import { cssScanData as data } from "@/data/comparisons/cssscan";
import { buildComparisonMetadata } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata: Metadata = buildComparisonMetadata(data.meta);

export default function CompareVsCssScanPage(): ReactElement {
  return <ComparePage data={data} />;
}
