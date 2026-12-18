import { Code2, Folder, Images, Maximize, MousePointerClick, RefreshCw, SquarePlus } from "lucide-react";
import type { IconPoint } from "@/components/IconPoints";
import { ToolLogo } from "@/components/LogoMarquee";

/** Homepage copy. Every claim here was checked against the extension and the MCP server. */

export const HOW_STEPS = [
  { title: "Add to Chrome", text: "One click, no account. Pin it and it sits next to your address bar." },
  {
    title: "Capture something you like",
    text: "A button, a card, a navbar. Click it and it is in your library with its HTML and CSS.",
  },
  {
    title: "Ask your AI to build it",
    text: "Paste the AI prompt into any chat, or let Claude Code and Cursor fetch the capture over MCP. Both come with a free account.",
  },
] as const;

export const BENEFITS: readonly IconPoint[] = [
  {
    icon: <Code2 />,
    title: "Fits your codebase",
    text: "The advanced prompt in Pro tells your AI to match your codebase's conventions instead of pasting foreign CSS.",
  },
  {
    icon: <Images />,
    title: "Your images, not theirs",
    text: "The same prompt asks your AI to swap external images and icons for yours, or for placeholders.",
  },
  {
    icon: <Folder />,
    title: "Folders",
    text: "Keep pricing, navigation and forms apart, so the right capture is quick to find.",
  },
  { icon: <RefreshCw />, title: "Synced everywhere", text: "Your library follows you to every machine once you sign in." },
  {
    icon: <Maximize />,
    title: "Capture modes",
    text: "Grab a single element, a section, or the whole page at desktop or mobile size.",
  },
  {
    icon: <MousePointerClick />,
    title: "Copy HTML in one click",
    text: "Prefer to do it yourself? Clean HTML and CSS are always one click away.",
  },
];

export const MCP_CLIENTS: readonly IconPoint[] = [
  {
    icon: <ToolLogo name="Claude Code" size={28} />,
    title: "Claude Code",
    text: "Ask for your latest capture and it builds it in your repo over MCP.",
  },
  {
    icon: <ToolLogo name="Cursor" size={28} />,
    title: "Cursor",
    text: "Add one server to your MCP settings and your captures show up in chat.",
  },
  {
    icon: <ToolLogo name="ChatGPT" size={28} />,
    title: "ChatGPT",
    text: "Copy the AI prompt from the extension and paste it in. Needs a free account, nothing to install.",
  },
  {
    icon: <ToolLogo name="Windsurf" size={28} />,
    title: "Windsurf",
    text: "Add the server once and pull your captures into Cascade.",
  },
  {
    icon: <ToolLogo name="VS Code" size={28} />,
    title: "VS Code",
    text: "Use your captures from Copilot agent mode over MCP.",
  },
  { icon: <SquarePlus size={28} />, title: "Any MCP client", text: "Same URL, any client that speaks MCP." },
];

export const MCP_COMMAND = "claude mcp add element-armory --transport http https://mcp.elementarmory.com";
