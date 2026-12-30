import { useEffect, useState } from "react";

import { useEvidenceContent } from "./queries";

/** A picture from the encrypted database. It never touches the browser's cache. */
export function EvidencePicture({
  id,
  description,
  className = "",
}: {
  id: number;
  description: string;
  className?: string;
}) {
  const content = useEvidenceContent(id);
  const url = useObjectUrl(content.data);
  if (content.isError) {
    return <span className="text-ink-soft">[{description}: this picture was deleted]</span>;
  }
  return url ? (
    <img src={url} alt={description} className={`block max-w-full ${className}`} />
  ) : (
    <span className="text-ink-soft">Loading {description}</span>
  );
}

/** An address for data that only this page can open. */
function useObjectUrl(data: Blob | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!data) {
      return;
    }
    const created = URL.createObjectURL(data);
    setUrl(created);
    return () => URL.revokeObjectURL(created);
  }, [data]);
  return url;
}
