// Minimal Strapi 5 REST client used at build time.
//
// STRAPI_URL        Base URL of your Strapi server, e.g. http://localhost:1337
// STRAPI_API_TOKEN  Optional read-only API token (Settings -> API Tokens).
//                   Not needed if the Public role can read the content types.

const STRAPI_URL = (import.meta.env.STRAPI_URL ?? process.env.STRAPI_URL ?? '').replace(/\/+$/, '');
const STRAPI_API_TOKEN = import.meta.env.STRAPI_API_TOKEN ?? process.env.STRAPI_API_TOKEN ?? '';

export const strapiEnabled = STRAPI_URL !== '';

/** Turns a relative Strapi media URL (local upload provider) into an absolute one. */
export function mediaUrl(url: string | undefined | null): string {
  if (!url) return '';
  return /^https?:\/\//.test(url) || !strapiEnabled ? url : `${STRAPI_URL}${url}`;
}

type Query = Record<string, string | number>;

/** Fetches every entry of a collection type (follows pagination). */
export async function fetchCollection<T>(pluralApiId: string, query: Query = {}): Promise<T[]> {
  const items: T[] = [];
  let page = 1;
  let pageCount = 1;
  do {
    const params = new URLSearchParams({
      ...Object.fromEntries(Object.entries(query).map(([k, v]) => [k, String(v)])),
      'pagination[page]': String(page),
      'pagination[pageSize]': '100',
    });
    const url = `${STRAPI_URL}/api/${pluralApiId}?${params}`;
    let res: Response;
    try {
      res = await fetch(url, {
        headers: STRAPI_API_TOKEN ? { Authorization: `Bearer ${STRAPI_API_TOKEN}` } : {},
      });
    } catch (err) {
      throw new Error(`[strapi] Could not reach ${STRAPI_URL}. Is Strapi running? (${(err as Error).message})`);
    }
    if (!res.ok) {
      const hint =
        res.status === 401 || res.status === 403
          ? ' Give the Public role "find" access to this content type, or set STRAPI_API_TOKEN.'
          : '';
      throw new Error(`[strapi] GET /api/${pluralApiId} failed: ${res.status} ${res.statusText}.${hint}`);
    }
    const json = (await res.json()) as { data: T[]; meta?: { pagination?: { pageCount: number } } };
    items.push(...json.data);
    pageCount = json.meta?.pagination?.pageCount ?? 1;
    page++;
  } while (page <= pageCount);
  return items;
}
