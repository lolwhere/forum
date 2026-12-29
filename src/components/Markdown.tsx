import { renderMarkdown } from "@/lib/markdown";

export function Markdown({ text, className }: { text: string; className?: string }) {
  const html = renderMarkdown(text);
  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}