import { useEffect, useState } from "react";

export default function ReadingProgress({ scrollRef }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const container = scrollRef?.current;
    if (!container) return undefined;
    const updateProgress = () => {
      const distance = container.scrollHeight - container.clientHeight;
      setProgress(distance > 0 ? Math.min(100, (container.scrollTop / distance) * 100) : 0);
    };
    updateProgress();
    container.addEventListener("scroll", updateProgress, { passive: true });
    return () => container.removeEventListener("scroll", updateProgress);
  }, [scrollRef]);

  return <div aria-hidden="true" className="sticky top-0 z-20 h-1 bg-ndfm-deeper"><div className="h-full bg-ndfm-gold transition-[width] duration-150 motion-reduce:transition-none" style={{ width: `${progress}%` }} /></div>;
}