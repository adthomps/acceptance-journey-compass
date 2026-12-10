import { Badge } from "@/components/ui/badge";
import type { Effort } from "@/lib/migration/types";

export function EffortBadge({ effort }: { effort: Effort }) {
  const variant = effort === "High" ? "destructive" : effort === "Medium" ? "secondary" : "outline";
  return <Badge variant={variant}>{effort} effort</Badge>;
}
