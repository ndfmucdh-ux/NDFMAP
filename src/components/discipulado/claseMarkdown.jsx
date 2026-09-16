/** Shared markdown renderers for class content on Sanctuary Night reading surfaces. */
export const claseMarkdownComponents = {
  blockquote: ({ children }) => <div className="mb-8 rounded-r-2xl border-l-4 border-calm-sage bg-calm-paper p-6 font-body text-calm-ink [&_p]:mb-0 [&_p]:text-calm-ink">{children}</div>,
  h3: ({ children }) => <h3 className="mb-4 mt-10 border-b border-calm-line pb-3 font-heading text-xl font-bold text-calm-sage">{String(children)}</h3>,
  p: ({ children }) => <p className="mb-6 font-body text-[15px] leading-[1.9] text-calm-ink/90 md:text-base">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold text-calm-sage">{children}</strong>,
  ol: ({ children }) => <ol className="mb-8 list-none space-y-3">{children}</ol>,
  ul: ({ children }) => <ul className="mb-8 list-none space-y-3">{children}</ul>,
  li: ({ children }) => (
    <li className="flex items-start gap-3 rounded-xl border border-calm-line bg-calm-paper px-5 py-3.5">
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-calm-sand font-body text-[11px] font-bold text-calm-sage">✓</span>
      <span className="font-body text-sm leading-relaxed text-calm-ink/90">{children}</span>
    </li>
  ),
  hr: () => <div className="my-8 border-t border-calm-line" />,
};