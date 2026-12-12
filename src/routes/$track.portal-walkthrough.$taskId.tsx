import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { HowToSteps } from "@/components/migration/HowToSteps";
import { ExportMenu } from "@/components/migration/ExportMenu";
import { portalWalkthrough } from "@/lib/migration/portal-walkthrough";
import { sideBySideTasks } from "@/lib/migration/side-by-side";
import { isTrack, trackLabel } from "@/lib/migration/track";

export const Route = createFileRoute("/$track/portal-walkthrough/$taskId")({
  beforeLoad: ({ params }) => { if (!isTrack(params.track) || !portalWalkthrough(params.taskId, params.track)) throw notFound(); },
  head: ({ params }) => {
    const walkthrough = isTrack(params.track) ? portalWalkthrough(params.taskId, params.track) : undefined;
    const title = `${walkthrough?.guide.title ?? "Portal walkthrough"} | Visa Acceptance for SMB`;
    const description = walkthrough?.guide.summary ?? "Task-specific Visa Acceptance for SMB portal instructions.";
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" }] };
  },
  component: PortalWalkthrough,
  notFoundComponent: () => <main className="mx-auto max-w-3xl px-4 py-12"><h1 className="text-2xl font-semibold">Portal walkthrough not found</h1><p className="mt-3 text-muted-foreground">Choose a task from Side by side to open its walkthrough.</p></main>,
});
function PortalWalkthrough() {
  const { track: raw, taskId } = Route.useParams(); const track = isTrack(raw) ? raw : "merchant";
  const walkthrough = portalWalkthrough(taskId, track); if (!walkthrough) return null;
  const { guide, menuPath, recovery } = walkthrough;
  return <main className="mx-auto max-w-3xl space-y-8 px-4 py-10">
    <header className="space-y-3">
      <Link to="/$track/side-by-side" params={{ track }} hash={taskId} className="text-sm text-primary hover:underline">Back to side-by-side comparison</Link>
      <p className="text-sm text-accent-foreground">{trackLabel[track]} · Visa Acceptance for SMB Portal</p>
      <h1 className="text-3xl font-semibold">{guide.title}</h1>
      <p className="break-words font-medium text-primary">{menuPath}</p>
      <p className="text-sm text-muted-foreground">Sign in, then follow the menu path above. Portal links open sign-in, not an authenticated task screen; available actions depend on your account and permissions.</p>
      <p role="note" className="border-l-2 border-destructive pl-3 text-sm">Rehearse in sandbox with test cards. Production actions affect real customers and money; use an approved real card only with permission. This guide does not submit payments or change portal records.</p>
      <div className="flex flex-wrap gap-2">{[guide.primaryAction, guide.secondaryAction].filter(action => action !== undefined).map((action, index) => <Button asChild key={action.url} variant={index === 0 ? "default" : "outline"}><a href={action.url} target="_blank" rel="noreferrer">{action.label}</a></Button>)}<ExportMenu includeBlueprint={false} input={{ track, areas: ["portal"], howto: { ...guide, steps: [...guide.steps, { id: "recovery", title: "If the screen or result differs", body: recovery }] } }} title={guide.title} fileBase={guide.id} /></div>
    </header>
    <section><h2 className="text-xl font-semibold">Before you start</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">{guide.prerequisites.map(item => <li key={item}>{item}</li>)}</ul></section>
    <section><h2 className="mb-3 text-xl font-semibold">Portal steps</h2><HowToSteps steps={guide.steps} track={track} guideId={guide.id} /></section>
    <section><h2 className="text-xl font-semibold">Confirm the result</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">{guide.verify.map(item => <li key={item}>{item}</li>)}</ul></section>
    <section><h2 className="text-xl font-semibold">If the screen or result differs</h2><p className="mt-3 text-sm text-muted-foreground">{recovery}</p><p className="mt-2 text-sm text-muted-foreground">If a menu or action is missing, check the selected environment, merchant, role and enabled products with your administrator. Do not use another person's login.</p></section>
    <section><h2 className="text-xl font-semibold">Official screen instructions</h2>{guide.sources?.map(source => <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="mt-3 block text-sm text-primary underline">{source.label}</a>)}</section>
    <nav aria-label="Other portal tasks" className="border-t border-border pt-6"><h2 className="mb-3 text-xl font-semibold">Other portal tasks</h2><ul className="space-y-2">{sideBySideTasks.filter(task => task.id !== taskId).map(task => <li key={task.id}><Link to="/$track/portal-walkthrough/$taskId" params={{ track, taskId: task.id }} className="text-sm text-primary hover:underline">{task.title}</Link></li>)}</ul></nav>
  </main>;
}
