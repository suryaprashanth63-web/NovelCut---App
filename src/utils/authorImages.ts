const wikiPortraitCache = new Map<string, string | null>();
const inflightRequests = new Map<string, Promise<string | null>>();

function cleanAuthorName(name: string): string {
  return name
    .replace(/\s*\(.*?\)\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Resolves a real portrait thumbnail URL for an author from Wikipedia REST / search APIs,
 * caching results in memory so avatars across cards do not re-fetch repeatedly.
 */
export async function resolveWikipediaPortrait(authorName: string): Promise<string | null> {
  const clean = cleanAuthorName(authorName);
  if (!clean || clean === 'Unknown Author' || clean === 'Manga Creator') {
    return null;
  }

  const cacheKey = clean.toLowerCase();
  if (wikiPortraitCache.has(cacheKey)) {
    return wikiPortraitCache.get(cacheKey) ?? null;
  }

  const existing = inflightRequests.get(cacheKey);
  if (existing) {
    return existing;
  }

  const promise = (async () => {
    try {
      const slug = encodeURIComponent(clean.replace(/\s+/g, '_'));
      const summaryRes = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`
      );
      if (summaryRes.ok) {
        const json = (await summaryRes.json()) as {
          type?: string;
          thumbnail?: { source?: string };
        };
        if (json.type !== 'disambiguation' && json.thumbnail?.source) {
          wikiPortraitCache.set(cacheKey, json.thumbnail.source);
          return json.thumbnail.source;
        }
      }

      const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        `${clean} author`
      )}&srlimit=1&format=json&origin=*`;
      const searchRes = await fetch(searchUrl);
      if (searchRes.ok) {
        const searchJson = (await searchRes.json()) as {
          query?: { search?: { title?: string }[] };
        };
        const topTitle = searchJson.query?.search?.[0]?.title;
        if (topTitle) {
          const hitRes = await fetch(
            `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
              topTitle.replace(/\s+/g, '_')
            )}`
          );
          if (hitRes.ok) {
            const hitJson = (await hitRes.json()) as { thumbnail?: { source?: string } };
            if (hitJson.thumbnail?.source) {
              wikiPortraitCache.set(cacheKey, hitJson.thumbnail.source);
              return hitJson.thumbnail.source;
            }
          }
        }
      }
    } catch {
      // Ignore network failure and return null
    } finally {
      inflightRequests.delete(cacheKey);
    }

    wikiPortraitCache.set(cacheKey, null);
    return null;
  })();

  inflightRequests.set(cacheKey, promise);
  return promise;
}
