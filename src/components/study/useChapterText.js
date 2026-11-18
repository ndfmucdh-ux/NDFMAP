import { useQuery } from '@tanstack/react-query';

const clean = (v) => {
  let txt = v.text.replace(/<h[1-6][^>]*>.*?<\/h[1-6]>/gi, '').replace(/<[^>]+>/g, '').trim();
  const n = String(v.verse);
  if (txt.startsWith(`${n} `) || txt.startsWith(`${n}\u00a0`)) txt = txt.slice(n.length).trim();
  return { verse: v.verse, text: txt };
};

/** Chapter verses for a translation from Bolls.life. */
export default function useChapterText(version, bookNum, chapter) {
  return useQuery({
    queryKey: ['study-chapter', version, bookNum, chapter],
    queryFn: async () => {
      const res = await fetch(`https://bolls.life/get-text/${version}/${bookNum}/${chapter}/`);
      if (!res.ok) throw new Error('chapter');
      return (await res.json()).map(clean);
    },
  });
}