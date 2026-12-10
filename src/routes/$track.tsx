import { createFileRoute, Link, notFound, Outlet } from "@tanstack/react-router";
import { isTrack } from "@/lib/migration/track";

export const Route = createFileRoute("/$track")({
  beforeLoad: ({ params }) => { if (!isTrack(params.track)) throw notFound(); },
  component: () => <Outlet />,
  notFoundComponent: NotFound,
});

function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-muted-foreground">Choose who you are moving for.</p>
      <div className="mt-6 flex justify-center gap-4">
        <Link to="/$track" params={{ track: "merchant" }} className="text-primary hover:underline">Merchant guide</Link>
        <Link to="/$track" params={{ track: "partner" }} className="text-primary hover:underline">Partner / Portfolio guide</Link>
      </div>
    </main>
  );
}
