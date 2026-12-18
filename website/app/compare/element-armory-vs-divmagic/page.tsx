import type { Metadata } from "next";
import type { ReactElement } from "react";
import { ComparePage } from "@/components/ComparePage";
import { divmagicData as data } from "@/data/comparisons/divmagic";
import { buildComparisonMetadata } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata: Metadata = buildComparisonMetadata(data.meta);

export default function CompareVsDivMagicPage(): ReactElement {
  return <ComparePage data={data} />;
}
