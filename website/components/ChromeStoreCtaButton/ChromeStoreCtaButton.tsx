"use client";

import type { ReactElement } from "react";
import { ArrowIcon, Button, type ButtonStyle } from "@/components/Button";
import { ChromeStoreCtaLabel } from "@/components/ChromeStoreCtaLabel";
import { track } from "@/lib/analytics";
import { CHROME_STORE_URL } from "@/lib/publicConfig";

type ChromeStoreCtaButtonProps = ButtonStyle & {
  arrow?: boolean;
};

/** The only Chrome Web Store button. Owns the URL, the label and the click event. */
export function ChromeStoreCtaButton({ arrow = true, ...style }: ChromeStoreCtaButtonProps): ReactElement {
  return (
    <Button {...style} href={CHROME_STORE_URL} onClick={() => track("chrome_store_link_clicked")}>
      <ChromeStoreCtaLabel />
      {arrow && <ArrowIcon />}
    </Button>
  );
}
