import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import { Button, Spinner } from "../../components/ui";
import { formatAge, formatServiceTime } from "../../lib/format";
import type { Checkin, Child, Church, ServiceTime } from "../../lib/types";

type Row = Checkin & { children: Child; churches: Church; service_times: ServiceTime };

export default function LabelPrintPage() {
  const { checkinId } = useParams<{ checkinId: string }>();
  const [row, setRow] = useState<Row | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!checkinId) return;
    supabase
      .from("checkins")
      .select("*, children(*), churches(*), service_times(*)")
      .eq("id", checkinId)
      .single()
      .then(({ data }) => {
        setRow((data as Row) ?? null);
        setLoading(false);
      });
  }, [checkinId]);

  if (loading) return <Spinner />;
  if (!row) return <p className="p-4 text-sm text-gray-500">Check-in não encontrado.</p>;

  const number = String(row.daily_number ?? 0).padStart(2, "0");

  return (
    <div className="mx-auto max-w-md p-4">
      <div className="mb-4 flex items-center justify-between print:hidden">
        <Link to="/voluntario/fila" className="text-sm text-brand-700 hover:underline">
          ← voltar para a fila
        </Link>
        <Button onClick={() => window.print()}>Imprimir etiquetas</Button>
      </div>

      <div id="print-area" className="space-y-4">
        <Label
          title="Criança"
          number={number}
          childName={row.children.full_name}
          age={formatAge(row.children.birth_date)}
          church={row.churches.name}
          service={formatServiceTime(row.service_times.weekday, row.service_times.time_of_day)}
        />
        <Label
          title="Responsável"
          number={number}
          childName={row.children.full_name}
          age={formatAge(row.children.birth_date)}
          church={row.churches.name}
          service={formatServiceTime(row.service_times.weekday, row.service_times.time_of_day)}
        />
      </div>
    </div>
  );
}

function Label({
  title,
  number,
  childName,
  age,
  church,
  service,
}: {
  title: string;
  number: string;
  childName: string;
  age: string;
  church: string;
  service: string;
}) {
  return (
    <div className="mx-auto flex aspect-[5/3] w-full max-w-[320px] flex-col justify-between rounded-lg border-2 border-dashed border-gray-400 bg-white p-4 print:break-inside-avoid">
      <div className="flex items-start justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          Pontezinha · {title}
        </span>
        <span className="rounded-md bg-brand-600 px-2 py-0.5 text-lg font-bold text-white">
          {number}
        </span>
      </div>
      <div>
        <p className="text-xl font-bold leading-tight text-gray-900">{childName}</p>
        <p className="text-sm text-gray-600">{age}</p>
      </div>
      <div className="text-xs text-gray-500">
        <p>{church}</p>
        <p>{service}</p>
      </div>
    </div>
  );
}
