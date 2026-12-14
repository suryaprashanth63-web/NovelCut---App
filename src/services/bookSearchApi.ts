import { findMovieAdaptationsForBook } from './movieApi';
import type { AuthorSummary, Book, Chapter } from '../types/book';
import { resolveWikipediaPortrait } from '../utils/authorImages';

const FALLBACK_PALETTE = {
  primary: '#364B3F',
  secondary: '#4B6455',
  accent: '#C4893B',
  badgeText: '#FAF6EE',
};

interface OpenLibraryDoc {
  key?: string;
  title?: string;
  author_name?: string[];
  author_key?: string[];
  first_publish_year?: number;
  cover_i?: number;
  isbn?: string[];
  subject?: string[];
  publisher?: string[];
  number_of_pages_median?: number;
  language?: string[];
}

interface GoogleVolumeItem {
  id: string;
  volumeInfo?: {
    title?: string;
    authors?: string[];
    publishedDate?: string;
    publisher?: string;
    pageCount?: number;
    description?: string;
    categories?: string[];
    language?: string;
    imageLinks?: { thumbnail?: string; smallThumbnail?: string };
    previewLink?: string;
    infoLink?: string;
    industryIdentifiers?: { type: string; identifier: string }[];
  };
}

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

async function fetchWithTimeout(url: string, ms = 8000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function mapLanguageCode(code?: string): string {
  if (!code) return 'English';
  const map: Record<string, string> = {
    eng: 'English',
    en: 'English',
    fre: 'French',
    fr: 'French',
    ger: 'German',
    de: 'German',
    spa: 'Spanish',
    es: 'Spanish',
    rus: 'Russian',
    ru: 'Russian',
  };
  return map[code.toLowerCase()] ?? code.toUpperCase();
}

export async function searchLiveBooks(query: string): Promise<Book[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const olUrl = `https://openlibrary.org/search.json?q=${encodeURIComponent(
    trimmed
  )}&limit=14&fields=key,title,author_name,author_key,first_publish_year,cover_i,isbn,subject,publisher,number_of_pages_median,language`;
  const gbUrl = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(
    trimmed
  )}&maxResults=10`;
  const iaAudioUrl = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(
    `title:(${trimmed}) AND collection:(librivoxaudio)`
  )}&fl[]=identifier,title,creator&rows=4&output=json`;

  const [olRes, gbRes, iaRes] = await Promise.allSettled([
    fetchWithTimeout(olUrl, 8000).then((r) => (r.ok ? r.json() : null)),
    fetchWithTimeout(gbUrl, 8000).then((r) => (r.ok ? r.json() : null)),
    fetchWithTimeout(iaAudioUrl, 6000).then((r) => (r.ok ? r.json() : null)),
  ]);

  const seen = new Set<string>();
  const results: Book[] = [];

  if (olRes.status === 'fulfilled' && olRes.value?.docs) {
    for (const doc of olRes.value.docs as OpenLibraryDoc[]) {
      if (!doc.title) continue;
      const author = doc.author_name?.[0] ?? 'Unknown Author';
      const dedupeKey = `${normalizeText(doc.title)}::${normalizeText(author)}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      const coverUrl = doc.cover_i
        ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`
        : doc.isbn?.[0]
        ? `https://covers.openlibrary.org/b/isbn/${doc.isbn[0]}-L.jpg`
        : undefined;

      const pages = doc.number_of_pages_median ?? 240;
      const genres = (doc.subject ?? []).slice(0, 3);

      results.push({
        id: `ol:${(doc.key ?? doc.title).replace(/\W+/g, '-')}`,
        source: 'openlibrary',
        title: doc.title,
        author,
        authorKey: doc.author_key?.[0],
        bookYear: doc.first_publish_year ?? 0,
        publisher: doc.publisher?.[0] ?? 'Published Edition',
        pageCount: doc.number_of_pages_median,
        isbn: doc.isbn?.[0],
        language: mapLanguageCode(doc.language?.[0]),
        availability: 'external',
        availabilityLabel: 'Live Catalog · Where to Read',
        coverUrl,
        openLibraryKey: doc.key,
        infoUrl: doc.key ? `https://openlibrary.org${doc.key}` : undefined,
        synopsis: `${doc.title} by ${author}${
          doc.first_publish_year ? ` (first published ${doc.first_publish_year})` : ''
        }. Tap About Book or Where to Read to explore full edition details and reading platforms.`,
        estimatedReadMinutes: Math.max(30, Math.round(pages * 1.1)),
        genres: genres.length > 0 ? genres : ['Book'],
        coverPalette: FALLBACK_PALETTE,
        chapters: [],
      });
    }
  }

  if (gbRes.status === 'fulfilled' && gbRes.value?.items) {
    for (const item of gbRes.value.items as GoogleVolumeItem[]) {
      const info = item.volumeInfo;
      if (!info?.title) continue;
      const author = info.authors?.[0] ?? 'Unknown Author';
      const dedupeKey = `${normalizeText(info.title)}::${normalizeText(author)}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      const rawThumb =
        info.imageLinks?.thumbnail ?? info.imageLinks?.smallThumbnail;
      const coverUrl = rawThumb
        ? rawThumb.replace(/^http:\/\//i, 'https://')
        : undefined;
      const yearMatch = info.publishedDate?.match(/\d{4}/);
      const pages = info.pageCount ?? 240;
      const isbn = info.industryIdentifiers?.[0]?.identifier;

      results.push({
        id: `gb:${item.id}`,
        source: 'google',
        title: info.title,
        author,
        bookYear: yearMatch ? Number(yearMatch[0]) : 0,
        publisher: info.publisher ?? 'Published Edition',
        pageCount: info.pageCount,
        isbn,
        language: mapLanguageCode(info.language),
        availability: 'external',
        availabilityLabel: 'Live Catalog · Where to Read',
        coverUrl,
        previewUrl: info.previewLink,
        infoUrl: info.infoLink,
        synopsis:
          info.description ??
          `${info.title} by ${author}. Explore book details and reading platforms below.`,
        estimatedReadMinutes: Math.max(30, Math.round(pages * 1.1)),
        genres: info.categories?.slice(0, 3) ?? ['Book'],
        coverPalette: FALLBACK_PALETTE,
        chapters: [],
      });
    }
  }

  if (iaRes.status === 'fulfilled' && iaRes.value?.response?.docs) {
    for (const doc of iaRes.value.response.docs as {
      identifier?: string;
      title?: string;
      creator?: string;
    }[]) {
      if (!doc.identifier || !doc.title) continue;
      const author = doc.creator ?? 'LibriVox Volunteer';
      const dedupeKey = `audio::${normalizeText(doc.title)}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      results.push({
        id: `librivox:${doc.identifier}`,
        source: 'openlibrary',
        title: `${doc.title} (Free Audiobook)`,
        author,
        bookYear: 0,
        publisher: 'LibriVox · Internet Archive',
        language: 'English Audio',
        availability: 'external',
        availabilityLabel: 'Free Audiobook · No Sign-Up',
        coverUrl: `https://archive.org/services/img/${doc.identifier}`,
        infoUrl: `https://archive.org/details/${doc.identifier}`,
        previewUrl: `https://archive.org/details/${doc.identifier}`,
        synopsis: `Free public-domain LibriVox audiobook of "${doc.title}" hosted on Internet Archive. Tap Where to Read to listen immediately with zero sign-up.`,
        estimatedReadMinutes: 180,
        genres: ['Free Audiobook', 'LibriVox'],
        coverPalette: FALLBACK_PALETTE,
        chapters: [],
      });
    }
  }

  // Sort results with real cover images first
  return results.sort((a, b) => Number(Boolean(b.coverUrl)) - Number(Boolean(a.coverUrl)));
}

export async function fetchBookExtraDetails(book: Book): Promise<Partial<Book>> {
  const updates: Partial<Book> = {};

  const workPromise = book.openLibraryKey
    ? fetchWithTimeout(`https://openlibrary.org${book.openLibraryKey}.json`, 6000)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
    : Promise.resolve(null);

  const gutendexPromise =
    book.availability === 'external'
      ? fetchWithTimeout(
          `https://gutendex.com/books/?search=${encodeURIComponent(
            `${book.title} ${book.author}`
          )}`,
          6000
        )
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null)
      : Promise.resolve(null);

  const [workData, gutData, foundMovies] = await Promise.all([
    workPromise,
    gutendexPromise,
    findMovieAdaptationsForBook(book.title).catch(() => []),
  ]);

  if (foundMovies.length > 0 && !book.movie) {
    updates.movie = foundMovies[0];
    updates.movies = foundMovies;
  }

  if (workData) {
    const desc =
      typeof workData.description === 'string'
        ? workData.description
        : workData.description?.value;
    if (desc && desc.length > 30) {
      updates.synopsis = desc.trim();
    }
    if (Array.isArray(workData.subjects) && workData.subjects.length > 0) {
      updates.genres = workData.subjects.slice(0, 4);
    }
  }

  if (gutData?.results && gutData.results.length > 0) {
    const normalizedTitle = normalizeText(book.title);
    const match = gutData.results.find((g: { title?: string; id?: number }) =>
      g.title && normalizeText(g.title).includes(normalizedTitle.slice(0, 12))
    );
    if (match?.id) {
      updates.gutenbergId = match.id;
      updates.availability = 'full';
      updates.availabilityLabel = 'Free Public Domain · Read In-App';
    }
  }

  return updates;
}

export async function fetchGutendexChapters(
  gutenbergId: number,
  bookId: string
): Promise<Chapter[]> {
  const metaRes = await fetchWithTimeout(
    `https://gutendex.com/books/${gutenbergId}`,
    8000
  );
  if (!metaRes.ok) {
    throw new Error('Could not reach Project Gutenberg catalog');
  }
  const meta = (await metaRes.json()) as { formats?: Record<string, string> };
  const formats = meta.formats ?? {};
  const textUrl =
    formats['text/plain; charset=utf-8'] ??
    formats['text/plain; charset=us-ascii'] ??
    formats['text/plain'];

  if (!textUrl) {
    throw new Error('No plain-text edition available for this title');
  }

  const txtRes = await fetchWithTimeout(textUrl, 12000);
  if (!txtRes.ok) {
    throw new Error('Failed to download public-domain text');
  }

  let raw = await txtRes.text();
  const startMatch = raw.match(
    /\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*\*\*\*/i
  );
  if (startMatch && startMatch.index !== undefined) {
    raw = raw.slice(startMatch.index + startMatch[0].length);
  }
  const endIdx = raw.search(
    /\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*\*\*\*/i
  );
  if (endIdx !== -1) {
    raw = raw.slice(0, endIdx);
  }

  const paragraphs = raw
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n+/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter((p) => p.length > 0);

  // Split cleanly into readable ~35-paragraph sections/chapters
  const chapters: Chapter[] = [];
  const chunkSize = 35;
  for (let i = 0; i < paragraphs.length; i += chunkSize) {
    const slice = paragraphs.slice(i, i + chunkSize);
    const num = chapters.length + 1;
    chapters.push({
      id: `${bookId}-g-${num}`,
      number: num,
      title: `Section ${num}`,
      paragraphs: slice,
    });
    if (chapters.length >= 40) break;
  }

  return chapters;
}

export async function fetchAuthorProfile(
  authorName: string,
  authorKey: string | undefined,
  localBooks: Book[]
): Promise<AuthorSummary> {
  const relatedLocal = localBooks.filter(
    (b) => normalizeText(b.author) === normalizeText(authorName)
  );

  let bio = relatedLocal[0]?.authorBio;
  let birthYear: string | undefined;
  let workCount: number | undefined;
  let remoteBooks: Book[] = [];

  try {
    const authorPromise = authorKey
      ? fetchWithTimeout(`https://openlibrary.org/authors/${authorKey}.json`, 6000)
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null)
      : Promise.resolve(null);

    const worksPromise = fetchWithTimeout(
      `https://openlibrary.org/search.json?author=${encodeURIComponent(
        authorName
      )}&limit=8&fields=key,title,author_name,author_key,first_publish_year,cover_i,isbn,publisher,number_of_pages_median`,
      6000
    )
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);

    const [authorData, worksData] = await Promise.all([authorPromise, worksPromise]);

    if (authorData) {
      const rawBio =
        typeof authorData.bio === 'string'
          ? authorData.bio
          : authorData.bio?.value;
      if (rawBio) bio = rawBio.trim();
      if (authorData.birth_date) {
        birthYear = authorData.death_date
          ? `${authorData.birth_date} – ${authorData.death_date}`
          : `Born ${authorData.birth_date}`;
      }
    }

    if (worksData?.docs) {
      workCount = worksData.numFound;
      const localTitles = new Set(relatedLocal.map((b) => normalizeText(b.title)));
      remoteBooks = (worksData.docs as OpenLibraryDoc[])
        .filter((d) => d.title && !localTitles.has(normalizeText(d.title)))
        .slice(0, 6)
        .map((doc) => ({
          id: `ol:${(doc.key ?? doc.title ?? '').replace(/\W+/g, '-')}`,
          source: 'openlibrary' as const,
          title: doc.title ?? 'Untitled',
          author: doc.author_name?.[0] ?? authorName,
          authorKey: doc.author_key?.[0] ?? authorKey,
          bookYear: doc.first_publish_year ?? 0,
          publisher: doc.publisher?.[0] ?? 'Published Edition',
          pageCount: doc.number_of_pages_median,
          isbn: doc.isbn?.[0],
          availability: 'external' as const,
          availabilityLabel: 'Open Library · Where to Read',
          coverUrl: doc.cover_i
            ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`
            : undefined,
          openLibraryKey: doc.key,
          synopsis: `${doc.title} by ${authorName}.`,
          estimatedReadMinutes: 180,
          genres: ['Book'],
          coverPalette: FALLBACK_PALETTE,
          chapters: [],
        }));
    }
  } catch {
    // Gracefully return local details
  }

  let wikiImage: string | undefined;
  if (!relatedLocal[0]?.authorImageUrl) {
    const olUrl = authorKey
      ? `https://covers.openlibrary.org/a/olid/${authorKey}-M.jpg?default=false`
      : undefined;
    const olOk = olUrl
      ? await fetchWithTimeout(olUrl, 4000)
          .then((r) => r.ok)
          .catch(() => false)
      : false;
    if (!olOk) {
      wikiImage = (await resolveWikipediaPortrait(authorName)) ?? undefined;
    }
  }

  return {
    name: authorName,
    authorKey,
    imageUrl:
      relatedLocal[0]?.authorImageUrl ??
      wikiImage ??
      (authorKey
        ? `https://covers.openlibrary.org/a/olid/${authorKey}-M.jpg?default=false`
        : undefined),
    bio:
      bio ??
      `${authorName} is an acclaimed author whose storytelling has captivated readers worldwide.`,
    birthYear,
    workCount,
    books: [...relatedLocal, ...remoteBooks],
  };
}
