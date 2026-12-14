export type Genre =
  | 'Thriller'
  | 'Sci-Fi'
  | 'Drama'
  | 'Horror'
  | 'Mystery'
  | 'Adventure'
  | 'Classic'
  | 'Crime'
  | 'True Story';

export type MediaType = 'book' | 'manga';

export type Availability = 'full' | 'preview' | 'external';

export type ReaderTheme = 'light' | 'sepia' | 'dark';

export type ReleaseEra = 'all' | '2010s_plus' | '1990s_2000s' | 'classic';

export type SortOption = 'featured' | 'rating' | 'newest_film' | 'title';

export interface Chapter {
  id: string;
  number: number;
  title: string;
  paragraphs: string[];
}

export interface MovieAdaptation {
  title: string;
  releaseYear: number;
  director: string;
  cast: string[];
  runtimeMinutes: number;
  rating: number;
  genres: Genre[];
  tagline: string;
  adaptationNotes: string;
  spoilerDiff?: string;
  posterUrl?: string;
  imdbId?: string;
}

export interface MovieCatalogItem {
  id: string;
  imdbId?: string;
  title: string;
  releaseYear: number;
  cast: string;
  director?: string;
  posterUrl?: string;
  synopsis?: string;
  rating?: number;
  linkedBookId?: string;
  linkedBookTitle?: string;
  linkedBookAuthor?: string;
}

export interface AnimeAdaptation {
  title: string;
  releaseYear: number;
  studio: string;
  format: string;
  rating: number;
  genres: string[];
  notes: string;
  posterUrl?: string;
}

export interface CoverPalette {
  primary: string;
  secondary: string;
  accent: string;
  badgeText: string;
}

export interface Book {
  id: string;
  mediaType?: MediaType;
  isTrueStory?: boolean;
  source?: 'curated' | 'openlibrary' | 'google' | 'jikan';
  title: string;
  author: string;
  authorKey?: string;
  malAuthorId?: number;
  authorImageUrl?: string;
  authorBio?: string;
  bookYear: number;
  originCountry?: string;
  publisher?: string;
  pageCount?: number;
  volumes?: number;
  chaptersCount?: number;
  isbn?: string;
  language?: string;
  availability: Availability;
  availabilityLabel: string;
  coverUrl?: string;
  openLibraryKey?: string;
  gutenbergId?: number;
  malId?: number;
  infoUrl?: string;
  previewUrl?: string;
  synopsis: string;
  estimatedReadMinutes: number;
  rating?: number;
  genres?: string[];
  coverPalette: CoverPalette;
  movie?: MovieAdaptation;
  movies?: MovieAdaptation[];
  anime?: AnimeAdaptation;
  chapters: Chapter[];
}

export interface AuthorSummary {
  name: string;
  authorKey?: string;
  malAuthorId?: number;
  imageUrl?: string;
  bio?: string;
  origin?: string;
  birthYear?: string;
  topWork?: string;
  workCount?: number;
  books: Book[];
}

export interface ReadingPlatform {
  id: string;
  name: string;
  subtitle: string;
  badge: string;
  icon: string;
  url?: string;
  inApp?: boolean;
}

export interface ReadingProgress {
  bookId: string;
  chapterIndex: number;
  scrollRatio: number;
  percentComplete: number;
  updatedAt: number;
}

export interface Bookmark {
  id: string;
  bookId: string;
  chapterIndex: number;
  chapterTitle: string;
  snippet: string;
  createdAt: number;
}

export type HighlightColor = 'amber' | 'sage' | 'rose';

export interface TextHighlight {
  id: string;
  bookId: string;
  bookTitle: string;
  chapterIndex: number;
  chapterTitle: string;
  paragraphIndex: number;
  text: string;
  note?: string;
  color: HighlightColor;
  createdAt: number;
}

export interface UserReview {
  id: string;
  targetId: string;
  targetType: 'book' | 'movie';
  targetTitle: string;
  rating: number;
  comment: string;
  createdAt: number;
}

export type ShelfStatus = 'want' | 'reading' | 'finished';

export interface ReaderSettings {
  theme: ReaderTheme;
  fontSize: number;
  lineHeightMultiplier: number;
}
