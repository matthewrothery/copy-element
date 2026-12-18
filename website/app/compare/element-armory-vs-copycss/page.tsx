import type { Metadata } from "next";
import type { ReactElement } from "react";
import { ComparePage } from "@/components/ComparePage";
import { copycssData as data } from "@/data/comparisons/copycss";
import { buildComparisonMetadata } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata: Metadata = buildComparisonMetadata(data.meta);

export default function CompareVsCopyCSSPage(): ReactElement {
  return <ComparePage data={data} />;
}
