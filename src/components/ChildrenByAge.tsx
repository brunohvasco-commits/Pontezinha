import { Card, EmptyState } from "./ui";
import { calcAge } from "../lib/format";
import type { Child } from "../lib/types";

export interface RosterRow {
  id: string;
  daily_number: number | null;
  children: Child;
  serviceTimeLabel: string;
}

function ageGroupLabel(birthDate: string): string {
  const years = calcAge(birthDate);
  if (years < 1) return "Menores de 1 ano";
  return `${years} ano${years === 1 ? "" : "s"}`;
}

/** Ordena "Menores de 1 ano" primeiro, depois por número de anos crescente. */
function ageGroupSortKey(label: string): number {
  if (label.startsWith("Menores")) return -1;
  return parseInt(label, 10);
}

export default function ChildrenByAge({ rows }: { rows: RosterRow[] }) {
  if (rows.length === 0) {
    return <EmptyState title="Nenhuma criança presente no momento" />;
  }

  const groups = new Map<string, RosterRow[]>();
  for (const row of rows) {
    const label = ageGroupLabel(row.children.birth_date);
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label)!.push(row);
  }

  const orderedLabels = Array.from(groups.keys()).sort(
    (a, b) => ageGroupSortKey(a) - ageGroupSortKey(b)
  );

  return (
    <div className="space-y-5">
      {orderedLabels.map((label) => {
        const groupRows = groups.get(label)!.slice().sort((a, b) => {
          const an = a.daily_number ?? 0;
          const bn = b.daily_number ?? 0;
          return an - bn;
        });
        return (
          <div key={label}>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
              {label}
              <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-800">
                {groupRows.length}
              </span>
            </h3>
            <div className="space-y-2">
              {groupRows.map((row) => (
                <Card key={row.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-medium text-gray-900">{row.children.full_name}</p>
                    <p className="text-xs text-gray-500">{row.serviceTimeLabel}</p>
                  </div>
                  {row.daily_number != null && (
                    <span className="rounded-md bg-gray-100 px-2 py-1 text-sm font-semibold text-gray-700">
                      Nº {String(row.daily_number).padStart(2, "0")}
                    </span>
                  )}
                </Card>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
