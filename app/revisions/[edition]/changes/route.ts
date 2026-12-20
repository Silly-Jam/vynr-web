import { getAllEditions, getEdition } from "@/lib/revisions";
import { PAGE_SIZE } from "@/lib/revision-browser";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllEditions()
    .filter((entry) => entry.changes.length > PAGE_SIZE)
    .map((entry) => ({ edition: entry.editionId }));
}

// The same public change list, fetched only when a reader opens a large edition.
export async function GET(_request: Request, { params }: { params: Promise<{ edition: string }> }) {
  const entry = getEdition((await params).edition);
  if (!entry) return new Response(null, { status: 404 });
  const changes = entry.changes.map(({ id, category, kind, label, fields, otherFieldCount }) => ({
    id, category, kind, label, fields, otherFieldCount,
  }));
  return Response.json({ editionId: entry.editionId, changes });
}
