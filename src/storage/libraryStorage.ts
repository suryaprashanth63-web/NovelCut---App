import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_READER_SETTINGS } from '../theme/tokens';
import type {
  Book,
  Bookmark,
  MovieCatalogItem,
  ReaderSettings,
  ReadingProgress,
  ShelfStatus,
  TextHighlight,
  UserReview,
} from '../types/book';

const STORAGE_KEYS = {
  PROGRESS: 'novelcut:progress:v1',
  BOOKMARKS: 'novelcut:bookmarks:v1',
  SAVED_BOOKS: 'novelcut:saved:v1',
  READER_SETTINGS: 'novelcut:reader_settings:v1',
  HAS_SEEN_WELCOME: 'novelcut:welcome_seen:v2',
  RECENT_SEARCHES: 'novelcut:recent_searches:v1',
  CACHED_BOOKS: 'novelcut:cached_books:v1',
  HIGHLIGHTS: 'novelcut:highlights:v1',
  REVIEWS: 'novelcut:reviews:v1',
  WATCHLIST: 'novelcut:watchlist:v1',
  SHELF_STATUS: 'novelcut:shelf_status:v1',
};

export interface PersistedLibraryState {
  progressMap: Record<string, ReadingProgress>;
  bookmarks: Bookmark[];
  savedBookIds: string[];
  readerSettings: ReaderSettings;
  hasSeenWelcome: boolean;
  recentSearches: string[];
  cachedBooks: Record<string, Book>;
  highlights: TextHighlight[];
  reviews: UserReview[];
  watchlist: MovieCatalogItem[];
  shelfStatusMap: Record<string, ShelfStatus>;
}

function safeParseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function loadLibraryState(): Promise<PersistedLibraryState> {
  const [
    progressRaw,
    bookmarksRaw,
    savedRaw,
    settingsRaw,
    welcomeRaw,
    recentRaw,
    cachedRaw,
    highlightsRaw,
    reviewsRaw,
    watchlistRaw,
    shelfStatusRaw,
  ] = await Promise.all([
    AsyncStorage.getItem(STORAGE_KEYS.PROGRESS),
    AsyncStorage.getItem(STORAGE_KEYS.BOOKMARKS),
    AsyncStorage.getItem(STORAGE_KEYS.SAVED_BOOKS),
    AsyncStorage.getItem(STORAGE_KEYS.READER_SETTINGS),
    AsyncStorage.getItem(STORAGE_KEYS.HAS_SEEN_WELCOME),
    AsyncStorage.getItem(STORAGE_KEYS.RECENT_SEARCHES),
    AsyncStorage.getItem(STORAGE_KEYS.CACHED_BOOKS),
    AsyncStorage.getItem(STORAGE_KEYS.HIGHLIGHTS),
    AsyncStorage.getItem(STORAGE_KEYS.REVIEWS),
    AsyncStorage.getItem(STORAGE_KEYS.WATCHLIST),
    AsyncStorage.getItem(STORAGE_KEYS.SHELF_STATUS),
  ]);

  return {
    progressMap: safeParseJson<Record<string, ReadingProgress>>(progressRaw, {}),
    bookmarks: safeParseJson<Bookmark[]>(bookmarksRaw, []),
    savedBookIds: safeParseJson<string[]>(savedRaw, []),
    readerSettings: {
      ...DEFAULT_READER_SETTINGS,
      ...safeParseJson<Partial<ReaderSettings>>(settingsRaw, {}),
    },
    hasSeenWelcome: welcomeRaw === 'true',
    recentSearches: safeParseJson<string[]>(recentRaw, []),
    cachedBooks: safeParseJson<Record<string, Book>>(cachedRaw, {}),
    highlights: safeParseJson<TextHighlight[]>(highlightsRaw, []),
    reviews: safeParseJson<UserReview[]>(reviewsRaw, []),
    watchlist: safeParseJson<MovieCatalogItem[]>(watchlistRaw, []),
    shelfStatusMap: safeParseJson<Record<string, ShelfStatus>>(shelfStatusRaw, {}),
  };
}

export async function persistHasSeenWelcome(seen: boolean): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.HAS_SEEN_WELCOME, seen ? 'true' : 'false');
}

export async function persistProgressMap(
  progressMap: Record<string, ReadingProgress>
): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progressMap));
}

export async function persistBookmarks(bookmarks: Bookmark[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(bookmarks));
}

export async function persistSavedBookIds(savedBookIds: string[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.SAVED_BOOKS, JSON.stringify(savedBookIds));
}

export async function persistReaderSettings(settings: ReaderSettings): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.READER_SETTINGS, JSON.stringify(settings));
}

export async function persistRecentSearches(queries: string[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.RECENT_SEARCHES, JSON.stringify(queries));
}

export async function persistCachedBooks(
  cachedBooks: Record<string, Book>
): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.CACHED_BOOKS, JSON.stringify(cachedBooks));
}

export async function persistHighlights(highlights: TextHighlight[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.HIGHLIGHTS, JSON.stringify(highlights));
}

export async function persistReviews(reviews: UserReview[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews));
}

export async function persistWatchlist(watchlist: MovieCatalogItem[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(watchlist));
}

export async function persistShelfStatusMap(
  shelfStatusMap: Record<string, ShelfStatus>
): Promise<void> {
  await AsyncStorage.setItem(
    STORAGE_KEYS.SHELF_STATUS,
    JSON.stringify(shelfStatusMap)
  );
}
