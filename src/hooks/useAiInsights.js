import { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";

/**
 * Hook that fetches/generates AI insights based on user context.
 * Call triggerInsights(context_type, context_data) from any page
 * to generate contextual suggestions.
 */
export default function useAiInsights(userEmail) {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load existing unseen insights on mount
  useEffect(() => {
    if (!userEmail) return;
    base44.entities.AiInsight.filter(
      { user_email: userEmail, seen: false },
      "-relevance_score",
      6
    ).then(setInsights).catch(() => {});
  }, [userEmail]);

  const triggerInsights = useCallback(async (context_type, context_data) => {
    if (!userEmail) return;
    setLoading(true);
    try {
      const res = await base44.functions.invoke("generateContextualInsights", {
        context_type,
        context_data,
      });
      if (res.data?.insights) setInsights(res.data.insights);
    } catch (e) {
      console.error("Insight generation failed:", e);
    }
    setLoading(false);
  }, [userEmail]);

  const markSeen = useCallback(async (id) => {
    await base44.entities.AiInsight.update(id, { seen: true });
    setInsights((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const toggleSave = useCallback(async (id) => {
    // Read latest state via functional updater to avoid stale closures.
    let target;
    setInsights((prev) => {
      target = prev.find((i) => i.id === id);
      return prev;
    });
    if (!target) return;
    const updated = await base44.entities.AiInsight.update(id, { saved: !target.saved });
    setInsights((prev) => prev.map((i) => (i.id === id ? updated : i)));
  }, []);

  return { insights, loading, triggerInsights, markSeen, toggleSave };
}