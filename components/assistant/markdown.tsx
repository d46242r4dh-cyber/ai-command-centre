import { Fragment } from "react";

/** Turns **bold** into <strong>. */
function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={i} className="font-semibold text-ink">{part.slice(2, -2)}</strong> : <Fragment key={i}>{part.replace(/^_(.*)_$/, "$1")}</Fragment>,
  );
}

/**
 * A very small Markdown reader for the assistant's replies:
 * paragraphs, bullet lists, numbered lists and bold text.
 */
export function Markdown({ text }: { text: string }) {
  const blocks: React.ReactNode[] = [];
  const lines = text.split("\n");
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^\s*[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*•]\s+/, ""));
      blocks.push(
        <ul key={i} className="my-2 list-disc space-y-1 pl-5 marker:text-faint">
          {items.map((it, j) => <li key={j}>{inline(it)}</li>)}
        </ul>,
      );
    } else if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+[.)]\s+/, ""));
      blocks.push(
        <ol key={i} className="my-2 list-decimal space-y-1 pl-5 marker:text-faint">
          {items.map((it, j) => <li key={j}>{inline(it)}</li>)}
        </ol>,
      );
    } else if (line.trim() === "") {
      i++;
    } else {
      const para: string[] = [];
      while (i < lines.length && lines[i].trim() !== "" && !/^\s*([-*•]|\d+[.)])\s+/.test(lines[i])) para.push(lines[i++].replace(/^#+\s*/, ""));
      blocks.push(<p key={i} className="my-2 first:mt-0 last:mb-0">{inline(para.join(" "))}</p>);
    }
  }
  return <>{blocks}</>;
}
