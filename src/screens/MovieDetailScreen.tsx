import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { ReviewSection } from '../components/ReviewSection';
import { useLibrary } from '../context/LibraryContext';
import type { RootStackParamList } from '../navigation/types';
import { fetchMovieWikipediaSynopsis } from '../services/movieApi';
import { APP_COLORS } from '../theme/tokens';

type MovieNavProp = NativeStackNavigationProp<RootStackParamList, 'MovieDetail'>;

export function MovieDetailScreen() {
  const navigation = useNavigation<MovieNavProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'MovieDetail'>>();
  const { movie } = route.params;
  const { watchlist, toggleWatchlist } = useLibrary();
  const isWatchlisted = watchlist.some((m) => m.id === movie.id);

  const [wikiSynopsis, setWikiSynopsis] = useState<string | null>(
    movie.synopsis ?? null
  );
  const [loadingWiki, setLoadingWiki] = useState(!movie.synopsis);
  const [posterFailed, setPosterFailed] = useState(false);

  useEffect(() => {
    if (movie.synopsis) return;
    let active = true;
    fetchMovieWikipediaSynopsis(movie.title, movie.releaseYear)
      .then((text) => {
        if (active && text) setWikiSynopsis(text);
      })
      .finally(() => {
        if (active) setLoadingWiki(false);
      });
    return () => {
      active = false;
    };
  }, [movie.title, movie.releaseYear, movie.synopsis]);

  const openOriginalBook = () => {
    if (movie.linkedBookId) {
      navigation.navigate('BookDetail', { bookId: movie.linkedBookId });
      return;
    }
    navigation.navigate('MainTabs');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.iconBtn}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={20} color={APP_COLORS.ink} />
        </Pressable>
        <Text style={styles.topTitle}>Movie Details</Text>
        <Pressable
          onPress={() => toggleWatchlist(movie)}
          style={styles.iconBtn}
          accessibilityLabel={
            isWatchlisted ? 'Remove from watchlist' : 'Add to watchlist'
          }
        >
          <Ionicons
            name={isWatchlisted ? 'bookmark' : 'bookmark-outline'}
            size={20}
            color={isWatchlisted ? APP_COLORS.accent : APP_COLORS.ink}
          />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <FadeSlideIn delay={0} style={styles.heroCard}>
          <View style={styles.posterBox}>
            {movie.posterUrl && !posterFailed ? (
              <Image
                source={{ uri: movie.posterUrl }}
                style={styles.posterImg}
                resizeMode="contain"
                onError={() => setPosterFailed(true)}
              />
            ) : (
              <Ionicons name="film-outline" size={36} color={APP_COLORS.gold} />
            )}
          </View>

          <View style={styles.heroMeta}>
            <View style={styles.badge}>
              <Ionicons name="film" size={11} color={APP_COLORS.gold} />
              <Text style={styles.badgeText}>FEATURE FILM</Text>
            </View>
            <Text style={styles.title}>{movie.title}</Text>
            {movie.releaseYear > 0 ? (
              <Text style={styles.year}>{movie.releaseYear}</Text>
            ) : null}
            {movie.director ? (
              <Text style={styles.metaLine}>Director: {movie.director}</Text>
            ) : null}
            {movie.cast ? (
              <Text style={styles.metaLine} numberOfLines={3}>
                Cast: {movie.cast}
              </Text>
            ) : null}
            {movie.rating ? (
              <View style={styles.ratingPill}>
                <Ionicons name="star" size={13} color={APP_COLORS.gold} />
                <Text style={styles.ratingText}>{movie.rating.toFixed(1)}</Text>
              </View>
            ) : null}
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={60} style={styles.section}>
          <Text style={styles.sectionTitle}>Movie Overview</Text>
          {loadingWiki ? (
            <ActivityIndicator color={APP_COLORS.accent} style={{ marginTop: 6 }} />
          ) : (
            <Text style={styles.body}>
              {wikiSynopsis ??
                `${movie.title}${
                  movie.releaseYear > 0 ? ` (${movie.releaseYear})` : ''
                } starring ${movie.cast}.`}
            </Text>
          )}
        </FadeSlideIn>

        {movie.linkedBookTitle ? (
          <FadeSlideIn delay={100} style={styles.bookLinkCard}>
            <View style={styles.bookLinkMeta}>
              <Text style={styles.bookLinkLabel}>BASED ON THE ORIGINAL BOOK</Text>
              <Text style={styles.bookLinkTitle}>{movie.linkedBookTitle}</Text>
              <Text style={styles.bookLinkAuthor}>by {movie.linkedBookAuthor}</Text>
            </View>
            <ScalePressable onPress={openOriginalBook} style={styles.bookLinkBtn}>
              <Text style={styles.bookLinkBtnText}>Open Book</Text>
              <Ionicons name="arrow-forward" size={15} color="#FFFFFF" />
            </ScalePressable>
          </FadeSlideIn>
        ) : null}

        <FadeSlideIn delay={140} style={styles.section}>
          <Text style={styles.sectionTitle}>Explore Film & Book Links</Text>
          <View style={styles.linksRow}>
            {movie.imdbId ? (
              <ScalePressable
                onPress={() =>
                  void Linking.openURL(`https://www.imdb.com/title/${movie.imdbId}/`)
                }
                containerStyle={{ flex: 1 }}
                style={styles.extBtn}
              >
                <Ionicons name="open-outline" size={16} color={APP_COLORS.ink} />
                <Text style={styles.extBtnText}>View on IMDb</Text>
              </ScalePressable>
            ) : null}
            <ScalePressable
              onPress={() =>
                void Linking.openURL(
                  `https://www.justwatch.com/us/search?q=${encodeURIComponent(
                    movie.title
                  )}`
                )
              }
              containerStyle={{ flex: 1 }}
              style={styles.extBtn}
            >
              <Ionicons name="play-circle-outline" size={16} color={APP_COLORS.ink} />
              <Text style={styles.extBtnText}>Where to Stream</Text>
            </ScalePressable>
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={170}>
          <ReviewSection
            targetId={movie.id}
            targetType="movie"
            targetTitle={movie.title}
          />
        </FadeSlideIn>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: APP_COLORS.bg,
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
  topTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: APP_COLORS.ink,
  },
  scroll: {
    flex: 1,
  },
  container: {
    padding: 18,
    gap: 20,
    paddingBottom: 32,
  },
  heroCard: {
    backgroundColor: APP_COLORS.cinemaDark,
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    gap: 15,
  },
  posterBox: {
    width: 118,
    height: 176,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#2A2622',
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterImg: {
    width: 118,
    height: 176,
  },
  heroMeta: {
    flex: 1,
    gap: 6,
    justifyContent: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
    color: APP_COLORS.gold,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    lineHeight: 24,
  },
  year: {
    fontSize: 13,
    fontWeight: '700',
    color: APP_COLORS.gold,
  },
  metaLine: {
    fontSize: 12,
    lineHeight: 17,
    color: '#D4D6DE',
  },
  ratingPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 2,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  section: {
    gap: 9,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: APP_COLORS.ink,
  },
  body: {
    fontSize: 14,
    lineHeight: 22,
    color: APP_COLORS.inkMuted,
  },
  bookLinkCard: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: APP_COLORS.accent,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bookLinkMeta: {
    flex: 1,
    gap: 3,
  },
  bookLinkLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.9,
    color: APP_COLORS.accentDark,
  },
  bookLinkTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: APP_COLORS.ink,
  },
  bookLinkAuthor: {
    fontSize: 12,
    color: APP_COLORS.inkMuted,
  },
  bookLinkBtn: {
    backgroundColor: APP_COLORS.accent,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bookLinkBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  linksRow: {
    flexDirection: 'row',
    gap: 10,
  },
  extBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: APP_COLORS.surface,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    borderRadius: 14,
    paddingVertical: 13,
  },
  extBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: APP_COLORS.ink,
  },
});
