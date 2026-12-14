import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getBookById } from '../data/books';
import {
  loadLibraryState,
  persistBookmarks,
  persistCachedBooks,
  persistHasSeenWelcome,
  persistHighlights,
  persistProgressMap,
  persistReaderSettings,
  persistRecentSearches,
  persistReviews,
  persistSavedBookIds,
  persistShelfStatusMap,
  persistWatchlist,
} from '../storage/libraryStorage';
import { DEFAULT_READER_SETTINGS } from '../theme/tokens';
import type {
  Book,
  Bookmark,
  HighlightColor,
  MovieCatalogItem,
  ReaderSettings,
  ReadingProgress,
  ShelfStatus,
  TextHighlight,
  UserReview,
} from '../types/book';

interface LibraryContextValue {
  isHydrated: boolean;
  hasSeenWelcome: boolean;
  progressMap: Record<string, ReadingProgress>;
  bookmarks: Bookmark[];
  savedBookIds: string[];
  recentSearches: string[];
  cachedBooks: Record<string, Book>;
  highlights: TextHighlight[];
  reviews: UserReview[];
  watchlist: MovieCatalogItem[];
  shelfStatusMap: Record<string, ShelfStatus>;
  readerSettings: ReaderSettings;
  markWelcomeSeen: () => void;
  resolveBook: (bookId: string) => Book | undefined;
  cacheBook: (book: Book) => void;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  updateProgress: (progress: ReadingProgress) => void;
  toggleSavedBook: (bookId: string, bookSnapshot?: Book) => void;
  setShelfStatus: (bookId: string, status: ShelfStatus | null, bookSnapshot?: Book) => void;
  toggleChapterBookmark: (input: {
    bookId: string;
    chapterIndex: number;
    chapterTitle: string;
    snippet: string;
  }) => boolean;
  removeBookmark: (bookmarkId: string) => void;
  saveHighlight: (input: {
    bookId: string;
    bookTitle: string;
    chapterIndex: number;
    chapterTitle: string;
    paragraphIndex: number;
    text: string;
    note?: string;
    color: HighlightColor;
  }) => void;
  removeHighlight: (highlightId: string) => void;
  addReview: (input: {
    targetId: string;
    targetType: 'book' | 'movie';
    targetTitle: string;
    rating: number;
    comment: string;
  }) => void;
  removeReview: (reviewId: string) => void;
  toggleWatchlist: (movie: MovieCatalogItem) => void;
  updateReaderSettings: (partial: Partial<ReaderSettings>) => void;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [hasSeenWelcome, setHasSeenWelcome] = useState(false);
  const [progressMap, setProgressMap] = useState<Record<string, ReadingProgress>>({});
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [savedBookIds, setSavedBookIds] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [cachedBooks, setCachedBooks] = useState<Record<string, Book>>({});
  const [highlights, setHighlights] = useState<TextHighlight[]>([]);
  const [reviews, setReviews] = useState<UserReview[]>([]);
  const [watchlist, setWatchlist] = useState<MovieCatalogItem[]>([]);
  const [shelfStatusMap, setShelfStatusMap] = useState<Record<string, ShelfStatus>>({});
  const [readerSettings, setReaderSettings] = useState<ReaderSettings>(
    DEFAULT_READER_SETTINGS
  );

  useEffect(() => {
    let active = true;
    loadLibraryState()
      .then((state) => {
        if (!active) return;
        setHasSeenWelcome(state.hasSeenWelcome);
        setProgressMap(state.progressMap);
        setBookmarks(state.bookmarks);
        setSavedBookIds(state.savedBookIds);
        setRecentSearches(state.recentSearches);
        setCachedBooks(state.cachedBooks);
        setHighlights(state.highlights);
        setReviews(state.reviews);
        setWatchlist(state.watchlist);
        setShelfStatusMap(state.shelfStatusMap);
        setReaderSettings(state.readerSettings);
      })
      .finally(() => {
        if (active) setIsHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const markWelcomeSeen = useCallback(() => {
    setHasSeenWelcome(true);
    void persistHasSeenWelcome(true);
  }, []);

  const cacheBook = useCallback((book: Book) => {
    setCachedBooks((prev) => {
      const next = { ...prev, [book.id]: book };
      const keys = Object.keys(next);
      if (keys.length > 35) {
        delete next[keys[0]];
      }
      void persistCachedBooks(next);
      return next;
    });
  }, []);

  const resolveBook = useCallback(
    (bookId: string): Book | undefined => {
      return cachedBooks[bookId] ?? getBookById(bookId);
    },
    [cachedBooks]
  );

  const addRecentSearch = useCallback((query: string) => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    setRecentSearches((prev) => {
      const next = [
        trimmed,
        ...prev.filter((q) => q.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, 8);
      void persistRecentSearches(next);
      return next;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    void persistRecentSearches([]);
  }, []);

  const updateProgress = useCallback((progress: ReadingProgress) => {
    setProgressMap((prev) => {
      const next = { ...prev, [progress.bookId]: progress };
      void persistProgressMap(next);
      return next;
    });
  }, []);

  const toggleSavedBook = useCallback(
    (bookId: string, bookSnapshot?: Book) => {
      if (bookSnapshot) {
        cacheBook(bookSnapshot);
      }
      setSavedBookIds((prev) => {
        const exists = prev.includes(bookId);
        const next = exists ? prev.filter((id) => id !== bookId) : [bookId, ...prev];
        void persistSavedBookIds(next);
        return next;
      });
    },
    [cacheBook]
  );

  const setShelfStatus = useCallback(
    (bookId: string, status: ShelfStatus | null, bookSnapshot?: Book) => {
      if (bookSnapshot) {
        cacheBook(bookSnapshot);
      }
      setShelfStatusMap((prev) => {
        const next = { ...prev };
        if (status === null) {
          delete next[bookId];
        } else {
          next[bookId] = status;
        }
        void persistShelfStatusMap(next);
        return next;
      });
    },
    [cacheBook]
  );

  const toggleChapterBookmark = useCallback(
    (input: {
      bookId: string;
      chapterIndex: number;
      chapterTitle: string;
      snippet: string;
    }): boolean => {
      let added = false;
      setBookmarks((prev) => {
        const existingIndex = prev.findIndex(
          (b) => b.bookId === input.bookId && b.chapterIndex === input.chapterIndex
        );
        let next: Bookmark[];
        if (existingIndex >= 0) {
          next = prev.filter((_, idx) => idx !== existingIndex);
          added = false;
        } else {
          const item: Bookmark = {
            id: `${input.bookId}-${input.chapterIndex}-${Date.now()}`,
            bookId: input.bookId,
            chapterIndex: input.chapterIndex,
            chapterTitle: input.chapterTitle,
            snippet: input.snippet,
            createdAt: Date.now(),
          };
          next = [item, ...prev];
          added = true;
        }
        void persistBookmarks(next);
        return next;
      });
      return added;
    },
    []
  );

  const removeBookmark = useCallback((bookmarkId: string) => {
    setBookmarks((prev) => {
      const next = prev.filter((b) => b.id !== bookmarkId);
      void persistBookmarks(next);
      return next;
    });
  }, []);

  const saveHighlight = useCallback(
    (input: {
      bookId: string;
      bookTitle: string;
      chapterIndex: number;
      chapterTitle: string;
      paragraphIndex: number;
      text: string;
      note?: string;
      color: HighlightColor;
    }) => {
      setHighlights((prev) => {
        const filtered = prev.filter(
          (h) =>
            !(
              h.bookId === input.bookId &&
              h.chapterIndex === input.chapterIndex &&
              h.paragraphIndex === input.paragraphIndex
            )
        );
        const entry: TextHighlight = {
          id: `hl-${input.bookId}-${input.chapterIndex}-${input.paragraphIndex}-${Date.now()}`,
          ...input,
          createdAt: Date.now(),
        };
        const next = [entry, ...filtered];
        void persistHighlights(next);
        return next;
      });
    },
    []
  );

  const removeHighlight = useCallback((highlightId: string) => {
    setHighlights((prev) => {
      const next = prev.filter((h) => h.id !== highlightId);
      void persistHighlights(next);
      return next;
    });
  }, []);

  const addReview = useCallback(
    (input: {
      targetId: string;
      targetType: 'book' | 'movie';
      targetTitle: string;
      rating: number;
      comment: string;
    }) => {
      setReviews((prev) => {
        const entry: UserReview = {
          id: `rev-${input.targetId}-${Date.now()}`,
          ...input,
          createdAt: Date.now(),
        };
        const next = [entry, ...prev];
        void persistReviews(next);
        return next;
      });
    },
    []
  );

  const removeReview = useCallback((reviewId: string) => {
    setReviews((prev) => {
      const next = prev.filter((r) => r.id !== reviewId);
      void persistReviews(next);
      return next;
    });
  }, []);

  const toggleWatchlist = useCallback((movie: MovieCatalogItem) => {
    setWatchlist((prev) => {
      const exists = prev.some((m) => m.id === movie.id);
      const next = exists
        ? prev.filter((m) => m.id !== movie.id)
        : [movie, ...prev];
      void persistWatchlist(next);
      return next;
    });
  }, []);

  const updateReaderSettings = useCallback((partial: Partial<ReaderSettings>) => {
    setReaderSettings((prev) => {
      const next = { ...prev, ...partial };
      void persistReaderSettings(next);
      return next;
    });
  }, []);

  return (
    <LibraryContext.Provider
      value={{
        isHydrated,
        hasSeenWelcome,
        progressMap,
        bookmarks,
        savedBookIds,
        recentSearches,
        cachedBooks,
        highlights,
        reviews,
        watchlist,
        shelfStatusMap,
        readerSettings,
        markWelcomeSeen,
        resolveBook,
        cacheBook,
        addRecentSearch,
        clearRecentSearches,
        updateProgress,
        toggleSavedBook,
        setShelfStatus,
        toggleChapterBookmark,
        removeBookmark,
        saveHighlight,
        removeHighlight,
        addReview,
        removeReview,
        toggleWatchlist,
        updateReaderSettings,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary(): LibraryContextValue {
  const ctx = useContext(LibraryContext);
  if (!ctx) {
    throw new Error('useLibrary must be used inside LibraryProvider');
  }
  return ctx;
}
