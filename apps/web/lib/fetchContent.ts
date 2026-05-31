export async function fetchJSONFallback() {
  const res = await fetch('/content/prepositions.json', { cache: 'no-store' });
  if (!res.ok) throw new Error('fallback json missing');
  return res.json();
}

export async function fetchHybrid<T>(fetcher: () => Promise<T>): Promise<T> {
  const mode = process.env.NEXT_PUBLIC_CONTENT_MODE ?? 'hybrid';
  if (mode === 'cloud') return await fetcher();
  try { return await fetcher(); }
  catch {
    const json = await fetchJSONFallback();
    // @ts-ignore
    return json;
  }
}
