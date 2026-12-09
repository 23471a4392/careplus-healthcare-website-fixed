export function formatCurrencyInr(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `₹${safe.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function formatClinicalDate(input: string | Date | null | undefined): string {
  if (!input) return '—';
  const date = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return String(input);
  return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: '2-digit' });
}

export function getInitials(name: string | undefined | null): string {
  if (!name || !name.trim()) return 'CP';
  return name
    .replace(/^Dr\.\s+/i, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function truncateText(text: string, maxLength = 80): string {
  if (!text || text.length <= maxLength) return text || '';
  return `${text.slice(0, Math.max(0, maxLength - 3)).trimEnd()}...`;
}
