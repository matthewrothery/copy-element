/** The document shown in an example's sandboxed preview. */
export function buildSrcDoc(html: string, css: string): string {
  return `<html><head><style>${css}</style></head><body>${html}</body></html>`;
}
