import { useState, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Rotating color palette from the NDFM brand.
 * Each paragraph/item gets a distinct color for visual distinction.
 */
/* Text colour is inherited from the surrounding surface so the summary stays
   legible on both the dark reader and the light listing themes. */
const PARAGRAPH_COLORS = [{ bg: 'bg-calm-sand', border: 'border-l-calm-sage' }];

const LIST_ITEM_COLORS = [{ bg: 'bg-calm-sand', border: 'border-calm-line', dot: 'bg-calm-sage' }];

/** Max visible lines before "read more" kicks in on mobile */
const COLLAPSE_THRESHOLD = 120; // characters before we collapse

function parseContentBlocks(htmlString) {
  if (!htmlString) return [];
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, "text/html");
  const nodes = Array.from(doc.body.children);
  const blocks = [];

  for (const node of nodes) {
    const tag = node.tagName?.toLowerCase();
    if (tag === "blockquote") {
      blocks.push({ type: "blockquote", html: node.innerHTML });
    } else if (tag === "ul" || tag === "ol") {
      const items = Array.from(node.querySelectorAll("li")).map(li => li.innerHTML);
      blocks.push({ type: "list", items });
    } else if (tag === "p") {
      blocks.push({ type: "paragraph", html: node.innerHTML, text: node.textContent || "" });
    } else {
      // Anything else as a raw block
      blocks.push({ type: "raw", html: node.outerHTML });
    }
  }
  return blocks;
}

function ReadMark({ storageKey, index }) {
  const key = `${storageKey}_read_${index}`;
  const [read, setRead] = useState(false);

  useEffect(() => {
    setRead(localStorage.getItem(key) === "1");
  }, [key]);

  const toggle = () => {
    const next = !read;
    if (next) localStorage.setItem(key, "1");
    else localStorage.removeItem(key);
    setRead(next);
  };

  return (
    <button
      onClick={toggle}
      className={`shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
        read
          ? "bg-ndfm-gold/30 border-ndfm-gold text-ndfm-gold"
          : "border-white/20 text-transparent hover:border-white/40"
      }`}
      title={read ? "Marcar como no leído" : "Marcar como leído"}
    >
      <Check size={10} strokeWidth={3} />
    </button>
  );
}

function CollapsibleText({ html, storageKey, index, colorClass }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = (html || "").length > COLLAPSE_THRESHOLD;

  return (
    <div className="flex items-start gap-2">
      <ReadMark storageKey={storageKey} index={index} />
      <div className="flex-1 min-w-0">
        <div
          className={`font-serif text-[14px] leading-[1.85] ${colorClass} transition-all ${
            !expanded && isLong ? "line-clamp-3" : ""
          }`}
          dangerouslySetInnerHTML={{ __html: html }}
        />
        {isLong && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="font-sans text-[11px] font-bold text-ndfm-gold/70 hover:text-ndfm-gold mt-1 flex items-center gap-1 transition-colors"
          >
            {expanded ? "Ver menos" : "Leer más"}
            <ChevronDown size={12} className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Renders the inner content of a sermon section with:
 * - Per-paragraph distinct colors
 * - Read more / collapse for long text
 * - Per-paragraph read checkmarks
 * - Colored list items and blockquotes
 */
export default function SermonSectionContent({ htmlContent, sectionId, sermonId }) {
  const blocks = parseContentBlocks(htmlContent);
  const storageKey = `sermon_${sermonId}_${sectionId}`;

  if (blocks.length === 0) return null;

  return (
    <div className="sermon-summary-prose space-y-3">
      {blocks.map((block, i) => {
        const pColor = PARAGRAPH_COLORS[i % PARAGRAPH_COLORS.length];

        if (block.type === "blockquote") {
          return (
            <div key={i} className="flex items-start gap-2">
              <ReadMark storageKey={storageKey} index={i} />
              <blockquote className={`flex-1 ${pColor.bg} border-l-4 ${pColor.border} rounded-r-xl px-4 py-3`}>
                <div className="font-serif text-[14px] leading-[1.85] italic opacity-90" dangerouslySetInnerHTML={{ __html: block.html }} />
              </blockquote>
            </div>
          );
        }

        if (block.type === "list") {
          return (
            <div key={i} className="space-y-2">
              {block.items.map((item, j) => {
                const lc = LIST_ITEM_COLORS[j % LIST_ITEM_COLORS.length];
                return (
                  <div key={j} className="flex items-start gap-2">
                    <ReadMark storageKey={storageKey} index={`${i}_${j}`} />
                    <div className={`flex-1 flex items-start gap-2.5 ${lc.bg} border ${lc.border} rounded-xl px-3.5 py-2.5`}>
                      <span className={`shrink-0 w-2 h-2 rounded-full ${lc.dot} mt-1.5`} />
                      <span className="font-sans text-[13px] leading-relaxed opacity-90" dangerouslySetInnerHTML={{ __html: item }} />
                    </div>
                  </div>
                );
              })}
            </div>
          );
        }

        if (block.type === "paragraph") {
          return (
            <div key={i} className={`${pColor.bg} border-l-4 ${pColor.border} rounded-r-xl px-4 py-3`}>
              <CollapsibleText
                html={block.html}
                storageKey={storageKey}
                index={i}
                colorClass="opacity-90"
              />
            </div>
          );
        }

        // raw fallback
        return (
          <div key={i} className="flex items-start gap-2">
            <ReadMark storageKey={storageKey} index={i} />
            <div className="flex-1 devocional-clase-content" dangerouslySetInnerHTML={{ __html: block.html }} />
          </div>
        );
      })}
    </div>
  );
}