import { useState } from "react";
import { getFileUrl } from "@/hooks/useFileUrl";

/** Opens a private file through a freshly signed link (works for legacy public URLs too). */
export default function PrivateFileLink({ value, children = "Ver archivo", className = "" }) {
  const [opening, setOpening] = useState(false);
  const open = async () => {
    setOpening(true);
    const tab = window.open("", "_blank");
    const url = await getFileUrl(value);
    if (tab) tab.location.href = url; else window.location.href = url;
    setOpening(false);
  };
  return (
    <button type="button" onClick={open} disabled={opening} className={className}>
      {opening ? "Abriendo..." : children}
    </button>
  );
}