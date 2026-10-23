import useFileUrl from "@/hooks/useFileUrl";

/** <img> that works for both public URLs and private file URIs. */
export default function PrivateImage({ src, alt = "", className = "" }) {
  const url = useFileUrl(src);
  if (!url) return <div className={`${className} animate-pulse bg-white/10`} aria-hidden="true" />;
  return <img src={url} alt={alt} className={className} />;
}