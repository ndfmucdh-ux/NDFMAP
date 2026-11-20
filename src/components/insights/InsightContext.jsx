import { useEffect } from "react";
import { setInsightContext } from "@/lib/insightContext";

/** Tells the global AI assistant button what the reader is looking at on this page. Renders nothing. */
export default function InsightContext({ contextType, contextData }) {
  useEffect(() => {
    setInsightContext({ type: contextType, data: contextData || "" });
    return () => setInsightContext({ type: "general", data: "" });
  }, [contextType, contextData]);
  return null;
}