import useFileUrl from "@/hooks/useFileUrl";

/** Chat photo: private uploads get a short-lived signed link when shown. */
export default function ChatImage({ src }) {
  const url = useFileUrl(src);
  if (!url) return <div className="mt-1 h-40 w-[220px] animate-pulse rounded-xl bg-calm-sand" aria-hidden="true" />;
  return (
    <button type="button" onClick={() => window.open(url, "_blank", "noopener")} className="mt-1 block" aria-label="Abrir imagen / Open image">
      <img src={url} alt="" className="max-w-[260px] rounded-xl" />
    </button>
  );
}