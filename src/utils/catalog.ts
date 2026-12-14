import type { Availability, Book, Genre, ReleaseEra, SortOption } from '../types/book';

export interface CatalogFilterOptions {
  query: string;
  genre: 'All' | Genre;
  minRating: 0 | 4.0 | 4.5;
  releaseEra: ReleaseEra;
  availability: 'all' | Availability;
}

export const DEFAULT_FILTER_OPTIONS: CatalogFilterOptions = {
  query: '',
  genre: 'All',
  minRating: 0,
  releaseEra: 'all',
  availability: 'all',
};

function matchesEra(releaseYear: number, era: ReleaseEra): boolean {
  switch (era) {
    case 'all':
      return true;
    case '2010s_plus':
      return releaseYear >= 2010;
    case '1990s_2000s':
      return releaseYear >= 1990 && releaseYear <= 2009;
    case 'classic':
      return releaseYear < 1990;
  }
}

export function filterBooks(books: Book[], options: CatalogFilterOptions): Book[] {
  const q = options.query.trim().toLowerCase();

  return books.filter((book) => {
    const movie = book.movie;
    const rating = movie?.rating ?? book.rating ?? 0;
    const releaseYear = movie?.releaseYear ?? book.bookYear;
    const genres = movie?.genres ?? book.genres ?? [];

    if (options.availability !== 'all' && book.availability !== options.availability) {
      return false;
    }

    if (options.genre !== 'All' && !genres.includes(options.genre)) {
      return false;
    }

    if (options.minRating > 0 && rating < options.minRating) {
      return false;
    }

    if (options.releaseEra !== 'all' && !matchesEra(releaseYear, options.releaseEra)) {
      return false;
    }

    if (q.length > 0) {
      const searchable = [
        book.title,
        book.author,
        movie?.title ?? '',
        movie?.director ?? '',
        ...(movie?.cast ?? []),
        ...genres,
        String(releaseYear),
        String(book.bookYear || ''),
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(q)) {
        return false;
      }
    }

    return true;
  });
}

export function sortBooks(books: Book[], sortBy: SortOption): Book[] {
  const copy = [...books];
  switch (sortBy) {
    case 'featured':
      return copy;
    case 'rating':
      return copy.sort(
        (a, b) => (b.movie?.rating ?? b.rating ?? 0) - (a.movie?.rating ?? a.rating ?? 0)
      );
    case 'newest_film':
      return copy.sort(
        (a, b) =>
          (b.movie?.releaseYear ?? b.bookYear) - (a.movie?.releaseYear ?? a.bookYear)
      );
    case 'title':
      return copy.sort((a, b) => a.title.localeCompare(b.title));
  }
}

export function computeBookProgressPercent(
  chapterIndex: number,
  totalChapters: number,
  chapterScrollRatio = 0
): number {
  if (totalChapters <= 0) return 0;
  const clampedChapter = Math.max(0, Math.min(chapterIndex, totalChapters - 1));
  const clampedScroll = Math.max(0, Math.min(chapterScrollRatio, 1));
  const raw = ((clampedChapter + clampedScroll) / totalChapters) * 100;
  return Math.max(1, Math.min(100, Math.round(raw)));
}
