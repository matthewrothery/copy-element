import type { ReactElement } from "react";
import { AI_TOOLS, type AiToolName } from "./logos";

export function ToolLogo({ name, size = 22 }: { name: AiToolName; size?: number }): ReactElement {
  const tool = AI_TOOLS.find((item) => item.name === name);
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d={tool?.path} />
    </svg>
  );
}
