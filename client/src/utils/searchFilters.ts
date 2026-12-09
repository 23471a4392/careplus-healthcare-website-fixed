export function matchesSearchQuery<T extends Record<string, any>>(
  item: T,
  query: string,
  fields: Array<keyof T>
): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;

  return fields.some((field) => {
    const val = item[field];
    return typeof val === 'string' && val.toLowerCase().includes(normalized);
  });
}

export function filterByStatus<T extends { status?: string }>(items: T[], status: string): T[] {
  if (!status || status.toUpperCase() === 'ALL') return items;
  const target = status.toUpperCase();
  return items.filter((item) => (item.status || '').toUpperCase() === target);
}

export function groupByKey<T extends Record<string, any>>(items: T[], key: keyof T): Record<string, T[]> {
  return items.reduce<Record<string, T[]>>((acc, item) => {
    const group = String(item[key] ?? 'Other');
    if (!acc[group]) acc[group] = [];
    acc[group].push(item);
    return acc;
  }, {});
}
