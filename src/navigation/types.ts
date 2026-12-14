import type { Genre, MovieCatalogItem } from '../types/book';

export type TabParamList = {
  Discover: undefined;
  Search:
    | {
        initialGenre?: Genre;
        initialTab?: 'all' | 'books' | 'manga' | 'movies' | 'authors';
        initialQuery?: string;
        selectionId?: number;
      }
    | undefined;
  Shelf: undefined;
};

export type RootStackParamList = {
  Welcome: undefined;
  MainTabs: undefined;
  BookDetail: { bookId: string };
  MovieDetail: { movie: MovieCatalogItem };
  AuthorDetail: {
    authorName: string;
    authorKey?: string;
    malAuthorId?: number;
    authorImageUrl?: string;
  };
  Reader: { bookId: string; chapterIndex?: number };
};
