import React, { useMemo, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { FadeSlideIn, ScalePressable } from '../components/AnimatedFadeSlide';
import { AuthorAvatar } from '../components/AuthorAvatar';
import { BookCover } from '../components/BookCover';
import { NovelCutLogo } from '../components/NovelCutLogo';
import { useLibrary } from '../context/LibraryContext';
import {
  ALL_GENRES,
  ALL_ITEMS,
  BOOKS,
  CURATED_MANGA,
  TRUE_STORY_BOOKS,
} from '../data/books';
import type { RootStackParamList, TabParamList } from '../navigation/types';
import { APP_COLORS } from '../theme/tokens';
import type { Book } from '../types/book';

type DiscoverNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Discover'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type MoodId = 'thriller' | 'true_events' | 'epic' | 'anime' | 'free';

const MOODS: { id: MoodId; label: string; icon: string }[] = [
  { id: 'thriller', label: 'Mind-Bending', icon: 'flash-outline' },
  { id: 'true_events', label: 'True Story', icon: 'ribbon-outline' },
  { id: 'epic', label: 'Epic Worlds', icon: 'planet-outline' },
  { id: 'anime', label: 'Anime Source', icon: 'tv-outline' },
  { id: 'free', label: 'Free Full Reads', icon: 'book-outline' },
];

const SPOTLIGHT_CARD_WIDTH = 276;
const SPOTLIGHT_GAP = 14;
const SNAP_STEP = SPOTLIGHT_CARD_WIDTH + SPOTLIGHT_GAP;

export function DiscoverScreen() {
  const navigation = useNavigation<DiscoverNavProp>();
  const { progressMap, resolveBook } = useLibrary();

  const [feedMode, setFeedMode] = useState<'all' | 'books' | 'true_story' | 'manga'>(
    'all'
  );
  const [selectedMood, setSelectedMood] = useState<MoodId>('thriller');
  const [carouselX] = useState(() => new Animated.Value(0));

  const spotlightItems = useMemo(() => {
    if (feedMode === 'books') {
      return BOOKS.filter((b) => !b.isTrueStory).slice(0, 5);
    }
    if (feedMode === 'true_story') {
      return TRUE_STORY_BOOKS;
    }
    if (feedMode === 'manga') {
      return CURATED_MANGA;
    }
    return [
      BOOKS[0],
      TRUE_STORY_BOOKS[0],
      CURATED_MANGA[0],
      TRUE_STORY_BOOKS[1],
      BOOKS[2],
      CURATED_MANGA[1],
    ];
  }, [feedMode]);

  const moodBooks = useMemo(() => {
    switch (selectedMood) {
      case 'thriller':
        return ALL_ITEMS.filter((b) =>
          (b.genres ?? []).some((g) => g === 'Thriller' || g === 'Mystery')
        );
      case 'true_events':
        return TRUE_STORY_BOOKS;
      case 'epic':
        return ALL_ITEMS.filter((b) =>
          (b.genres ?? []).some((g) => g === 'Sci-Fi' || g === 'Adventure')
        );
      case 'anime':
        return CURATED_MANGA;
      case 'free':
        return BOOKS.filter((b) => b.availability === 'full');
    }
  }, [selectedMood]);

  const fullBooks = useMemo(
    () => BOOKS.filter((b) => b.availability === 'full'),
    []
  );
  const modernBooks = useMemo(
    () => BOOKS.filter((b) => !b.isTrueStory && b.availability === 'preview'),
    []
  );

  const continueReading = useMemo(() => {
    return Object.values(progressMap)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((progress) => {
        const book = resolveBook(progress.bookId);
        return book ? { book, progress } : null;
      })
      .filter(
        (
          item
        ): item is {
          book: Book;
          progress: NonNullable<(typeof progressMap)[string]>;
        } => item !== null
      );
  }, [progressMap, resolveBook]);

  const featuredCreators = useMemo(() => {
    const pool =
      feedMode === 'books'
        ? BOOKS.filter((b) => !b.isTrueStory)
        : feedMode === 'true_story'
        ? TRUE_STORY_BOOKS
        : feedMode === 'manga'
        ? CURATED_MANGA
        : [
            BOOKS[0],
            TRUE_STORY_BOOKS[0],
            CURATED_MANGA[0],
            TRUE_STORY_BOOKS[1],
            BOOKS[2],
            TRUE_STORY_BOOKS[2],
            CURATED_MANGA[1],
            TRUE_STORY_BOOKS[3],
            BOOKS[4],
            TRUE_STORY_BOOKS[4],
          ];
    const seen = new Set<string>();
    return pool.filter((b) => {
      if (seen.has(b.author)) return false;
      seen.add(b.author);
      return true;
    });
  }, [feedMode]);

  const openBook = (bookId: string) => {
    navigation.navigate('BookDetail', { bookId });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Masthead */}
        <FadeSlideIn delay={0}>
          <View style={styles.masthead}>
            <NovelCutLogo size={36} showWordmark />
            <Pressable
              onPress={() => navigation.navigate('Welcome')}
              style={styles.iconCircle}
              accessibilityLabel="View welcome guide"
            >
              <Ionicons
                name="information-outline"
                size={20}
                color={APP_COLORS.ink}
              />
            </Pressable>
          </View>
        </FadeSlideIn>

        {/* Interactive Search Bar Trigger */}
        <FadeSlideIn delay={40}>
          <ScalePressable
            onPress={() => navigation.navigate('Search')}
            style={styles.searchPill}
          >
            <Ionicons name="search" size={18} color={APP_COLORS.inkSubtle} />
            <Text style={styles.searchPlaceholder}>
              Search any book, movie, manga, or author...
            </Text>
          </ScalePressable>
        </FadeSlideIn>

        {/* All | Novels | True Story | Manga Switcher */}
        <FadeSlideIn delay={60}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.feedSwitchRow}
          >
            {[
              { id: 'all' as const, label: 'All Books' },
              { id: 'books' as const, label: 'Novels → Film' },
              { id: 'true_story' as const, label: 'True Story' },
              { id: 'manga' as const, label: 'Manga → Anime' },
            ].map((tab) => {
              const active = feedMode === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => setFeedMode(tab.id)}
                  style={[styles.feedPill, active && styles.feedPillActive]}
                >
                  <Text
                    style={[
                      styles.feedTabText,
                      active && styles.feedTabTextActive,
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </FadeSlideIn>

        {/* Interactive Mood Picker + Live Picks */}
        <FadeSlideIn delay={80} style={styles.moodBox}>
          <Text style={styles.moodHeading}>What mood are you in?</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.moodPillsRow}
          >
            {MOODS.map((m) => {
              const active = selectedMood === m.id;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => setSelectedMood(m.id)}
                  style={[styles.moodChip, active && styles.moodChipActive]}
                >
                  <Ionicons
                    name={m.icon as React.ComponentProps<typeof Ionicons>['name']}
                    size={14}
                    color={active ? '#FFFFFF' : APP_COLORS.ink}
                  />
                  <Text
                    style={[
                      styles.moodChipText,
                      active && styles.moodChipTextActive,
                    ]}
                  >
                    {m.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          >
            {moodBooks.map((book) => (
              <CleanBookCard
                key={`mood-${selectedMood}-${book.id}`}
                book={book}
                onPress={() => openBook(book.id)}
              />
            ))}
          </ScrollView>
        </FadeSlideIn>

        {/* Animated Scaling Spotlight Carousel */}
        <FadeSlideIn delay={100} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Page-to-Screen</Text>
            <Text style={styles.swipeHint}>Swipe ›</Text>
          </View>
          <Animated.ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={SNAP_STEP}
            decelerationRate="fast"
            contentContainerStyle={styles.carouselList}
            scrollEventThrottle={16}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { x: carouselX } } }],
              { useNativeDriver: true }
            )}
          >
            {spotlightItems.map((item, idx) => {
              const inputRange = [
                (idx - 1) * SNAP_STEP,
                idx * SNAP_STEP,
                (idx + 1) * SNAP_STEP,
              ];
              const scale = carouselX.interpolate({
                inputRange,
                outputRange: [0.94, 1, 0.94],
                extrapolate: 'clamp',
              });
              const opacity = carouselX.interpolate({
                inputRange,
                outputRange: [0.82, 1, 0.82],
                extrapolate: 'clamp',
              });
              const screenLabel = item.movie
                ? `${item.movie.title} (${item.movie.releaseYear})`
                : item.anime
                ? `${item.anime.title} · ${item.anime.studio}`
                : item.availabilityLabel;

              return (
                <Animated.View
                  key={item.id}
                  style={{ transform: [{ scale }], opacity }}
                >
                  <ScalePressable
                    onPress={() => openBook(item.id)}
                    style={styles.spotlightCard}
                  >
                    <BookCover book={item} size="sm" />
                    <View style={styles.spotlightMeta}>
                      <View style={styles.spotlightTag}>
                        <Ionicons
                          name={
                            item.mediaType === 'manga'
                              ? 'tv-outline'
                              : item.isTrueStory
                              ? 'ribbon-outline'
                              : 'film-outline'
                          }
                          size={11}
                          color={APP_COLORS.accent}
                        />
                        <Text style={styles.spotlightTagText}>
                          {item.mediaType === 'manga'
                            ? 'MANGA → ANIME'
                            : item.isTrueStory
                            ? 'TRUE STORY → FILM'
                            : 'NOVEL → FILM'}
                        </Text>
                      </View>
                      <Text style={styles.spotlightTitle} numberOfLines={2}>
                        {item.title}
                      </Text>
                      <Text style={styles.spotlightAuthor} numberOfLines={1}>
                        {item.author}
                      </Text>
                      <Text style={styles.spotlightScreen} numberOfLines={1}>
                        {screenLabel}
                      </Text>
                    </View>
                  </ScalePressable>
                </Animated.View>
              );
            })}
          </Animated.ScrollView>
        </FadeSlideIn>

        {/* Continue Reading */}
        {continueReading.length > 0 ? (
          <FadeSlideIn delay={120} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Continue Reading</Text>
              <Pressable onPress={() => navigation.navigate('Shelf')}>
                <Text style={styles.sectionAction}>Shelf ›</Text>
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            >
              {continueReading.map(({ book, progress }) => (
                <ScalePressable
                  key={book.id}
                  onPress={() =>
                    navigation.navigate('Reader', {
                      bookId: book.id,
                      chapterIndex: progress.chapterIndex,
                    })
                  }
                  style={styles.continueCard}
                >
                  <BookCover book={book} size="xs" />
                  <View style={styles.continueMeta}>
                    <Text style={styles.continueTitle} numberOfLines={1}>
                      {book.title}
                    </Text>
                    <Text style={styles.continueChapter} numberOfLines={1}>
                      {book.author}
                    </Text>
                    <View style={styles.progressTrack}>
                      <View
                        style={[
                          styles.progressFill,
                          { width: `${progress.percentComplete}%` },
                        ]}
                      />
                    </View>
                    <View style={styles.resumeRow}>
                      <Text style={styles.resumePct}>
                        {progress.percentComplete}%
                      </Text>
                      <Text style={styles.resumeCta}>Resume ›</Text>
                    </View>
                  </View>
                </ScalePressable>
              ))}
            </ScrollView>
          </FadeSlideIn>
        ) : null}

        {/* Shelf: Based on True Stories & True Events */}
        {feedMode === 'all' || feedMode === 'true_story' ? (
          <FadeSlideIn delay={135} style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Based on True Stories & Events</Text>
                <Text style={styles.sectionSub}>
                  Real-life books & memoirs adapted into major movies
                </Text>
              </View>
              <Pressable
                onPress={() =>
                  navigation.navigate('Search', {
                    initialGenre: 'True Story',
                    selectionId: Date.now(),
                  })
                }
              >
                <Text style={styles.sectionAction}>More ›</Text>
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            >
              {TRUE_STORY_BOOKS.map((book) => (
                <CleanBookCard
                  key={book.id}
                  book={book}
                  onPress={() => openBook(book.id)}
                />
              ))}
            </ScrollView>
          </FadeSlideIn>
        ) : null}

        {/* Shelf: Fiction Novels Adapted to Film */}
        {feedMode === 'all' || feedMode === 'books' ? (
          <>
            <FadeSlideIn delay={150} style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Popular Novels Adapted to Film</Text>
                <Pressable
                  onPress={() =>
                    navigation.navigate('Search', {
                      initialTab: 'books',
                      selectionId: Date.now(),
                    })
                  }
                >
                  <Text style={styles.sectionAction}>More ›</Text>
                </Pressable>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalList}
              >
                {modernBooks.map((book) => (
                  <CleanBookCard
                    key={book.id}
                    book={book}
                    onPress={() => openBook(book.id)}
                  />
                ))}
              </ScrollView>
            </FadeSlideIn>

            <FadeSlideIn delay={180} style={styles.section}>
              <View style={styles.sectionHeader}>
                <View>
                  <Text style={styles.sectionTitle}>Free Full Classics</Text>
                  <Text style={styles.sectionSub}>
                    Complete public-domain novels readable offline
                  </Text>
                </View>
                <Pressable
                  onPress={() =>
                    navigation.navigate('Search', {
                      initialTab: 'books',
                      selectionId: Date.now(),
                    })
                  }
                >
                  <Text style={styles.sectionAction}>More ›</Text>
                </Pressable>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalList}
              >
                {fullBooks.map((book) => (
                  <CleanBookCard
                    key={book.id}
                    book={book}
                    onPress={() => openBook(book.id)}
                  />
                ))}
              </ScrollView>
            </FadeSlideIn>
          </>
        ) : null}

        {/* Shelf: Manga & Anime */}
        {feedMode === 'all' || feedMode === 'manga' ? (
          <FadeSlideIn delay={200} style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Manga Behind Hit Anime</Text>
                <Text style={styles.sectionSub}>
                  Original manga series with creator profiles & official platforms
                </Text>
              </View>
              <Pressable
                onPress={() =>
                  navigation.navigate('Search', {
                    initialTab: 'manga',
                    selectionId: Date.now(),
                  })
                }
              >
                <Text style={styles.sectionAction}>More ›</Text>
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            >
              {CURATED_MANGA.map((manga) => (
                <CleanBookCard
                  key={manga.id}
                  book={manga}
                  onPress={() => openBook(manga.id)}
                />
              ))}
            </ScrollView>
          </FadeSlideIn>
        ) : null}

        {/* Category Pills */}
        <FadeSlideIn delay={220} style={styles.section}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.genreRow}
          >
            {ALL_GENRES.map((genre) => (
              <ScalePressable
                key={genre}
                onPress={() =>
                  navigation.navigate('Search', {
                    initialGenre: genre,
                    selectionId: Date.now(),
                  })
                }
                style={styles.genrePill}
              >
                <Text style={styles.genrePillText}>{genre}</Text>
              </ScalePressable>
            ))}
          </ScrollView>
        </FadeSlideIn>

        {/* Featured Authors & Mangaka */}
        <FadeSlideIn delay={250} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Authors & Mangaka</Text>
            <Pressable
              onPress={() =>
                navigation.navigate('Search', {
                  initialTab: 'authors',
                  selectionId: Date.now(),
                })
              }
            >
              <Text style={styles.sectionAction}>All ({ALL_ITEMS.length}) ›</Text>
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          >
            {featuredCreators.map((item) => (
              <ScalePressable
                key={item.author}
                onPress={() =>
                  navigation.navigate('AuthorDetail', {
                    authorName: item.author,
                    authorKey: item.authorKey,
                    malAuthorId: item.malAuthorId,
                    authorImageUrl: item.authorImageUrl,
                  })
                }
                style={styles.authorChipCard}
              >
                <AuthorAvatar
                  name={item.author}
                  authorKey={item.authorKey}
                  imageUrl={item.authorImageUrl}
                  size={52}
                />
                <Text style={styles.authorChipName} numberOfLines={1}>
                  {item.author}
                </Text>
                <Text style={styles.authorChipBook} numberOfLines={1}>
                  {item.title}
                </Text>
              </ScalePressable>
            ))}
          </ScrollView>
        </FadeSlideIn>
      </ScrollView>
    </SafeAreaView>
  );
}

function CleanBookCard({ book, onPress }: { book: Book; onPress: () => void }) {
  return (
    <ScalePressable onPress={onPress} style={styles.bookCard}>
      <BookCover book={book} size="md" />
      <Text style={styles.bookTitle} numberOfLines={2}>
        {book.title}
      </Text>
      <Text style={styles.bookAuthor} numberOfLines={1}>
        {book.author}
      </Text>
    </ScalePressable>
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
    paddingBottom: 28,
    gap: 18,
  },
  masthead: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: APP_COLORS.surface,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: APP_COLORS.surface,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
  },
  searchPlaceholder: {
    fontSize: 13.5,
    color: APP_COLORS.inkSubtle,
  },
  feedSwitchRow: {
    gap: 8,
  },
  feedPill: {
    backgroundColor: APP_COLORS.surfaceMuted,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  feedPillActive: {
    backgroundColor: APP_COLORS.accent,
  },
  feedTabText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: APP_COLORS.inkMuted,
  },
  feedTabTextActive: {
    color: '#FFFFFF',
  },
  moodBox: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    paddingVertical: 14,
    paddingLeft: 14,
    gap: 12,
  },
  moodHeading: {
    fontSize: 15.5,
    fontWeight: '800',
    color: APP_COLORS.ink,
  },
  moodPillsRow: {
    gap: 8,
    paddingRight: 14,
  },
  moodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: APP_COLORS.bg,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
  },
  moodChipActive: {
    backgroundColor: APP_COLORS.sage,
    borderColor: APP_COLORS.sage,
  },
  moodChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: APP_COLORS.ink,
  },
  moodChipTextActive: {
    color: '#FFFFFF',
  },
  section: {
    gap: 11,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: APP_COLORS.ink,
    letterSpacing: -0.3,
  },
  sectionSub: {
    fontSize: 12,
    color: APP_COLORS.inkMuted,
    marginTop: 1,
  },
  sectionAction: {
    fontSize: 13,
    fontWeight: '700',
    color: APP_COLORS.accent,
  },
  swipeHint: {
    fontSize: 12,
    fontWeight: '600',
    color: APP_COLORS.inkSubtle,
  },
  carouselList: {
    gap: SPOTLIGHT_GAP,
    paddingRight: 18,
  },
  spotlightCard: {
    width: SPOTLIGHT_CARD_WIDTH,
    flexDirection: 'row',
    backgroundColor: APP_COLORS.cinemaDark,
    borderRadius: 16,
    padding: 12,
    gap: 12,
    alignItems: 'center',
  },
  spotlightMeta: {
    flex: 1,
    gap: 4,
  },
  spotlightTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  spotlightTagText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: APP_COLORS.accent,
  },
  spotlightTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 20,
  },
  spotlightAuthor: {
    fontSize: 12,
    color: '#C7CBD6',
  },
  spotlightScreen: {
    fontSize: 11.5,
    fontWeight: '600',
    color: APP_COLORS.gold,
    marginTop: 2,
  },
  horizontalList: {
    gap: 14,
    paddingRight: 14,
  },
  bookCard: {
    width: 108,
    gap: 5,
  },
  bookTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: APP_COLORS.ink,
    lineHeight: 17,
    marginTop: 2,
  },
  bookAuthor: {
    fontSize: 11.5,
    color: APP_COLORS.inkMuted,
  },
  continueCard: {
    width: 228,
    flexDirection: 'row',
    backgroundColor: APP_COLORS.surface,
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    gap: 11,
  },
  continueMeta: {
    flex: 1,
    justifyContent: 'space-between',
  },
  continueTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: APP_COLORS.ink,
  },
  continueChapter: {
    fontSize: 11.5,
    color: APP_COLORS.inkMuted,
  },
  progressTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: APP_COLORS.surfaceMuted,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: APP_COLORS.accent,
  },
  resumeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resumePct: {
    fontSize: 11,
    fontWeight: '700',
    color: APP_COLORS.inkMuted,
  },
  resumeCta: {
    fontSize: 12,
    fontWeight: '800',
    color: APP_COLORS.accent,
  },
  genreRow: {
    gap: 8,
    paddingRight: 8,
  },
  genrePill: {
    backgroundColor: APP_COLORS.surface,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  genrePillText: {
    fontSize: 13,
    fontWeight: '600',
    color: APP_COLORS.ink,
  },
  authorChipCard: {
    width: 118,
    backgroundColor: APP_COLORS.surface,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    gap: 6,
  },
  authorChipName: {
    fontSize: 12.5,
    fontWeight: '700',
    color: APP_COLORS.ink,
    textAlign: 'center',
  },
  authorChipBook: {
    fontSize: 10.5,
    color: APP_COLORS.inkMuted,
    textAlign: 'center',
  },
});
