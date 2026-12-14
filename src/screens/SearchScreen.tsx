import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { FadeSlideIn, ScalePressable } from '../components/AnimatedFadeSlide';
import { AuthorAvatar } from '../components/AuthorAvatar';
import { BookCover } from '../components/BookCover';
import { BookRowCard } from '../components/BookRowCard';
import { useLibrary } from '../context/LibraryContext';
import { ALL_GENRES, ALL_ITEMS } from '../data/books';
import type { RootStackParamList, TabParamList } from '../navigation/types';
import { searchLiveBooks } from '../services/bookSearchApi';
import { searchLiveManga } from '../services/mangaApi';
import {
  getCuratedMovieCatalog,
  searchLiveMovies,
} from '../services/movieApi';
import { APP_COLORS } from '../theme/tokens';
import type {
  Availability,
  Book,
  Genre,
  MovieCatalogItem,
  ReleaseEra,
} from '../types/book';
import { DEFAULT_FILTER_OPTIONS, filterBooks } from '../utils/catalog';

type SearchNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Search'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type SearchTabMode = 'all' | 'books' | 'manga' | 'movies' | 'authors';

const ERA_OPTIONS: { id: ReleaseEra; label: string }[] = [
  { id: 'all', label: 'All Years' },
  { id: '2010s_plus', label: '2010–Now' },
  { id: '1990s_2000s', label: '1990–2009' },
  { id: 'classic', label: 'Pre-1990' },
];

const AVAILABILITY_OPTIONS: { value: 'all' | Availability; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'full', label: 'Free Full Books' },
  { value: 'preview', label: 'Previews' },
];

export function SearchScreen() {
  const navigation = useNavigation<SearchNavProp>();
  const route = useRoute<RouteProp<TabParamList, 'Search'>>();
  const {
    progressMap,
    savedBookIds,
    recentSearches,
    cacheBook,
    addRecentSearch,
    clearRecentSearches,
    toggleSavedBook,
  } = useLibrary();

  const [mode, setMode] = useState<SearchTabMode>(
    () => route.params?.initialTab ?? 'all'
  );
  const [query, setQuery] = useState(() => route.params?.initialQuery ?? '');
  const [genre, setGenre] = useState<'All' | Genre>(
    () => route.params?.initialGenre ?? 'All'
  );
  const [lastSelectionId, setLastSelectionId] = useState<number | undefined>(
    route.params?.selectionId
  );
  const [releaseEra, setReleaseEra] = useState<ReleaseEra>('all');
  const [availability, setAvailability] = useState<'all' | Availability>('all');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [liveResults, setLiveResults] = useState<Book[]>([]);
  const [liveMovies, setLiveMovies] = useState<MovieCatalogItem[]>([]);
  const [isSearchingLive, setIsSearchingLive] = useState(false);

  if (route.params?.selectionId && route.params.selectionId !== lastSelectionId) {
    setLastSelectionId(route.params.selectionId);
    if (route.params.initialGenre) {
      setGenre(route.params.initialGenre);
      setFiltersOpen(true);
    }
    if (route.params.initialTab) {
      setMode(route.params.initialTab);
    }
    if (route.params.initialQuery !== undefined) {
      setQuery(route.params.initialQuery);
    }
  }

  // Live universal search: Books + Manga + Movies
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;

    let cancelled = false;
    const timer = setTimeout(() => {
      setIsSearchingLive(true);
      const bookPromise =
        mode === 'manga' || mode === 'movies'
          ? Promise.resolve<Book[]>([])
          : searchLiveBooks(trimmed);
      const mangaPromise =
        mode === 'books' || mode === 'movies'
          ? Promise.resolve<Book[]>([])
          : searchLiveManga(trimmed);
      const moviePromise =
        mode === 'movies' || mode === 'all'
          ? searchLiveMovies(trimmed)
          : Promise.resolve<MovieCatalogItem[]>([]);

      Promise.all([bookPromise, mangaPromise, moviePromise])
        .then(([bookHits, mangaHits, movieHits]) => {
          if (cancelled) return;
          const merged =
            mode === 'manga'
              ? mangaHits
              : mode === 'books'
              ? bookHits
              : [...bookHits.slice(0, 8), ...mangaHits.slice(0, 6)];
          setLiveResults(merged);
          setLiveMovies(movieHits);
          addRecentSearch(trimmed);
        })
        .catch(() => {
          if (!cancelled) {
            setLiveResults([]);
            setLiveMovies([]);
          }
        })
        .finally(() => {
          if (!cancelled) setIsSearchingLive(false);
        });
    }, 380);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, mode, addRecentSearch]);

  const handleQueryChange = (text: string) => {
    setQuery(text);
    if (text.trim().length < 2) {
      setLiveResults([]);
      setLiveMovies([]);
      setIsSearchingLive(false);
    }
  };

  const curatedResults = useMemo(() => {
    const basePool =
      mode === 'books'
        ? ALL_ITEMS.filter((b) => b.mediaType !== 'manga')
        : mode === 'manga'
        ? ALL_ITEMS.filter((b) => b.mediaType === 'manga')
        : ALL_ITEMS;

    return filterBooks(basePool, {
      ...DEFAULT_FILTER_OPTIONS,
      query,
      genre,
      releaseEra,
      availability,
    });
  }, [mode, query, genre, releaseEra, availability]);

  const combinedResults = useMemo(() => {
    if (query.trim().length < 2) {
      return curatedResults;
    }
    const curatedTitles = new Set(
      curatedResults.map((b) => b.title.toLowerCase())
    );
    const dedupedLive = liveResults.filter(
      (b) => !curatedTitles.has(b.title.toLowerCase())
    );
    return [...curatedResults, ...dedupedLive];
  }, [curatedResults, liveResults, query]);

  const curatedMovies = useMemo(() => getCuratedMovieCatalog(), []);

  const combinedMovies = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filteredCurated = q
      ? curatedMovies.filter(
          (m) =>
            m.title.toLowerCase().includes(q) ||
            m.cast.toLowerCase().includes(q) ||
            (m.director ?? '').toLowerCase().includes(q) ||
            (m.linkedBookTitle ?? '').toLowerCase().includes(q)
        )
      : curatedMovies;
    if (q.length < 2) return filteredCurated;
    const seen = new Set(
      filteredCurated.map((m) => `${m.title.toLowerCase()}::${m.releaseYear}`)
    );
    const extra = liveMovies.filter(
      (m) => !seen.has(`${m.title.toLowerCase()}::${m.releaseYear}`)
    );
    return [...filteredCurated, ...extra];
  }, [curatedMovies, liveMovies, query]);

  const authorDirectory = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        authorKey?: string;
        malAuthorId?: number;
        authorImageUrl?: string;
        sampleBook: Book;
      }
    >();
    const pool = query.trim().length >= 2 ? combinedResults : ALL_ITEMS;
    for (const b of pool) {
      if (!map.has(b.author)) {
        map.set(b.author, {
          name: b.author,
          authorKey: b.authorKey,
          malAuthorId: b.malAuthorId,
          authorImageUrl: b.authorImageUrl,
          sampleBook: b,
        });
      }
    }
    const list = Array.from(map.values());
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.sampleBook.title.toLowerCase().includes(q)
    );
  }, [combinedResults, query]);

  const openBook = (book: Book) => {
    if (book.source && book.source !== 'curated') {
      cacheBook(book);
    }
    navigation.navigate('BookDetail', { bookId: book.id });
  };

  const resetFilters = () => {
    handleQueryChange('');
    setGenre('All');
    setReleaseEra('all');
    setAvailability('all');
  };

  const hasActiveFilters =
    genre !== 'All' || releaseEra !== 'all' || availability !== 'all';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Search & Explore</Text>
        {mode !== 'authors' && mode !== 'movies' ? (
          <Pressable
            onPress={() => setFiltersOpen((v) => !v)}
            style={[
              styles.filterBtn,
              (filtersOpen || hasActiveFilters) && styles.filterBtnActive,
            ]}
          >
            <Ionicons
              name="options-outline"
              size={15}
              color={filtersOpen || hasActiveFilters ? '#FFFFFF' : APP_COLORS.ink}
            />
            <Text
              style={[
                styles.filterBtnText,
                (filtersOpen || hasActiveFilters) && { color: '#FFFFFF' },
              ]}
            >
              Filters
            </Text>
          </Pressable>
        ) : null}
      </View>

      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={APP_COLORS.inkSubtle} />
        <TextInput
          value={query}
          onChangeText={handleQueryChange}
          placeholder={
            mode === 'movies'
              ? 'Type any movie title...'
              : 'Search any book, movie, manga, or author...'
          }
          placeholderTextColor={APP_COLORS.inkSubtle}
          style={styles.searchInput}
          returnKeyType="search"
          autoCorrect={false}
        />
        {isSearchingLive ? (
          <ActivityIndicator size="small" color={APP_COLORS.accent} />
        ) : query.length > 0 ? (
          <Pressable onPress={() => handleQueryChange('')} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={APP_COLORS.inkSubtle} />
          </Pressable>
        ) : null}
      </View>

      {/* Mode Tabs: All | Books | Manga | Movies | Authors */}
      <View style={styles.modeRow}>
        {[
          { id: 'all' as const, label: 'All' },
          { id: 'books' as const, label: 'Books' },
          { id: 'manga' as const, label: 'Manga' },
          { id: 'movies' as const, label: 'Movies' },
          { id: 'authors' as const, label: 'Authors' },
        ].map((tab) => {
          const active = mode === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => setMode(tab.id)}
              style={[styles.modeTab, active && styles.modeTabActive]}
            >
              <Text
                style={[styles.modeText, active && styles.modeTextActive]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Collapsible Filter Chips */}
      {filtersOpen && mode !== 'authors' && mode !== 'movies' ? (
        <View style={styles.filtersWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {(['All', ...ALL_GENRES] as const).map((item) => {
              const active = genre === item;
              return (
                <Pressable
                  key={item}
                  onPress={() => setGenre(item)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {AVAILABILITY_OPTIONS.map((item) => {
              const active = availability === item.value;
              return (
                <Pressable
                  key={item.value}
                  onPress={() => setAvailability(item.value)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
            <View style={styles.chipDivider} />
            {ERA_OPTIONS.map((item) => {
              const active = releaseEra === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setReleaseEra(item.id)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {mode === 'movies' ? (
        <FlatList
          data={combinedMovies}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          ListHeaderComponent={
            <View style={styles.resultsBar}>
              <Text style={styles.resultsCount}>
                {query.trim().length >= 2
                  ? `${combinedMovies.length} movies matching "${query.trim()}"`
                  : `${combinedMovies.length} adapted films`}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <ScalePressable
              onPress={() => navigation.navigate('MovieDetail', { movie: item })}
              style={styles.movieCard}
            >
              <View style={styles.moviePosterBox}>
                {item.posterUrl ? (
                  <Image
                    source={{ uri: item.posterUrl }}
                    style={styles.moviePosterImg}
                    resizeMode="contain"
                  />
                ) : (
                  <Ionicons name="film-outline" size={24} color={APP_COLORS.gold} />
                )}
              </View>
              <View style={styles.movieMeta}>
                <Text style={styles.movieTitle} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.movieSub} numberOfLines={1}>
                  {item.releaseYear > 0 ? `${item.releaseYear} · ` : ''}
                  {item.director ?? item.cast}
                </Text>
                {item.linkedBookTitle ? (
                  <Text style={styles.movieBookTag} numberOfLines={1}>
                    Book: {item.linkedBookTitle}
                  </Text>
                ) : (
                  <Text style={styles.movieCast} numberOfLines={1}>
                    {item.cast}
                  </Text>
                )}
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={APP_COLORS.inkSubtle}
              />
            </ScalePressable>
          )}
        />
      ) : mode !== 'authors' ? (
        <FlatList
          data={combinedResults}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              {query.trim().length === 0 ? (
                <FadeSlideIn delay={20} style={styles.idleSections}>
                  <View style={styles.subSection}>
                    <Text style={styles.subHeading}>Popular Searches</Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.popularRow}
                    >
                      {ALL_ITEMS.filter((_, i) => i % 2 === 0)
                        .slice(0, 6)
                        .map((b) => (
                          <ScalePressable
                            key={b.id}
                            onPress={() => openBook(b)}
                            style={styles.popularItem}
                          >
                            <BookCover book={b} size="sm" />
                            <Text style={styles.popularTitle} numberOfLines={2}>
                              {b.title}
                            </Text>
                          </ScalePressable>
                        ))}
                    </ScrollView>
                  </View>

                  {recentSearches.length > 0 ? (
                    <View style={styles.subSection}>
                      <View style={styles.recentHeader}>
                        <Text style={styles.subHeading}>Recent Searched</Text>
                        <Pressable onPress={clearRecentSearches}>
                          <Text style={styles.clearLink}>Clear</Text>
                        </Pressable>
                      </View>
                      <View style={styles.recentWrap}>
                        {recentSearches.map((term) => (
                          <Pressable
                            key={term}
                            onPress={() => handleQueryChange(term)}
                            style={styles.recentChip}
                          >
                            <Ionicons
                              name="time-outline"
                              size={13}
                              color={APP_COLORS.inkMuted}
                            />
                            <Text style={styles.recentText}>{term}</Text>
                          </Pressable>
                        ))}
                      </View>
                    </View>
                  ) : null}
                </FadeSlideIn>
              ) : null}

              {/* Inline Movie Matches in All Mode */}
              {mode === 'all' &&
              query.trim().length >= 2 &&
              combinedMovies.length > 0 ? (
                <View style={styles.inlineMoviesSection}>
                  <Text style={styles.subHeading}>Matching Movies</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.popularRow}
                  >
                    {combinedMovies.slice(0, 6).map((m) => (
                      <ScalePressable
                        key={m.id}
                        onPress={() =>
                          navigation.navigate('MovieDetail', { movie: m })
                        }
                        style={styles.popularItem}
                      >
                        <View style={styles.inlinePoster}>
                          {m.posterUrl ? (
                            <Image
                              source={{ uri: m.posterUrl }}
                              style={styles.inlinePosterImg}
                              resizeMode="contain"
                            />
                          ) : (
                            <Ionicons
                              name="film-outline"
                              size={24}
                              color={APP_COLORS.gold}
                            />
                          )}
                        </View>
                        <Text style={styles.popularTitle} numberOfLines={2}>
                          {m.title}
                        </Text>
                      </ScalePressable>
                    ))}
                  </ScrollView>
                </View>
              ) : null}

              <View style={styles.resultsBar}>
                <Text style={styles.resultsCount}>
                  {query.trim().length >= 2
                    ? isSearchingLive
                      ? `Searching "${query.trim()}"...`
                      : `${combinedResults.length} books & manga for "${query.trim()}"`
                    : `${combinedResults.length} titles`}
                </Text>
                {hasActiveFilters || query.length > 0 ? (
                  <Pressable onPress={resetFilters}>
                    <Text style={styles.clearLink}>Reset</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          }
          renderItem={({ item }) => (
            <BookRowCard
              book={item}
              progress={progressMap[item.id]}
              isSaved={savedBookIds.includes(item.id)}
              onPress={() => openBook(item)}
              onToggleSave={() => toggleSavedBook(item.id, item)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons
                name="book-outline"
                size={34}
                color={APP_COLORS.inkSubtle}
              />
              <Text style={styles.emptyTitle}>
                {isSearchingLive
                  ? 'Searching global book, manga & movie catalogs...'
                  : 'No matching titles found'}
              </Text>
              <Text style={styles.emptySub}>
                Try another book, movie, or manga title, or reset filters.
              </Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={authorDirectory}
          keyExtractor={(item) => item.name}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          renderItem={({ item }) => (
            <ScalePressable
              onPress={() =>
                navigation.navigate('AuthorDetail', {
                  authorName: item.name,
                  authorKey: item.authorKey,
                  malAuthorId: item.malAuthorId,
                  authorImageUrl: item.authorImageUrl,
                })
              }
              style={styles.authorRow}
            >
              <AuthorAvatar
                name={item.name}
                authorKey={item.authorKey}
                imageUrl={item.authorImageUrl}
                size={48}
              />
              <View style={styles.authorMeta}>
                <Text style={styles.authorName}>{item.name}</Text>
                <Text style={styles.authorSub} numberOfLines={1}>
                  {item.sampleBook.mediaType === 'manga' ? 'Mangaka · ' : 'Author · '}
                  {item.sampleBook.title}
                </Text>
              </View>
              <View style={styles.authorPill}>
                <Text style={styles.authorPillText}>Works ›</Text>
              </View>
            </ScalePressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: APP_COLORS.bg,
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: APP_COLORS.ink,
    letterSpacing: -0.4,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: APP_COLORS.surface,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 16,
  },
  filterBtnActive: {
    backgroundColor: APP_COLORS.accent,
    borderColor: APP_COLORS.accent,
  },
  filterBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: APP_COLORS.ink,
  },
  searchWrap: {
    marginHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: APP_COLORS.surface,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 46,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: APP_COLORS.ink,
  },
  modeRow: {
    marginHorizontal: 18,
    marginTop: 10,
    flexDirection: 'row',
    backgroundColor: APP_COLORS.surfaceMuted,
    borderRadius: 12,
    padding: 4,
    gap: 3,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 9,
    alignItems: 'center',
  },
  modeTabActive: {
    backgroundColor: APP_COLORS.surface,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  modeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: APP_COLORS.inkMuted,
  },
  modeTextActive: {
    color: APP_COLORS.accent,
  },
  filtersWrap: {
    marginTop: 10,
    gap: 8,
  },
  chipRow: {
    paddingHorizontal: 18,
    gap: 7,
    alignItems: 'center',
  },
  chip: {
    backgroundColor: APP_COLORS.surface,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 18,
  },
  chipActive: {
    backgroundColor: APP_COLORS.accent,
    borderColor: APP_COLORS.accent,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: APP_COLORS.inkMuted,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  chipDivider: {
    width: 1,
    height: 18,
    backgroundColor: APP_COLORS.border,
  },
  listContent: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 28,
  },
  listHeader: {
    gap: 12,
    marginBottom: 10,
  },
  idleSections: {
    gap: 14,
  },
  subSection: {
    gap: 9,
  },
  inlineMoviesSection: {
    gap: 9,
  },
  subHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: APP_COLORS.ink,
  },
  popularRow: {
    gap: 12,
  },
  popularItem: {
    width: 78,
    gap: 5,
  },
  popularTitle: {
    fontSize: 11.5,
    fontWeight: '600',
    color: APP_COLORS.ink,
    lineHeight: 15,
  },
  inlinePoster: {
    width: 78,
    height: 122,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: APP_COLORS.cinemaDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlinePosterImg: {
    width: 78,
    height: 122,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  clearLink: {
    fontSize: 12.5,
    fontWeight: '700',
    color: APP_COLORS.accent,
  },
  recentWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  recentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: APP_COLORS.surface,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 16,
  },
  recentText: {
    fontSize: 12.5,
    color: APP_COLORS.ink,
    fontWeight: '600',
  },
  resultsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  resultsCount: {
    fontSize: 12,
    fontWeight: '700',
    color: APP_COLORS.inkMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 42,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: APP_COLORS.ink,
  },
  emptySub: {
    fontSize: 13,
    color: APP_COLORS.inkMuted,
    textAlign: 'center',
  },
  movieCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: APP_COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    padding: 11,
    gap: 12,
  },
  moviePosterBox: {
    width: 64,
    height: 96,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: APP_COLORS.cinemaDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moviePosterImg: {
    width: 64,
    height: 96,
  },
  movieMeta: {
    flex: 1,
    gap: 4,
  },
  movieTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: APP_COLORS.ink,
  },
  movieSub: {
    fontSize: 12.5,
    color: APP_COLORS.inkMuted,
  },
  movieBookTag: {
    fontSize: 12,
    fontWeight: '700',
    color: APP_COLORS.accentDark,
  },
  movieCast: {
    fontSize: 11.5,
    color: APP_COLORS.inkSubtle,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: APP_COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    padding: 12,
    gap: 12,
  },
  authorMeta: {
    flex: 1,
    gap: 2,
  },
  authorName: {
    fontSize: 15,
    fontWeight: '700',
    color: APP_COLORS.ink,
  },
  authorSub: {
    fontSize: 12,
    color: APP_COLORS.inkMuted,
  },
  authorPill: {
    backgroundColor: APP_COLORS.accent,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  authorPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
