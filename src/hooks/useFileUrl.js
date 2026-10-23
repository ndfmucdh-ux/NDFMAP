import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

// Older uploads are plain public URLs; new private uploads store a file URI that needs a short-lived signed link.
export const isPrivateFileUri = (value) => typeof value === "string" && value.length > 0 && !/^(https?:|data:|blob:)/.test(value);

export async function getFileUrl(value) {
  if (!isPrivateFileUri(value)) return value;
  const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: value, expires_in: 3600 });
  return signed_url;
}

export default function useFileUrl(value) {
  const [url, setUrl] = useState(isPrivateFileUri(value) ? "" : value);
  useEffect(() => {
    let active = true;
    if (!isPrivateFileUri(value)) { setUrl(value); return; }
    getFileUrl(value).then(u => { if (active) setUrl(u); });
    return () => { active = false; };
  }, [value]);
  return url;
}