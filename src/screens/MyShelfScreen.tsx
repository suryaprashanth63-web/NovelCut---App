import React, { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ScalePressable } from '../components/AnimatedFadeSlide';
import { BookRowCard } from '../components/BookRowCard';
import { useLibrary } from '../context/LibraryContext';
import type { RootStackParamList, TabParamList } from '../navigation/types';
import { APP_COLORS } from '../theme/tokens';
import type { Book, ReadingProgress, ShelfStatus } from '../types/book';

type ShelfNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Shelf'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const HIGHLIGHT_ACCENTS = {
  amber: '#C4893B',
  sage: '#4B6455',
  rose: '#C4555C',
};

export function MyShelfScreen() {
  const navigation = useNavigation<ShelfNavProp>();
  const {
    progressMap,
    savedBookIds,
    bookmarks,
    highlights,
    reviews,
    watchlist,
    shelfStatusMap,
    resolveBook,
    toggleSavedBook,
    removeBookmark,
    removeHighlight,
  } = useLibrary();

  const [statusFilter, setStatusFilter] = useState<'all' | ShelfStatus>('all');

  const readingItems = useMemo(() => {
    return Object.values(progressMap)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((progress) => {
        const book = resolveBook(progress.bookId);
        return book ? { book, progress } : null;
      })
      .filter((x): x is { book: Book; progress: ReadingProgress } => x !== null);
  }, [progressMap, resolveBook]);

  const shelvedBooks = useMemo(() => {
    const allIds = new Set<string>([
      ...savedBookIds,
      ...Object.keys(shelfStatusMap),
    ]);
    return Array.from(allIds)
      .filter((id) => statusFilter === 'all' || shelfStatusMap[id] === statusFilter)
      .map((id) => resolveBook(id))
      .filter((b): b is Book => b !== undefined);
  }, [savedBookIds, shelfStatusMap, statusFilter, resolveBook]);

  const isEmpty =
    readingItems.length === 0 &&
    shelvedBooks.length === 0 &&
    bookmarks.length === 0 &&
    highlights.length === 0 &&
    watchlist.length === 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>My Shelf</Text>
        <Text style={styles.subtitle}>
          Reading stats, custom shelves, highlights, notes, and movie watchlist stored offline.
        </Text>

        {/* Reading Stats Banner */}
        <View style={styles.statsCard}>
          <StatItem value={readingItems.length} label="Started" />
          <StatItem value={highlights.length} label="Highlights" />
          <StatItem value={reviews.length} label="Reviews" />
          <StatItem value={watchlist.length} label="Watchlist" />
        </View>

        {isEmpty ? (
          <View style={styles.emptyCard}>
            <Ionicons name="library-outline" size={36} color={APP_COLORS.inkSubtle} />
            <Text style={styles.emptyTitle}>Your shelf is empty</Text>
            <Text style={styles.emptySub}>
              Start reading any book, long-press a paragraph to highlight, or save movies to your watchlist.
            </Text>
            <Pressable
              onPress={() => navigation.navigate('Discover')}
              style={styles.exploreBtn}
            >
              <Text style={styles.exploreBtnText}>Explore Library</Text>
            </Pressable>
          </View>
        ) : null}

        {/* Shelf Filter Pills */}
        {(savedBookIds.length > 0 || Object.keys(shelfStatusMap).length > 0) ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>My Book Shelves</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {[
                { id: 'all' as const, label: 'All Saved' },
                { id: 'want' as const, label: 'Want to Read' },
                { id: 'reading' as const, label: 'Reading' },
                { id: 'finished' as const, label: 'Finished' },
              ].map((pill) => {
                const active = statusFilter === pill.id;
                return (
                  <Pressable
                    key={pill.id}
                    onPress={() => setStatusFilter(pill.id)}
                    style={[styles.filterPill, active && styles.filterPillActive]}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        active && styles.filterTextActive,
                      ]}
                    >
                      {pill.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {shelvedBooks.length > 0 ? (
              <View style={styles.listGap}>
                {shelvedBooks.map((book) => (
                  <BookRowCard
                    key={book.id}
                    book={book}
                    progress={progressMap[book.id]}
                    isSaved={savedBookIds.includes(book.id)}
                    onPress={() =>
                      navigation.navigate('BookDetail', { bookId: book.id })
                    }
                    onToggleSave={() => toggleSavedBook(book.id, book)}
                  />
                ))}
              </View>
            ) : (
              <Text style={styles.noneInFilter}>
                No books marked in this shelf yet.
              </Text>
            )}
          </View>
        ) : null}

        {/* Movies Watchlist */}
        {watchlist.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Movies to Watch ({watchlist.length})
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.watchRow}
            >
              {watchlist.map((movie) => (
                <ScalePressable
                  key={movie.id}
                  onPress={() => navigation.navigate('MovieDetail', { movie })}
                  style={styles.watchCard}
                >
                  <View style={styles.watchPoster}>
                    {movie.posterUrl ? (
                      <Image
                        source={{ uri: movie.posterUrl }}
                        style={styles.watchPosterImg}
                        resizeMode="contain"
                      />
                    ) : (
                      <Ionicons name="film-outline" size={24} color={APP_COLORS.gold} />
                    )}
                  </View>
                  <Text style={styles.watchTitle} numberOfLines={2}>
                    {movie.title}
                  </Text>
                  <Text style={styles.watchYear}>
                    {movie.releaseYear > 0 ? movie.releaseYear : 'Film'}
                  </Text>
                </ScalePressable>
              ))}
            </ScrollView>
          </View>
        ) : null}

        {/* In Progress */}
        {readingItems.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Continue Reading ({readingItems.length})
            </Text>
            <View style={styles.listGap}>
              {readingItems.map(({ book, progress }) => (
                <BookRowCard
                  key={book.id}
                  book={book}
                  progress={progress}
                  isSaved={savedBookIds.includes(book.id)}
                  onPress={() =>
                    navigation.navigate('Reader', {
                      bookId: book.id,
                      chapterIndex: progress.chapterIndex,
                    })
                  }
                  onToggleSave={() => toggleSavedBook(book.id, book)}
                />
              ))}
            </View>
          </View>
        ) : null}

        {/* Highlights & Personal Notes */}
        {highlights.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Highlights & Notes ({highlights.length})
            </Text>
            <View style={styles.listGap}>
              {highlights.map((hl) => (
                <Pressable
                  key={hl.id}
                  onPress={() =>
                    navigation.navigate('Reader', {
                      bookId: hl.bookId,
                      chapterIndex: hl.chapterIndex,
                    })
                  }
                  style={[
                    styles.highlightCard,
                    { borderLeftColor: HIGHLIGHT_ACCENTS[hl.color] },
                  ]}
                >
                  <View style={styles.bookmarkHeader}>
                    <View style={styles.bookmarkTitleWrap}>
                      <Text style={styles.bookmarkBook}>{hl.bookTitle}</Text>
                      <Text style={styles.bookmarkChapter} numberOfLines={1}>
                        {hl.chapterTitle}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => removeHighlight(hl.id)}
                      hitSlop={10}
                      accessibilityLabel="Delete highlight"
                    >
                      <Ionicons
                        name="trash-outline"
                        size={18}
                        color={APP_COLORS.inkSubtle}
                      />
                    </Pressable>
                  </View>
                  <Text style={styles.bookmarkSnippet} numberOfLines={3}>
                    “{hl.text}”
                  </Text>
                  {hl.note ? (
                    <Text style={styles.hlNoteText}>Note: {hl.note}</Text>
                  ) : null}
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        {/* Chapter Bookmarks */}
        {bookmarks.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Chapter Bookmarks ({bookmarks.length})
            </Text>
            <View style={styles.listGap}>
              {bookmarks.map((bm) => {
                const book = resolveBook(bm.bookId);
                if (!book) return null;
                return (
                  <Pressable
                    key={bm.id}
                    onPress={() =>
                      navigation.navigate('Reader', {
                        bookId: bm.bookId,
                        chapterIndex: bm.chapterIndex,
                      })
                    }
                    style={styles.bookmarkCard}
                  >
                    <View style={styles.bookmarkHeader}>
                      <View style={styles.bookmarkTitleWrap}>
                        <Text style={styles.bookmarkBook}>{book.title}</Text>
                        <Text style={styles.bookmarkChapter} numberOfLines={1}>
                          {bm.chapterTitle}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => removeBookmark(bm.id)}
                        hitSlop={10}
                        accessibilityLabel="Delete bookmark"
                      >
                        <Ionicons
                          name="trash-outline"
                          size={18}
                          color={APP_COLORS.inkSubtle}
                        />
                      </Pressable>
                    </View>
                    <Text style={styles.bookmarkSnippet} numberOfLines={2}>
                      “{bm.snippet}”
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatItem({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: APP_COLORS.bg,
  },
  scroll: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 28,
    gap: 18,
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    color: APP_COLORS.ink,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
    color: APP_COLORS.inkMuted,
    marginTop: -12,
    lineHeight: 18,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: APP_COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    paddingVertical: 14,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    fontSize: 19,
    fontWeight: '900',
    color: APP_COLORS.accent,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: APP_COLORS.inkMuted,
  },
  emptyCard: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    padding: 28,
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: APP_COLORS.ink,
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
    color: APP_COLORS.inkMuted,
    lineHeight: 19,
  },
  exploreBtn: {
    marginTop: 6,
    backgroundColor: APP_COLORS.accent,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 22,
  },
  exploreBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: APP_COLORS.ink,
  },
  filterRow: {
    gap: 8,
  },
  filterPill: {
    backgroundColor: APP_COLORS.surface,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 18,
  },
  filterPillActive: {
    backgroundColor: APP_COLORS.sage,
    borderColor: APP_COLORS.sage,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '700',
    color: APP_COLORS.inkMuted,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  noneInFilter: {
    fontSize: 13,
    color: APP_COLORS.inkSubtle,
    fontStyle: 'italic',
  },
  listGap: {
    gap: 10,
  },
  watchRow: {
    gap: 12,
  },
  watchCard: {
    width: 96,
    gap: 5,
  },
  watchPoster: {
    width: 96,
    height: 144,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: APP_COLORS.cinemaDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  watchPosterImg: {
    width: 96,
    height: 144,
  },
  watchTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: APP_COLORS.ink,
  },
  watchYear: {
    fontSize: 11,
    color: APP_COLORS.inkMuted,
  },
  highlightCard: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    borderLeftWidth: 4,
    padding: 13,
    gap: 6,
  },
  hlNoteText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: APP_COLORS.ink,
  },
  bookmarkCard: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    padding: 13,
    gap: 6,
  },
  bookmarkHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  bookmarkTitleWrap: {
    flex: 1,
    gap: 2,
  },
  bookmarkBook: {
    fontSize: 14,
    fontWeight: '700',
    color: APP_COLORS.ink,
  },
  bookmarkChapter: {
    fontSize: 12,
    fontWeight: '600',
    color: APP_COLORS.accent,
  },
  bookmarkSnippet: {
    fontSize: 12,
    lineHeight: 17,
    color: APP_COLORS.inkMuted,
    fontStyle: 'italic',
  },
});
