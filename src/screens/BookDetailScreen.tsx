import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { FadeSlideIn, ScalePressable } from '../components/AnimatedFadeSlide';
import { AuthorAvatar } from '../components/AuthorAvatar';
import { BookCover } from '../components/BookCover';
import { FlipCoverCard } from '../components/FlipCoverCard';
import { ReviewSection } from '../components/ReviewSection';
import { useLibrary } from '../context/LibraryContext';
import { ALL_ITEMS } from '../data/books';
import type { RootStackParamList } from '../navigation/types';
import {
  fetchBookExtraDetails,
  fetchGutendexChapters,
} from '../services/bookSearchApi';
import { APP_COLORS } from '../theme/tokens';
import type { Book, ReadingPlatform, ShelfStatus } from '../types/book';
import { getReadingPlatforms } from '../utils/platforms';

type DetailNavProp = NativeStackNavigationProp<RootStackParamList, 'BookDetail'>;
type DetailTab = 'about' | 'chapters' | 'platforms' | 'screen' | 'reviews';

const SHELF_STATUS_OPTIONS: { id: ShelfStatus; label: string }[] = [
  { id: 'want', label: 'Want to Read' },
  { id: 'reading', label: 'Reading' },
  { id: 'finished', label: 'Finished' },
];

export function BookDetailScreen() {
  const navigation = useNavigation<DetailNavProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'BookDetail'>>();
  const {
    progressMap,
    savedBookIds,
    shelfStatusMap,
    resolveBook,
    cacheBook,
    toggleSavedBook,
    setShelfStatus,
  } = useLibrary();

  const baseBook = resolveBook(route.params.bookId);
  const [enrichedBook, setEnrichedBook] = useState<Book | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<DetailTab>('about');
  const [loadingExtra, setLoadingExtra] = useState(false);
  const [loadingChapters, setLoadingChapters] = useState(false);
  const [chapterError, setChapterError] = useState<string | null>(null);
  const [tabsWidth, setTabsWidth] = useState(0);
  const [revealedSpoilers, setRevealedSpoilers] = useState<Record<string, boolean>>({});

  const [tabContentOpacity] = useState(() => new Animated.Value(1));
  const [tabIndicatorX] = useState(() => new Animated.Value(0));
  const [scrollY] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!baseBook || baseBook.source === 'curated' || baseBook.source === 'jikan') {
      return;
    }
    let active = true;
    const run = async () => {
      setLoadingExtra(true);
      try {
        const updates = await fetchBookExtraDetails(baseBook);
        if (!active || Object.keys(updates).length === 0) return;
        const merged = { ...baseBook, ...updates };
        setEnrichedBook(merged);
        cacheBook(merged);
      } finally {
        if (active) setLoadingExtra(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [baseBook, cacheBook]);

  const book =
    enrichedBook && enrichedBook.id === baseBook?.id ? enrichedBook : baseBook;

  const tabs = useMemo(() => {
    const items: { id: DetailTab; label: string }[] = [
      { id: 'about', label: 'About' },
      { id: 'chapters', label: 'Chapters' },
      { id: 'platforms', label: 'Read / Buy' },
    ];
    if (book?.movie) {
      items.push({ id: 'screen', label: 'Film' });
    } else if (book?.anime) {
      items.push({ id: 'screen', label: 'Anime' });
    }
    items.push({ id: 'reviews', label: 'Reviews' });
    return items;
  }, [book?.movie, book?.anime]);

  const tabWidth = tabsWidth > 0 ? tabsWidth / tabs.length : 0;

  const switchTab = (next: DetailTab) => {
    if (next === activeTab) return;
    const nextIdx = tabs.findIndex((t) => t.id === next);
    if (tabWidth > 0 && nextIdx >= 0) {
      Animated.spring(tabIndicatorX, {
        toValue: nextIdx * tabWidth,
        friction: 8,
        tension: 90,
        useNativeDriver: true,
      }).start();
    }
    tabContentOpacity.setValue(0.35);
    setActiveTab(next);
    Animated.timing(tabContentOpacity, {
      toValue: 1,
      duration: 240,
      useNativeDriver: true,
    }).start();
  };

  const youMayLike = useMemo(() => {
    if (!book) return [];
    const sameType = ALL_ITEMS.filter(
      (b) => b.id !== book.id && b.mediaType === book.mediaType
    );
    const pool = sameType.length >= 4 ? sameType : ALL_ITEMS.filter((b) => b.id !== book.id);
    return pool.slice(0, 5);
  }, [book]);

  if (!book) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundTitle}>Title not found</Text>
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.backFallbackBtn}
          >
            <Text style={styles.backFallbackText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const progress = progressMap[book.id];
  const isSaved = savedBookIds.includes(book.id);
  const platforms = getReadingPlatforms(book);
  const rating = book.movie?.rating ?? book.anime?.rating ?? book.rating;
  const genres = book.movie?.genres ?? book.anime?.genres ?? book.genres ?? [];
  const isManga = book.mediaType === 'manga';

  const heroScale = scrollY.interpolate({
    inputRange: [-60, 0, 140],
    outputRange: [1.05, 1, 0.94],
    extrapolate: 'clamp',
  });

  const handleReadInApp = async (targetChapterIndex?: number) => {
    if (book.chapters.length > 0) {
      cacheBook(book);
      navigation.navigate('Reader', {
        bookId: book.id,
        chapterIndex: targetChapterIndex ?? progress?.chapterIndex ?? 0,
      });
      return;
    }

    if (book.gutenbergId) {
      setLoadingChapters(true);
      setChapterError(null);
      try {
        const chapters = await fetchGutendexChapters(book.gutenbergId, book.id);
        const withChapters: Book = { ...book, chapters, availability: 'full' };
        setEnrichedBook(withChapters);
        cacheBook(withChapters);
        navigation.navigate('Reader', {
          bookId: withChapters.id,
          chapterIndex: targetChapterIndex ?? 0,
        });
      } catch (err) {
        setChapterError(
          err instanceof Error ? err.message : 'Unable to load public-domain text'
        );
      } finally {
        setLoadingChapters(false);
      }
      return;
    }

    switchTab('platforms');
  };

  const handlePlatformPress = (platform: ReadingPlatform) => {
    if (platform.inApp) {
      void handleReadInApp(0);
      return;
    }
    if (platform.url) {
      void Linking.openURL(platform.url);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.iconBtn}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={20} color={APP_COLORS.ink} />
        </Pressable>
        <Text style={styles.topBarTitle} numberOfLines={1}>
          {isManga ? 'Manga & Anime Details' : 'Book Details'}
        </Text>
        <Pressable
          onPress={() => toggleSavedBook(book.id, book)}
          style={styles.iconBtn}
          accessibilityLabel={isSaved ? 'Remove from shelf' : 'Save book'}
        >
          <Ionicons
            name={isSaved ? 'heart' : 'heart-outline'}
            size={20}
            color={isSaved ? APP_COLORS.accent : APP_COLORS.ink}
          />
        </Pressable>
      </View>

      <Animated.ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
      >
        {/* Top 3D Flip Cover + Title + Tappable Author Photo */}
        <Animated.View style={[styles.heroRow, { transform: [{ scale: heroScale }] }]}>
          <FlipCoverCard book={book} />
          <View style={styles.heroMeta}>
            <View style={styles.kindTag}>
              <Ionicons
                name={
                  isManga
                    ? 'sparkles'
                    : book.isTrueStory
                    ? 'ribbon'
                    : 'book'
                }
                size={11}
                color={APP_COLORS.accentDark}
              />
              <Text style={styles.kindTagText}>
                {isManga
                  ? 'MANGA · ANIME SOURCE'
                  : book.isTrueStory
                  ? 'TRUE STORY · FILM'
                  : 'ORIGINAL BOOK'}
              </Text>
            </View>

            <Text style={styles.bookTitle} numberOfLines={3}>
              {book.title}
            </Text>

            <ScalePressable
              onPress={() =>
                navigation.navigate('AuthorDetail', {
                  authorName: book.author,
                  authorKey: book.authorKey,
                  malAuthorId: book.malAuthorId,
                  authorImageUrl: book.authorImageUrl,
                })
              }
              style={styles.authorChip}
            >
              <AuthorAvatar
                name={book.author}
                authorKey={book.authorKey}
                imageUrl={book.authorImageUrl}
                size={30}
              />
              <View style={styles.authorTextWrap}>
                <Text style={styles.authorChipLabel}>
                  {isManga ? 'Mangaka · Tap for works' : 'Author · Tap for works'}
                </Text>
                <Text style={styles.authorChipName} numberOfLines={1}>
                  {book.author} ›
                </Text>
              </View>
            </ScalePressable>

            <View style={styles.ratingRow}>
              {rating ? (
                <View style={styles.starsWrap}>
                  <Ionicons name="star" size={13} color={APP_COLORS.gold} />
                  <Text style={styles.ratingNum}>{rating.toFixed(1)}</Text>
                </View>
              ) : null}
              <View
                style={[
                  styles.availBadge,
                  book.availability === 'full'
                    ? styles.availFull
                    : styles.availOther,
                ]}
              >
                <Text
                  style={[
                    styles.availBadgeText,
                    book.availability === 'full'
                      ? styles.availFullText
                      : styles.availOtherText,
                  ]}
                >
                  {book.availability === 'full'
                    ? 'Free Full Book'
                    : book.availability === 'preview'
                    ? 'Preview & Stores'
                    : 'Where to Read'}
                </Text>
              </View>
            </View>

            {genres.length > 0 ? (
              <View style={styles.genreRow}>
                {genres.slice(0, 2).map((g) => (
                  <View key={g} style={styles.genreChip}>
                    <Text style={styles.genreChipText} numberOfLines={1}>
                      {g}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        </Animated.View>

        {/* Animated Segmented Tabs */}
        <View
          style={styles.tabsBar}
          onLayout={(e) => setTabsWidth(e.nativeEvent.layout.width)}
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => switchTab(tab.id)}
                style={styles.tabBtn}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
          {tabWidth > 0 ? (
            <Animated.View
              style={[
                styles.tabIndicator,
                {
                  width: tabWidth,
                  transform: [{ translateX: tabIndicatorX }],
                },
              ]}
            />
          ) : null}
        </View>

        {/* Tab Body */}
        <Animated.View style={{ opacity: tabContentOpacity, gap: 18 }}>
          {activeTab === 'about' ? (
            <>
              <FadeSlideIn delay={0} style={styles.section}>
                <Text style={styles.sectionTitle}>
                  {isManga ? 'About This Manga' : 'About Book'}
                </Text>
                {loadingExtra ? (
                  <ActivityIndicator
                    size="small"
                    color={APP_COLORS.accent}
                    style={{ alignSelf: 'flex-start', marginVertical: 6 }}
                  />
                ) : null}
                <Text style={styles.synopsis}>{book.synopsis}</Text>
              </FadeSlideIn>

              {/* Reading Shelf Status Pills */}
              <View style={styles.shelfStatusRow}>
                {SHELF_STATUS_OPTIONS.map((opt) => {
                  const active = shelfStatusMap[book.id] === opt.id;
                  return (
                    <Pressable
                      key={opt.id}
                      onPress={() =>
                        setShelfStatus(book.id, active ? null : opt.id, book)
                      }
                      style={[
                        styles.shelfStatusPill,
                        active && styles.shelfStatusPillActive,
                      ]}
                    >
                      <Ionicons
                        name={active ? 'checkmark-circle' : 'add-circle-outline'}
                        size={14}
                        color={active ? '#FFFFFF' : APP_COLORS.inkMuted}
                      />
                      <Text
                        style={[
                          styles.shelfStatusText,
                          active && styles.shelfStatusTextActive,
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Prominent Where to Read / Borrow Free / Buy Card right inside About */}
              <FadeSlideIn delay={40} style={styles.quickWhereCard}>
                <View style={styles.quickWhereHeader}>
                  <View>
                    <Text style={styles.factsHeading}>
                      WHERE TO GET, BORROW FREE OR BUY
                    </Text>
                    <Text style={styles.quickWhereSub}>
                      Tap any platform to open directly
                    </Text>
                  </View>
                  <Pressable onPress={() => switchTab('platforms')}>
                    <Text style={styles.seeAllLink}>All ({platforms.length}) ›</Text>
                  </Pressable>
                </View>

                <View style={styles.quickPlatformPills}>
                  {platforms.slice(0, 4).map((p) => (
                    <ScalePressable
                      key={p.id}
                      onPress={() => handlePlatformPress(p)}
                      containerStyle={styles.quickPillWrap}
                      style={[
                        styles.quickPlatformBtn,
                        p.inApp && styles.quickPlatformBtnInApp,
                      ]}
                    >
                      <Ionicons
                        name={p.icon as React.ComponentProps<typeof Ionicons>['name']}
                        size={16}
                        color={p.inApp ? '#FFFFFF' : APP_COLORS.accentDark}
                      />
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[
                            styles.quickPlatformName,
                            p.inApp && { color: '#FFFFFF' },
                          ]}
                          numberOfLines={1}
                        >
                          {p.name}
                        </Text>
                        <Text
                          style={[
                            styles.quickPlatformBadge,
                            p.inApp && { color: 'rgba(255,255,255,0.85)' },
                          ]}
                          numberOfLines={1}
                        >
                          {p.badge}
                        </Text>
                      </View>
                    </ScalePressable>
                  ))}
                </View>
              </FadeSlideIn>

              {/* Original Book Origin & Publication Details */}
              <FadeSlideIn delay={80} style={styles.factsCard}>
                <Text style={styles.factsHeading}>
                  {isManga ? 'MANGA ORIGIN & SERIALIZATION' : 'BOOK ORIGIN & EDITION DETAILS'}
                </Text>
                <View style={styles.factsGrid}>
                  <FactRow
                    label={isManga ? 'Creator (Mangaka)' : 'Original Author'}
                    value={book.author}
                  />
                  <FactRow
                    label="First Published"
                    value={book.bookYear > 0 ? String(book.bookYear) : 'Classic / Varied'}
                  />
                  {book.originCountry ? (
                    <FactRow label="Origin" value={book.originCountry} />
                  ) : null}
                  {book.publisher ? (
                    <FactRow label="Publisher" value={book.publisher} />
                  ) : null}
                  {book.volumes ? (
                    <FactRow
                      label="Serialization"
                      value={`${book.volumes} volumes${
                        book.chaptersCount ? ` · ${book.chaptersCount} chapters` : ''
                      }`}
                    />
                  ) : null}
                  {book.pageCount ? (
                    <FactRow label="Length" value={`${book.pageCount} pages`} />
                  ) : null}
                  {book.language ? (
                    <FactRow label="Language" value={book.language} />
                  ) : null}
                  {book.isbn ? <FactRow label="ISBN" value={book.isbn} /> : null}
                </View>
              </FadeSlideIn>

              {/* You May Like This */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>You May Like This</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.relatedRow}
                >
                  {youMayLike.map((item) => (
                    <ScalePressable
                      key={item.id}
                      onPress={() =>
                        navigation.push('BookDetail', { bookId: item.id })
                      }
                      style={styles.relatedCard}
                    >
                      <BookCover book={item} size="sm" />
                      <Text style={styles.relatedTitle} numberOfLines={2}>
                        {item.title}
                      </Text>
                    </ScalePressable>
                  ))}
                </ScrollView>
              </View>
            </>
          ) : null}

          {activeTab === 'chapters' ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {book.chapters.length > 0
                  ? `Chapters (${book.chapters.length})`
                  : 'Full Text Access'}
              </Text>
              {book.chapters.length > 0 ? (
                <View style={styles.chapterList}>
                  {book.chapters.map((ch, index) => {
                    const isCurrent = progress?.chapterIndex === index;
                    return (
                      <Pressable
                        key={ch.id}
                        onPress={() => void handleReadInApp(index)}
                        style={[
                          styles.chapterRow,
                          isCurrent && styles.chapterRowActive,
                        ]}
                      >
                        <Text style={styles.chapterNum}>{index + 1}</Text>
                        <Text
                          style={[
                            styles.chapterTitle,
                            isCurrent && styles.chapterTitleActive,
                          ]}
                          numberOfLines={1}
                        >
                          {ch.title}
                        </Text>
                        <Ionicons
                          name="chevron-forward"
                          size={16}
                          color={
                            isCurrent ? APP_COLORS.accent : APP_COLORS.inkSubtle
                          }
                        />
                      </Pressable>
                    );
                  })}
                </View>
              ) : (
                <View style={styles.externalChaptersCard}>
                  <Ionicons
                    name={book.gutenbergId ? 'cloud-download-outline' : 'library-outline'}
                    size={28}
                    color={APP_COLORS.accent}
                  />
                  <Text style={styles.externalTitle}>
                    {book.gutenbergId
                      ? 'Free Public-Domain Text Available!'
                      : 'Hosted on Reading & Buying Platforms'}
                  </Text>
                  <Text style={styles.externalSub}>
                    {book.gutenbergId
                      ? 'Tap below to download the complete free public-domain book and read it inside NovelCut.'
                      : 'Open the Where to Read tab to borrow it free (Open Library / Libby / MANGA Plus) or buy it on Kindle, Flipkart, BookWalker, or Apple Books.'}
                  </Text>
                  {chapterError ? (
                    <Text style={styles.errorText}>{chapterError}</Text>
                  ) : null}
                  <Pressable
                    onPress={() =>
                      book.gutenbergId
                        ? void handleReadInApp(0)
                        : switchTab('platforms')
                    }
                    style={styles.externalBtn}
                  >
                    {loadingChapters ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <Text style={styles.externalBtnText}>
                        {book.gutenbergId
                          ? 'Load & Read Free in NovelCut'
                          : 'View Where to Read & Buy'}
                      </Text>
                    )}
                  </Pressable>
                </View>
              )}
            </View>
          ) : null}

          {activeTab === 'platforms' ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Where to Get, Borrow & Buy</Text>
              <Text style={styles.platformsIntro}>
                Choose a platform below to read free, borrow with a library card, or buy “{book.title}”:
              </Text>
              <View style={styles.platformsList}>
                {platforms.map((p) => (
                  <ScalePressable
                    key={p.id}
                    onPress={() => handlePlatformPress(p)}
                    style={[
                      styles.platformCard,
                      p.inApp && styles.platformCardHighlight,
                    ]}
                  >
                    <View
                      style={[
                        styles.platformIconWrap,
                        p.inApp && { backgroundColor: APP_COLORS.accent },
                      ]}
                    >
                      <Ionicons
                        name={p.icon as React.ComponentProps<typeof Ionicons>['name']}
                        size={19}
                        color={p.inApp ? '#FFFFFF' : APP_COLORS.ink}
                      />
                    </View>
                    <View style={styles.platformMeta}>
                      <Text style={styles.platformName}>{p.name}</Text>
                      <Text style={styles.platformSub} numberOfLines={2}>
                        {p.subtitle}
                      </Text>
                    </View>
                    <View style={styles.platformRight}>
                      <View style={styles.platformBadge}>
                        <Text style={styles.platformBadgeText}>{p.badge}</Text>
                      </View>
                      <Ionicons
                        name={p.inApp ? 'arrow-forward' : 'open-outline'}
                        size={16}
                        color={APP_COLORS.accent}
                      />
                    </View>
                  </ScalePressable>
                ))}
              </View>
            </View>
          ) : null}

          {activeTab === 'screen' && (book.movies?.length || book.movie) ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Movie Adaptations ({(book.movies ?? [book.movie!]).length})
              </Text>
              {(book.movies ?? [book.movie!]).map((film) => (
                <View
                  key={`${film.title}-${film.releaseYear}`}
                  style={styles.movieCard}
                >
                  <View style={styles.movieHeader}>
                    <View style={styles.movieBadge}>
                      <Ionicons name="film" size={13} color={APP_COLORS.accent} />
                      <Text style={styles.movieBadgeText}>
                        FILM ADAPTATION · {film.releaseYear}
                      </Text>
                    </View>
                    <View style={styles.movieRating}>
                      <Ionicons name="star" size={13} color={APP_COLORS.gold} />
                      <Text style={styles.movieRatingText}>
                        {film.rating.toFixed(1)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.movieHeroRow}>
                    {film.posterUrl ? (
                      <Image
                        source={{ uri: film.posterUrl }}
                        style={styles.screenPosterThumb}
                        resizeMode="contain"
                      />
                    ) : null}
                    <View style={styles.movieHeroInfo}>
                      <Text style={styles.movieTitle}>
                        {film.title} ({film.releaseYear})
                      </Text>
                      <Text style={styles.movieTagline}>“{film.tagline}”</Text>

                      <View style={styles.movieFacts}>
                        <Text style={styles.movieFact}>
                          <Text style={styles.movieFactLabel}>Director: </Text>
                          {film.director}
                        </Text>
                        <Text style={styles.movieFact}>
                          <Text style={styles.movieFactLabel}>Starring: </Text>
                          {film.cast.join(', ')}
                        </Text>
                        <Text style={styles.movieFact}>
                          <Text style={styles.movieFactLabel}>Runtime: </Text>
                          {film.runtimeMinutes} min · {film.genres.join(', ')}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.notesBox}>
                    <Text style={styles.notesHeading}>PAGE VS. SCREEN</Text>
                    <Text style={styles.notesBody}>{film.adaptationNotes}</Text>
                  </View>

                  {film.spoilerDiff ? (
                    <Pressable
                      onPress={() =>
                        setRevealedSpoilers((prev) => ({
                          ...prev,
                          [`${film.title}-${film.releaseYear}`]:
                            !prev[`${film.title}-${film.releaseYear}`],
                        }))
                      }
                      style={styles.spoilerBox}
                    >
                      <View style={styles.spoilerHeader}>
                        <Ionicons
                          name={
                            revealedSpoilers[`${film.title}-${film.releaseYear}`]
                              ? 'eye-outline'
                              : 'eye-off-outline'
                          }
                          size={15}
                          color={APP_COLORS.gold}
                        />
                        <Text style={styles.spoilerHeading}>
                          {revealedSpoilers[`${film.title}-${film.releaseYear}`]
                            ? 'SPOILER COMPARISON (TAP TO HIDE)'
                            : 'SPOILER ALERT · TAP TO REVEAL ENDING DIFFERENCES'}
                        </Text>
                      </View>
                      {revealedSpoilers[`${film.title}-${film.releaseYear}`] ? (
                        <Text style={styles.notesBody}>{film.spoilerDiff}</Text>
                      ) : null}
                    </Pressable>
                  ) : null}

                  <ScalePressable
                    onPress={() =>
                      navigation.navigate('MovieDetail', {
                        movie: {
                          id: `film:${book.id}:${film.releaseYear}`,
                          imdbId: film.imdbId,
                          title: film.title,
                          releaseYear: film.releaseYear,
                          cast: film.cast.join(', '),
                          director: film.director,
                          posterUrl: film.posterUrl,
                          synopsis: film.adaptationNotes,
                          rating: film.rating,
                          linkedBookId: book.id,
                          linkedBookTitle: book.title,
                          linkedBookAuthor: book.author,
                        },
                      })
                    }
                    style={styles.openMovieBtn}
                  >
                    <Text style={styles.openMovieBtnText}>
                      Open Full Movie Page & Poster ›
                    </Text>
                  </ScalePressable>
                </View>
              ))}
            </View>
          ) : null}

          {activeTab === 'screen' && book.anime ? (
            <View style={styles.movieCard}>
              <View style={styles.movieHeader}>
                <View style={styles.movieBadge}>
                  <Ionicons name="tv-outline" size={13} color={APP_COLORS.accent} />
                  <Text style={styles.movieBadgeText}>THE ANIME ADAPTATION</Text>
                </View>
                <View style={styles.movieRating}>
                  <Ionicons name="star" size={13} color={APP_COLORS.gold} />
                  <Text style={styles.movieRatingText}>
                    {book.anime.rating.toFixed(1)}
                  </Text>
                </View>
              </View>

              <View style={styles.movieHeroRow}>
                {book.anime.posterUrl ? (
                  <Image
                    source={{ uri: book.anime.posterUrl }}
                    style={styles.screenPosterThumb}
                    resizeMode="contain"
                  />
                ) : null}
                <View style={styles.movieHeroInfo}>
                  <Text style={styles.movieTitle}>
                    {book.anime.title}
                    {book.anime.releaseYear > 0 ? ` (${book.anime.releaseYear})` : ''}
                  </Text>

                  <View style={styles.movieFacts}>
                    <Text style={styles.movieFact}>
                      <Text style={styles.movieFactLabel}>Studio: </Text>
                      {book.anime.studio}
                    </Text>
                    <Text style={styles.movieFact}>
                      <Text style={styles.movieFactLabel}>Format: </Text>
                      {book.anime.format}
                    </Text>
                    {book.anime.genres.length > 0 ? (
                      <Text style={styles.movieFact}>
                        <Text style={styles.movieFactLabel}>Genres: </Text>
                        {book.anime.genres.join(', ')}
                      </Text>
                    ) : null}
                  </View>
                </View>
              </View>

              <View style={styles.notesBox}>
                <Text style={styles.notesHeading}>MANGA VS. ANIME</Text>
                <Text style={styles.notesBody}>{book.anime.notes}</Text>
              </View>
            </View>
          ) : null}

          {activeTab === 'reviews' ? (
            <ReviewSection
              targetId={book.id}
              targetType="book"
              targetTitle={book.title}
            />
          ) : null}
        </Animated.View>
      </Animated.ScrollView>

      {/* Fixed Properly Aligned Bottom Sticky CTA */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomLeft}>
          <Text style={styles.bottomTag}>
            {book.availability === 'full' || book.gutenbergId
              ? 'Free In-App'
              : book.availability === 'preview'
              ? 'Preview Ready'
              : 'Where to Get'}
          </Text>
          <Text style={styles.bottomSub} numberOfLines={1}>
            {progress
              ? `${progress.percentComplete}% read`
              : book.chapters.length > 0
              ? `${book.chapters.length} ${book.chapters.length === 1 ? 'part' : 'chapters'}`
              : `${platforms.length} platforms`}
          </Text>
        </View>

        <ScalePressable
          onPress={() => void handleReadInApp()}
          containerStyle={styles.readCtaOuter}
          style={styles.readCta}
        >
          {loadingChapters ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <>
              <Ionicons
                name={
                  book.chapters.length > 0 || book.gutenbergId
                    ? 'book-outline'
                    : 'open-outline'
                }
                size={18}
                color="#FFFFFF"
              />
              <Text style={styles.readCtaText} numberOfLines={1}>
                {progress
                  ? 'Resume Reading'
                  : book.chapters.length > 0 || book.gutenbergId
                  ? isManga
                    ? 'Read Overview'
                    : 'Read Book'
                  : 'Get / Read Book'}
              </Text>
            </>
          )}
        </ScalePressable>
      </View>
    </SafeAreaView>
  );
}

function FactRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.factRow}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: APP_COLORS.bg,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: APP_COLORS.ink,
  },
  backFallbackBtn: {
    backgroundColor: APP_COLORS.accent,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  backFallbackText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: APP_COLORS.border,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: APP_COLORS.surface,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: APP_COLORS.ink,
  },
  scroll: {
    flex: 1,
  },
  container: {
    padding: 18,
    paddingBottom: 28,
    gap: 18,
  },
  heroRow: {
    flexDirection: 'row',
    gap: 16,
  },
  heroMeta: {
    flex: 1,
    gap: 8,
    justifyContent: 'center',
  },
  kindTag: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: APP_COLORS.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  kindTagText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.7,
    color: APP_COLORS.accentDark,
  },
  bookTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: APP_COLORS.ink,
    lineHeight: 25,
  },
  authorChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    alignSelf: 'flex-start',
    backgroundColor: APP_COLORS.surface,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    paddingVertical: 5,
    paddingLeft: 5,
    paddingRight: 11,
    borderRadius: 22,
  },
  authorTextWrap: {
    flexShrink: 1,
  },
  authorChipLabel: {
    fontSize: 9.5,
    fontWeight: '600',
    color: APP_COLORS.inkSubtle,
  },
  authorChipName: {
    fontSize: 13,
    fontWeight: '800',
    color: APP_COLORS.ink,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  starsWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: APP_COLORS.goldSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingNum: {
    fontSize: 12,
    fontWeight: '800',
    color: '#8D5B14',
  },
  availBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  availFull: {
    backgroundColor: APP_COLORS.forestSoft,
  },
  availOther: {
    backgroundColor: APP_COLORS.accentSoft,
  },
  availBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  availFullText: {
    color: APP_COLORS.forest,
  },
  availOtherText: {
    color: APP_COLORS.accentDark,
  },
  genreRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  genreChip: {
    backgroundColor: APP_COLORS.surfaceMuted,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    maxWidth: 130,
  },
  genreChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: APP_COLORS.inkMuted,
  },
  tabsBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: APP_COLORS.border,
    position: 'relative',
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 11,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: APP_COLORS.inkSubtle,
  },
  tabTextActive: {
    color: APP_COLORS.accent,
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    height: 3,
    backgroundColor: APP_COLORS.accent,
    borderRadius: 2,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: APP_COLORS.ink,
  },
  synopsis: {
    fontSize: 14,
    lineHeight: 22,
    color: APP_COLORS.inkMuted,
  },
  quickWhereCard: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    padding: 15,
    gap: 12,
  },
  quickWhereHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  quickWhereSub: {
    fontSize: 12,
    color: APP_COLORS.inkMuted,
    marginTop: 2,
  },
  seeAllLink: {
    fontSize: 12.5,
    fontWeight: '800',
    color: APP_COLORS.accent,
  },
  quickPlatformPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickPillWrap: {
    width: '48.5%',
  },
  quickPlatformBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: APP_COLORS.bg,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  quickPlatformBtnInApp: {
    backgroundColor: APP_COLORS.accent,
    borderColor: APP_COLORS.accent,
  },
  quickPlatformName: {
    fontSize: 12,
    fontWeight: '700',
    color: APP_COLORS.ink,
  },
  quickPlatformBadge: {
    fontSize: 9.5,
    fontWeight: '700',
    color: APP_COLORS.accentDark,
  },
  factsCard: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    padding: 15,
    gap: 10,
  },
  factsHeading: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.9,
    color: APP_COLORS.accent,
  },
  factsGrid: {
    gap: 8,
  },
  factRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: APP_COLORS.surfaceMuted,
    paddingBottom: 6,
  },
  factLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: APP_COLORS.inkSubtle,
  },
  factValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: 12.5,
    fontWeight: '700',
    color: APP_COLORS.ink,
  },
  relatedRow: {
    gap: 12,
  },
  relatedCard: {
    width: 78,
    gap: 5,
  },
  relatedTitle: {
    fontSize: 11.5,
    fontWeight: '600',
    color: APP_COLORS.ink,
  },
  chapterList: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    overflow: 'hidden',
  },
  chapterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: APP_COLORS.border,
    gap: 12,
  },
  chapterRowActive: {
    backgroundColor: APP_COLORS.accentSoft,
  },
  chapterNum: {
    width: 24,
    fontSize: 12,
    fontWeight: '800',
    color: APP_COLORS.inkSubtle,
  },
  chapterTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: APP_COLORS.ink,
  },
  chapterTitleActive: {
    color: APP_COLORS.accent,
    fontWeight: '700',
  },
  externalChaptersCard: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    padding: 20,
    alignItems: 'center',
    gap: 10,
  },
  externalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: APP_COLORS.ink,
    textAlign: 'center',
  },
  externalSub: {
    fontSize: 13,
    lineHeight: 19,
    color: APP_COLORS.inkMuted,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 12,
    color: '#B42318',
    fontWeight: '600',
  },
  externalBtn: {
    marginTop: 4,
    backgroundColor: APP_COLORS.accent,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 22,
  },
  externalBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  platformsIntro: {
    fontSize: 13,
    color: APP_COLORS.inkMuted,
    lineHeight: 19,
  },
  platformsList: {
    gap: 10,
  },
  platformCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: APP_COLORS.surface,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    borderRadius: 14,
    padding: 13,
    gap: 12,
  },
  platformCardHighlight: {
    borderColor: APP_COLORS.accent,
    backgroundColor: APP_COLORS.accentSoft,
  },
  platformIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: APP_COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  platformMeta: {
    flex: 1,
    gap: 2,
  },
  platformName: {
    fontSize: 14.5,
    fontWeight: '700',
    color: APP_COLORS.ink,
  },
  platformSub: {
    fontSize: 12,
    color: APP_COLORS.inkMuted,
  },
  platformRight: {
    alignItems: 'flex-end',
    gap: 5,
  },
  platformBadge: {
    backgroundColor: APP_COLORS.surfaceMuted,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  platformBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: APP_COLORS.inkMuted,
  },
  movieCard: {
    backgroundColor: APP_COLORS.cinemaDark,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  movieHeroRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  screenPosterThumb: {
    width: 84,
    height: 126,
    borderRadius: 8,
    backgroundColor: '#12100E',
  },
  movieHeroInfo: {
    flex: 1,
    gap: 6,
  },
  movieHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  movieBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  movieBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: APP_COLORS.accent,
  },
  movieRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  movieRatingText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  movieTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  movieTagline: {
    fontSize: 13,
    fontStyle: 'italic',
    color: '#C7CBD6',
  },
  movieFacts: {
    gap: 4,
    marginTop: 2,
  },
  movieFact: {
    fontSize: 12.5,
    color: '#E5E7EB',
    lineHeight: 18,
  },
  movieFactLabel: {
    fontWeight: '700',
    color: APP_COLORS.gold,
  },
  notesBox: {
    marginTop: 4,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 10,
    padding: 12,
    gap: 4,
  },
  notesHeading: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: APP_COLORS.gold,
  },
  notesBody: {
    fontSize: 12.5,
    lineHeight: 18,
    color: '#D5D8E0',
  },
  openMovieBtn: {
    marginTop: 4,
    backgroundColor: 'rgba(196, 137, 59, 0.2)',
    borderWidth: 1,
    borderColor: APP_COLORS.accent,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  openMovieBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: APP_COLORS.gold,
  },
  shelfStatusRow: {
    flexDirection: 'row',
    gap: 8,
  },
  shelfStatusPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: APP_COLORS.surface,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  shelfStatusPillActive: {
    backgroundColor: APP_COLORS.sage,
    borderColor: APP_COLORS.sage,
  },
  shelfStatusText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: APP_COLORS.inkMuted,
  },
  shelfStatusTextActive: {
    color: '#FFFFFF',
  },
  spoilerBox: {
    backgroundColor: 'rgba(226, 164, 59, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(226, 164, 59, 0.45)',
    borderRadius: 10,
    padding: 12,
    gap: 6,
  },
  spoilerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  spoilerHeading: {
    flex: 1,
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.7,
    color: APP_COLORS.gold,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: APP_COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: APP_COLORS.border,
    gap: 14,
  },
  bottomLeft: {
    minWidth: 96,
    gap: 2,
  },
  bottomTag: {
    fontSize: 14,
    fontWeight: '800',
    color: APP_COLORS.ink,
  },
  bottomSub: {
    fontSize: 12,
    color: APP_COLORS.inkMuted,
  },
  readCtaOuter: {
    flex: 1,
  },
  readCta: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: APP_COLORS.accent,
    borderRadius: 26,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  readCtaText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
