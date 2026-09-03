export function calcAge(birthDate: string): number {
  const today = new Date();
  const birth = new Date(birthDate + "T00:00:00");
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export function formatAge(birthDate: string): string {
  const today = new Date();
  const birth = new Date(birthDate + "T00:00:00");
  const years = calcAge(birthDate);
  if (years >= 1) return `${years} ano${years === 1 ? "" : "s"}`;
  let months =
    (today.getFullYear() - birth.getFullYear()) * 12 +
    (today.getMonth() - birth.getMonth());
  if (today.getDate() < birth.getDate()) months--;
  months = Math.max(months, 0);
  return `${months} ${months === 1 ? "mês" : "meses"}`;
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("pt-BR");
}

export function formatDateTime(isoStr: string): string {
  return new Date(isoStr).toLocaleString("pt-BR");
}

export function formatTime(isoStr: string): string {
  return new Date(isoStr).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

const WEEKDAYS = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

export function weekdayLabel(weekday: number | null): string {
  if (weekday === null || weekday === undefined) return "";
  return WEEKDAYS[weekday] ?? "";
}

export function formatServiceTime(
  weekday: number | null,
  timeOfDay: string | null
): string {
  const parts: string[] = [];
  if (weekday !== null && weekday !== undefined) parts.push(weekdayLabel(weekday));
  if (timeOfDay) parts.push(timeOfDay.slice(0, 5));
  return parts.join(" · ");
}
