import { useLocation } from 'react-router-dom';
import InsightTriggerButton from '@/components/insights/InsightTriggerButton';
import { useInsightContextValue } from '@/lib/insightContext';

const HIDDEN = ['/', '/login', '/register', '/forgot-password', '/reset-password', '/onboarding'];

/** The draggable AI assistant button, available on every signed-in page. */
export default function GlobalInsightButton() {
  const { pathname } = useLocation();
  const ctx = useInsightContextValue();
  if (HIDDEN.includes(pathname)) return null;
  return <InsightTriggerButton contextType={ctx.type} contextData={ctx.data || pathname} />;
}