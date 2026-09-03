import { Badge } from "./ui";
import type { CheckinStatus } from "../lib/types";

const LABELS: Record<CheckinStatus, string> = {
  requested: "Solicitado",
  confirmed: "Confirmado",
  checked_out: "Check-out feito",
};

const TONES: Record<CheckinStatus, "yellow" | "green" | "blue"> = {
  requested: "yellow",
  confirmed: "green",
  checked_out: "blue",
};

export default function StatusBadge({ status }: { status: CheckinStatus }) {
  return <Badge tone={TONES[status]}>{LABELS[status]}</Badge>;
}
