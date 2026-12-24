// The next time the clock shows this hour, always in the future.
export function nextAt(hour: number, now = new Date()) {
  const date = new Date(now);
  date.setHours(hour, 0, 0, 0);
  if (date <= now) date.setDate(date.getDate() + 1);
  return date;
}

// Releases not alerted yet. Nothing is returned on the first run, when every release would count as new.
export const unalerted = <T extends { id: string }>(releases: T[], alerted: string[] | null) =>
  alerted ? releases.filter((r) => !alerted.includes(r.id)) : [];
