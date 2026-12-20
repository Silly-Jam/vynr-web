"use client";

import { useCallback, useEffect, useState } from "react";
import { browseChanges, PAGE_SIZE } from "@/lib/revision-browser";
import type { RevisionChange } from "@/lib/revision-browser";
import { ChangeList } from "./change-list";

export function ChangeBrowser({ editionId, first, total }: {
  editionId: string;
  first: RevisionChange[];
  total: number;
}) {
  const [open, setOpen] = useState(false);
  const [changes, setChanges] = useState<RevisionChange[]>();
  const [failed, setFailed] = useState(false);
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const url = `/revisions/${editionId}/changes`;

  // A native disclosure may already be open before hydration.
  const onMount = useCallback((element: HTMLDetailsElement | null) => {
    if (element?.open) setOpen(true);
  }, []);

  useEffect(() => {
    if (!open || changes || failed) return;
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Edition unavailable");
        return response.json();
      })
      .then((data) => {
        if (data.editionId !== editionId || !Array.isArray(data.changes) || data.changes.length !== total) {
          throw new Error("Incomplete edition");
        }
        setChanges(data.changes);
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [open, changes, failed, editionId, total, url]);

  const result = browseChanges(changes ?? first, category, query, page);
  const count = changes ? result.total : total;
  const end = result.start + result.rows.length;
  return (
    <details ref={onMount} className="revision-browser" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>Browse all {total.toLocaleString("en-US")} changes</summary>
      {changes ? (
        <div className="revision-controls">
          <select aria-label="Category" value={category}
            onChange={(event) => { setCategory(event.target.value); setPage(0); }}>
            <option value="">All categories</option>
            {Array.from(new Set(changes.map((change) => change.category))).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          <input type="search" aria-label="Search changes" placeholder="Search by name or vintage"
            value={query} onChange={(event) => { setQuery(event.target.value); setPage(0); }} />
        </div>
      ) : failed ? (
        <p role="alert">Only the first {PAGE_SIZE} changes are available.{" "}
          <button onClick={() => setFailed(false)}>Retry</button></p>
      ) : open ? (
        <p role="status">Loading the full list…</p>
      ) : (
        <p>Showing the first {PAGE_SIZE} changes.{" "}
          <a href={url}>Open the full record (JSON)</a>
        </p>
      )}
      <div className="revision-controls">
        <span aria-live="polite">
          {count ? `${result.start + 1}–${end} of ${count.toLocaleString("en-US")}` : "No matching changes"}
        </span>
        <button disabled={!page} onClick={() => setPage(page - 1)}>Previous</button>
        <button disabled={!changes || end >= count} onClick={() => setPage(page + 1)}>Next</button>
      </div>
      <ChangeList changes={result.rows} />
      <a href={url}>Full change record (JSON)</a>
    </details>
  );
}
