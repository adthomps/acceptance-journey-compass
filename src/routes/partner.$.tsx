import { createFileRoute, redirect } from "@tanstack/react-router";

// Old /partner/... links (single partner track) now live under /acquirer/...; kept as a permanent redirect.
export const Route = createFileRoute("/partner/$")({
  beforeLoad: ({ params, search }) => {
    throw redirect({ href: `/acquirer/${params._splat ?? ""}${searchString(search)}`, statusCode: 301 });
  },
});

function searchString(search: Record<string, unknown>): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(search)) if (v !== undefined) q.set(k, typeof v === "string" ? v : JSON.stringify(v));
  const s = q.toString();
  return s ? `?${s}` : "";
}
