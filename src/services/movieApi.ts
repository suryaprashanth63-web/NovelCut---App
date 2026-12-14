import { ALL_ITEMS } from '../data/books';
import type { MovieAdaptation, MovieCatalogItem } from '../types/book';

interface ImdbSuggestionItem {
  id: string;
  l?: string;
  q?: string;
  qid?: string;
  y?: number;
  s?: string;
  i?: { imageUrl?: string };
}

function toImdbSlug(query: string): string {
  return query
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

async function fetchWithTimeout(url: string, ms = 7000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export function getCuratedMovieCatalog(): MovieCatalogItem[] {
  const list: MovieCatalogItem[] = [];
  for (const book of ALL_ITEMS) {
    const films = book.movies && book.movies.length > 0
      ? book.movies
      : book.movie
      ? [book.movie]
      : [];
    for (const m of films) {
      list.push({
        id: `curated-movie:${book.id}:${m.releaseYear}:${m.title}`,
        imdbId: m.imdbId,
        title: m.title,
        releaseYear: m.releaseYear,
        cast: m.cast.join(', '),
        director: m.director,
        posterUrl: m.posterUrl,
        synopsis: m.adaptationNotes,
        rating: m.rating,
        linkedBookId: book.id,
        linkedBookTitle: book.title,
        linkedBookAuthor: book.author,
      });
    }
  }
  return list;
}

export async function searchLiveMovies(query: string): Promise<MovieCatalogItem[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const clean = toImdbSlug(trimmed);
  if (!clean) return [];
  const first = clean[0] || 'a';
  const url = `https://v3.sg.media-imdb.com/suggestion/${first}/${encodeURIComponent(
    clean
  )}.json`;

  try {
    const res = await fetchWithTimeout(url, 7000);
    if (!res.ok) return [];
    const json = (await res.json()) as { d?: ImdbSuggestionItem[] };
    const curatedBooksByLowerTitle = new Map(
      ALL_ITEMS.map((b) => [b.title.toLowerCase(), b])
    );

    return (json.d ?? [])
      .filter((x) => (x.qid === 'movie' || x.q === 'feature') && x.l)
      .slice(0, 14)
      .map((x) => {
        const title = x.l ?? 'Untitled Movie';
        const linked = curatedBooksByLowerTitle.get(title.toLowerCase());
        return {
          id: `imdb:${x.id}`,
          imdbId: x.id,
          title,
          releaseYear: x.y ?? 0,
          cast: x.s ?? 'Feature Film',
          posterUrl: x.i?.imageUrl
            ? x.i.imageUrl.replace('._V1_.jpg', '._V1_UX500_.jpg')
            : undefined,
          linkedBookId: linked?.id,
          linkedBookTitle: linked?.title,
          linkedBookAuthor: linked?.author,
        };
      });
  } catch {
    return [];
  }
}

export async function findMovieAdaptationsForBook(
  bookTitle: string
): Promise<MovieAdaptation[]> {
  const movies = await searchLiveMovies(bookTitle);
  const norm = bookTitle.toLowerCase().replace(/[^a-z0-9]/g, '');
  const matching = movies.filter((m) =>
    m.title.toLowerCase().replace(/[^a-z0-9]/g, '').includes(norm.slice(0, 10))
  );
  return matching.slice(0, 3).map((m) => ({
    title: m.title,
    releaseYear: m.releaseYear,
    director: 'Feature Adaptation',
    cast: m.cast ? m.cast.split(',').map((s) => s.trim()) : [],
    runtimeMinutes: 120,
    rating: 4.4,
    genres: ['Drama'],
    tagline: `Screen adaptation (${m.releaseYear || 'Film'})`,
    adaptationNotes: `Film adaptation starring ${m.cast || 'featured cast'}.`,
    posterUrl: m.posterUrl,
    imdbId: m.imdbId,
  }));
}

export async function fetchMovieWikipediaSynopsis(
  movieTitle: string,
  releaseYear?: number
): Promise<string | null> {
  const candidates = [
    releaseYear ? `${movieTitle} (${releaseYear} film)` : '',
    `${movieTitle} (film)`,
    movieTitle,
  ].filter(Boolean);

  for (const page of candidates) {
    try {
      const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
        page.replace(/\s+/g, '_')
      )}`;
      const res = await fetchWithTimeout(url, 5000);
      if (res.ok) {
        const data = (await res.json()) as { extract?: string; type?: string };
        if (data.extract && data.type !== 'disambiguation') {
          return data.extract;
        }
      }
    } catch {
      // Try next candidate
    }
  }
  return null;
}
