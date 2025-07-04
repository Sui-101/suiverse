export function cn(...cls: (string | undefined | null | false)[]) {
  return cls.filter(Boolean).join(" ");
}

/**
 * Normalize category data from backend.
 * The API may return categories as a JSON string or array.
 */
export function parseCategories(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw as string[];
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as string[];
    } catch {
      /* ignore */
    }
    return [raw];
  }
  return [];
}