function escapeHtml(input: string) {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderMarkdown(raw: string): string {
  if (!raw) return "";

  const codeBlocks: string[] = [];
  let text = raw.replace(/\r\n/g, "\n");

  // 1. Fenced code blocks ```...```
  text = text.replace(/```([\s\S]*?)```/g, (_, code) => {
    const idx = codeBlocks.length;
    codeBlocks.push(`<pre class="bg-black border border-neutral-800 p-2 my-2 overflow-x-auto text-[11px] text-neutral-200"><code>${escapeHtml(code.trim())}</code></pre>`);
    return `@@CODEBLOCK_${idx}@@`;
  });

  // 2. Escape everything else before inline formatting
  text = escapeHtml(text);

  // 3. Inline code `...`
  const inlineCodes: string[] = [];
  text = text.replace(/`([^`\n]+)`/g, (_, code) => {
    const idx = inlineCodes.length;
    inlineCodes.push(`<code class="bg-neutral-900 border border-neutral-800 px-1 py-0.5 text-[11px] text-neutral-200">${code}</code>`);
    return `@@INLINECODE_${idx}@@`;
  });

  // 4. Blockquotes > line
  text = text.replace(/^&gt; (.+)$/gm, '<blockquote class="border-l-2 border-neutral-600 pl-2.5 text-neutral-400 my-1.5">$1</blockquote>');

  // 5. Links [text](url)
  text = text.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-white underline hover:text-neutral-300">$1</a>'
  );

  // 6. Bold **text**
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

  // 7. Italic *text* or _text_
  text = text.replace(/(^|\s)\*([^*\n]+)\*(?=\s|$)/g, "$1<em>$2</em>");
  text = text.replace(/(^|\s)_([^_\n]+)_(?=\s|$)/g, "$1<em>$2</em>");

  // 8. Strikethrough ~~text~~
  text = text.replace(/~~([^~]+)~~/g, "<del>$1</del>");

  // 9. @mentions
  text = text.replace(
    /(^|\s)@([a-zA-Z0-9_]{3,24})/g,
    '$1<a href="/user/$2" class="text-white underline hover:text-neutral-300">@$2</a>'
  );

  // 10. Restore inline code & code blocks
  text = text.replace(/@@INLINECODE_(\d+)@@/g, (_, i) => inlineCodes[Number(i)]);
  text = text.replace(/@@CODEBLOCK_(\d+)@@/g, (_, i) => codeBlocks[Number(i)]);

  // 11. Newlines to <br>
  text = text.replace(/\n/g, "<br/>");

  return text;
}