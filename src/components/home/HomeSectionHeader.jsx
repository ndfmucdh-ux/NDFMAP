import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

/** Small uppercase label with an optional link, as in Veritas. */
export default function HomeSectionHeader({ label, linkTo, linkLabel }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="font-body text-[11px] font-semibold uppercase tracking-[0.2em] text-calm-muted">{label}</h2>
      {linkTo && <Link to={linkTo} className="flex min-h-11 items-center gap-1 font-body text-xs font-semibold text-calm-sage">{linkLabel} <ChevronRight className="h-3 w-3" /></Link>}
    </div>
  );
}