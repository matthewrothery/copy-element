import type { ReactElement } from "react";
import { Button } from "@/components/Button";
import { ChromeStoreCtaButton } from "@/components/ChromeStoreCtaButton";

type Props = {
  html: string;
  css: string;
  exampleName: string;
  exampleDescription: string;
  onToast: (msg: string) => void;
};

function buildPrompt(
  name: string,
  description: string,
  html: string,
  css: string
): string {
  return `Recreate this UI element as a React functional component using TypeScript.

Element: ${name}
${description}

HTML:
${html}

CSS:
${css}`;
}

export function ExampleActionBar({
  html,
  css,
  exampleName,
  exampleDescription,
  onToast,
}: Props): ReactElement {
  async function copy(label: string, text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      onToast(`${label} copied`);
    } catch {
      onToast("Copy failed. Select the code and copy it by hand.");
    }
  }

  return (
    <div className="action-bar">
      <div className="action-bar-buttons">
        <Button size="sm" variant="secondary" onClick={() => copy("HTML", html)}>
          Copy HTML
        </Button>
        <Button size="sm" variant="secondary" onClick={() => copy("CSS", css)}>
          Copy CSS
        </Button>
        <Button size="sm" variant="secondary" onClick={() => copy("Prompt", buildPrompt(exampleName, exampleDescription, html, css))}>
          Copy Prompt
        </Button>
      </div>
      <div className="action-bar-install">
        <span className="action-bar-hint">Capture your own elements →</span>
        <ChromeStoreCtaButton size="sm" arrow={false} />
      </div>
    </div>
  );
}
