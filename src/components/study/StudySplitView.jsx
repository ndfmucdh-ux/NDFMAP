import { useState } from 'react';
import NativeSelect from '@/components/ui/NativeSelect';
import { BOLLS_VERSIONS } from '@/lib/bibleVersions';
import useChapterText from '@/components/study/useChapterText';

const field = 'min-h-11 w-full rounded-xl border border-calm-line bg-calm-paper px-3 font-body text-sm text-calm-ink';

function Column({ version, onVersion, bookNum, chapter }) {
  const { data = [], isPending, isError } = useChapterText(version, bookNum, chapter);
  return (
    <div className="min-w-0 space-y-3">
      <NativeSelect value={version} onChange={(e) => onVersion(e.target.value)} aria-label="Versión" className={field}>
        {BOLLS_VERSIONS.map((v) => <option key={v.id} value={v.id}>{v.id} · {v.name}</option>)}
      </NativeSelect>
      <div className="card-soft p-4 font-display text-[15px] leading-relaxed text-calm-ink">
        {isPending && <p role="status" className="text-calm-muted">…</p>}
        {isError && <p className="text-calm-muted">No disponible.</p>}
        {data.map((v) => <p key={v.verse} className="mb-2"><sup className="mr-1 font-body text-[10px] font-bold text-calm-sage">{v.verse}</sup>{v.text}</p>)}
      </div>
    </div>
  );
}

/** Two translations of the same chapter, side by side. */
export default function StudySplitView({ bookNum, chapter }) {
  const [left, setLeft] = useState('BTX3');
  const [right, setRight] = useState('RV1960');
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Column version={left} onVersion={setLeft} bookNum={bookNum} chapter={chapter} />
      <Column version={right} onVersion={setRight} bookNum={bookNum} chapter={chapter} />
    </div>
  );
}