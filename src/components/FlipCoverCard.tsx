import React, { useState } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BookCover } from './BookCover';
import { APP_COLORS } from '../theme/tokens';
import type { Book } from '../types/book';

interface FlipCoverCardProps {
  book: Book;
}

/**
 * Interactive 3D Y-axis flip card: tap to flip smoothly between the original
 * book cover and the adapted movie/anime poster.
 */
export function FlipCoverCard({ book }: FlipCoverCardProps) {
  const [flipped, setFlipped] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const [flipAnim] = useState(() => new Animated.Value(0));

  const primaryMovie = book.movies?.[0] ?? book.movie;
  const posterUrl = primaryMovie?.posterUrl ?? book.anime?.posterUrl;
  const screenTitle = primaryMovie?.title ?? book.anime?.title;
  const screenYear = primaryMovie?.releaseYear ?? book.anime?.releaseYear;
  const canFlip = Boolean(primaryMovie || book.anime);

  const toggleFlip = () => {
    if (!canFlip) return;
    const toValue = flipped ? 0 : 1;
    setFlipped(!flipped);
    Animated.spring(flipAnim, {
      toValue,
      friction: 8,
      tension: 60,
      useNativeDriver: true,
    }).start();
  };

  const frontRotate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });
  const backRotate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '360deg'],
  });

  return (
    <View style={styles.wrap}>
      <Pressable onPress={toggleFlip} style={styles.stage}>
        {/* Front: Book Cover */}
        <Animated.View
          style={[
            styles.face,
            {
              transform: [{ perspective: 900 }, { rotateY: frontRotate }],
            },
          ]}
        >
          <BookCover book={book} size="lg" />
        </Animated.View>

        {/* Back: Movie / Anime Poster */}
        {canFlip ? (
          <Animated.View
            style={[
              styles.face,
              styles.backFace,
              {
                transform: [{ perspective: 900 }, { rotateY: backRotate }],
              },
            ]}
          >
            {posterUrl && !posterFailed ? (
              <Image
                source={{ uri: posterUrl }}
                style={styles.posterImg}
                resizeMode="contain"
                onError={() => setPosterFailed(true)}
              />
            ) : (
              <View style={styles.posterFallback}>
                <Ionicons
                  name={book.anime ? 'tv-outline' : 'film-outline'}
                  size={28}
                  color={APP_COLORS.gold}
                />
                <Text style={styles.posterFallbackTitle} numberOfLines={3}>
                  {screenTitle}
                </Text>
                {screenYear ? (
                  <Text style={styles.posterFallbackYear}>{screenYear}</Text>
                ) : null}
              </View>
            )}
          </Animated.View>
        ) : null}
      </Pressable>

      {canFlip ? (
        <Pressable onPress={toggleFlip} style={styles.flipHint}>
          <Ionicons name="sync-outline" size={12} color={APP_COLORS.accentDark} />
          <Text style={styles.flipHintText}>
            {flipped
              ? 'Book Cover'
              : book.anime
              ? 'Flip to Anime'
              : 'Flip to Movie'}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 8,
  },
  stage: {
    width: 136,
    height: 212,
  },
  face: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 136,
    height: 212,
    backfaceVisibility: 'hidden',
  },
  backFace: {
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: APP_COLORS.cinemaDark,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: APP_COLORS.accent,
  },
  posterImg: {
    width: 136,
    height: 212,
  },
  posterFallback: {
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  posterFallbackTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
  },
  posterFallbackYear: {
    color: APP_COLORS.gold,
    fontSize: 12,
    fontWeight: '700',
  },
  flipHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: APP_COLORS.accentSoft,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
  },
  flipHintText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: APP_COLORS.accentDark,
  },
});
