import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScalePressable } from './AnimatedFadeSlide';
import { BookCover } from './BookCover';
import { APP_COLORS } from '../theme/tokens';
import type { Book, ReadingProgress } from '../types/book';

interface BookRowCardProps {
  book: Book;
  progress?: ReadingProgress;
  isSaved?: boolean;
  onPress: () => void;
  onToggleSave?: () => void;
}

export function BookRowCard({
  book,
  progress,
  isSaved = false,
  onPress,
  onToggleSave,
}: BookRowCardProps) {
  const rating = book.movie?.rating ?? book.anime?.rating ?? book.rating;
  const genres = book.movie?.genres ?? book.anime?.genres ?? book.genres ?? [];
  const isManga = book.mediaType === 'manga';

  return (
    <ScalePressable onPress={onPress} style={styles.card}>
      <BookCover book={book} size="sm" />

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <View style={styles.titleWrap}>
            <Text style={styles.title} numberOfLines={2}>
              {book.title}
            </Text>
            <Text style={styles.author} numberOfLines={1}>
              {book.author}
              {book.bookYear > 0 ? ` · ${book.bookYear}` : ''}
            </Text>
          </View>
          {onToggleSave ? (
            <Pressable
              onPress={onToggleSave}
              hitSlop={10}
              accessibilityLabel={isSaved ? 'Remove from saved' : 'Save book'}
            >
              <Ionicons
                name={isSaved ? 'heart' : 'heart-outline'}
                size={20}
                color={isSaved ? APP_COLORS.accent : APP_COLORS.inkSubtle}
              />
            </Pressable>
          ) : null}
        </View>

        {book.movie ? (
          <View style={styles.filmRow}>
            <Ionicons name="film-outline" size={13} color={APP_COLORS.accent} />
            <Text style={styles.filmText} numberOfLines={1}>
              Film: {book.movie.title} ({book.movie.releaseYear})
            </Text>
          </View>
        ) : book.anime ? (
          <View style={styles.filmRow}>
            <Ionicons name="tv-outline" size={13} color={APP_COLORS.accent} />
            <Text style={styles.filmText} numberOfLines={1}>
              Anime: {book.anime.title}
              {book.anime.releaseYear > 0 ? ` (${book.anime.releaseYear})` : ''}
            </Text>
          </View>
        ) : book.publisher ? (
          <Text style={styles.publisherText} numberOfLines={1}>
            {book.publisher}
            {book.pageCount ? ` · ${book.pageCount} pages` : ''}
          </Text>
        ) : null}

        <View style={styles.metaRow}>
          {rating ? (
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={11} color={APP_COLORS.gold} />
              <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
            </View>
          ) : null}
          <View
            style={[
              styles.editionChip,
              book.availability === 'full'
                ? styles.editionFull
                : styles.editionExternal,
            ]}
          >
            <Text
              style={[
                styles.editionText,
                book.availability === 'full'
                  ? styles.editionTextFull
                  : styles.editionTextExternal,
              ]}
            >
              {isManga
                ? 'Manga'
                : book.availability === 'full'
                ? 'Free Full Book'
                : 'Preview & Stores'}
            </Text>
          </View>
          {genres.slice(0, 1).map((genre) => (
            <View key={genre} style={styles.genreChip}>
              <Text style={styles.genreText} numberOfLines={1}>
                {genre}
              </Text>
            </View>
          ))}
        </View>

        {progress ? (
          <View style={styles.progressWrap}>
            <View style={styles.progressTrack}>
              <View
                style={[styles.progressFill, { width: `${progress.percentComplete}%` }]}
              />
            </View>
            <Text style={styles.progressLabel}>{progress.percentComplete}% read</Text>
          </View>
        ) : null}
      </View>
    </ScalePressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: APP_COLORS.surface,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    gap: 13,
    shadowColor: '#1E1E24',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 6,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  titleWrap: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 15.5,
    fontWeight: '700',
    color: APP_COLORS.ink,
    lineHeight: 20,
  },
  author: {
    fontSize: 12.5,
    color: APP_COLORS.inkMuted,
  },
  filmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  filmText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: APP_COLORS.ink,
  },
  publisherText: {
    fontSize: 12,
    color: APP_COLORS.inkMuted,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: APP_COLORS.goldSoft,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#8D5B14',
  },
  editionChip: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  editionFull: {
    backgroundColor: APP_COLORS.forestSoft,
  },
  editionExternal: {
    backgroundColor: APP_COLORS.accentSoft,
  },
  editionText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  editionTextFull: {
    color: APP_COLORS.forest,
  },
  editionTextExternal: {
    color: APP_COLORS.accentDark,
  },
  genreChip: {
    backgroundColor: APP_COLORS.surfaceMuted,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    maxWidth: 110,
  },
  genreText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: APP_COLORS.inkMuted,
  },
  progressWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  progressTrack: {
    flex: 1,
    height: 5,
    borderRadius: 3,
    backgroundColor: APP_COLORS.surfaceMuted,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: APP_COLORS.accent,
    borderRadius: 3,
  },
  progressLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: APP_COLORS.accent,
  },
});
