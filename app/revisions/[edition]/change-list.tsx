import type { RevisionChange } from "@/lib/revision-browser";
import { describeUpdate, groupByCategory } from "@/lib/revision-browser";

const KIND_LABEL: Record<string, string> = {
  added: "Added",
  removed: "Removed",
  updated: "Refined",
};

function ChangeRow({ change }: { change: RevisionChange }) {
  return (
    <li className="revision-change">
      <span>{KIND_LABEL[change.kind] ?? change.kind}</span>
      <span>
        {change.label}
        {change.kind === "updated" && (
          <span> — {describeUpdate(change)}</span>
        )}
      </span>
    </li>
  );
}

export function ChangeList({ changes }: { changes: RevisionChange[] }) {
  return (
    <>
      {groupByCategory(changes).map((group, index) => (
        <div key={`${group.category}-${index}`} style={{ marginBottom: "2rem" }}>
          <h3
            style={{
              fontSize: "0.8rem",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "var(--atlas-text-placeholder)",
              marginBottom: "0.5rem",
            }}
          >
            {group.category}
          </h3>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {group.changes.map((change) => (
              <ChangeRow
                key={`${change.category}-${change.kind}-${change.id}`}
                change={change}
              />
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}
