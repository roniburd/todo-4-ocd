"use client";

import { useEffect, useState } from "react";

/** Renders an ISO timestamp in the browser's timezone (avoids SSR TZ drift). */
export function LocalTime({ iso }: { iso: string }) {
  const [text, setText] = useState<string>("…");

  useEffect(() => {
    setText(
      new Date(iso).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    );
  }, [iso]);

  return <time dateTime={iso}>{text}</time>;
}
