import ReactMarkdown from 'react-markdown';
import rehypeSanitize from 'rehype-sanitize';

// Used by the project page and the admin preview, so both look the same
export function MarkdownContent({ children }: { children: string }) {
  return (
    <div className="prose prose-stone max-w-none prose-headings:font-display prose-headings:font-bold prose-headings:text-brand-dark prose-p:text-brand-muted prose-p:leading-relaxed prose-strong:text-brand-dark prose-code:font-mono prose-code:text-warm-orange prose-pre:bg-[#FAF9F6] prose-pre:border prose-pre:border-border">
      <ReactMarkdown rehypePlugins={[rehypeSanitize]}>{children}</ReactMarkdown>
    </div>
  );
}
