import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { COVER_IMAGES } from '../data/coverImages';
import { APP_COLORS } from '../theme/tokens';
import type { Book } from '../types/book';

interface BookCoverProps {
  book: Book;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const DIMENSIONS = {
  xs: { width: 58, height: 90, titleSize: 9, authorSize: 7.5 },
  sm: { width: 78, height: 122, titleSize: 10.5, authorSize: 8.5 },
  md: { width: 108, height: 168, titleSize: 13, authorSize: 10 },
  lg: { width: 136, height: 212, titleSize: 15, authorSize: 11 },
};

/**
 * Renders the full book cover image scaled cleanly inside explicit dimensions
 * so covers never zoom or crop on Android or iOS.
 */
export function BookCover({ book, size = 'md' }: BookCoverProps) {
  const dim = DIMENSIONS[size];
  const { primary, secondary, accent, badgeText } = book.coverPalette;
  const localCover = COVER_IMAGES[book.id];
  const [remoteFailed, setRemoteFailed] = useState(false);

  const imageSource = localCover
    ? localCover
    : book.coverUrl && !remoteFailed
    ? { uri: book.coverUrl }
    : null;

  return (
    <View
      style={[
        styles.cover,
        {
          width: dim.width,
          height: dim.height,
          backgroundColor: imageSource ? APP_COLORS.surfaceMuted : primary,
        },
      ]}
    >
      {imageSource ? (
        <Image
          source={imageSource}
          style={{ width: dim.width, height: dim.height }}
          resizeMode="contain"
          onError={() => setRemoteFailed(true)}
        />
      ) : (
        <View style={styles.fallbackInner}>
          <View style={[styles.fallbackSpine, { backgroundColor: secondary }]} />
          <View style={styles.fallbackContent}>
            <View style={[styles.fallbackBar, { backgroundColor: accent }]} />
            <Text
              style={[styles.fallbackTitle, { color: badgeText, fontSize: dim.titleSize }]}
              numberOfLines={3}
            >
              {book.title}
            </Text>
            <Text
              style={[styles.fallbackAuthor, { color: badgeText, fontSize: dim.authorSize }]}
              numberOfLines={2}
            >
              {book.author}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    borderRadius: 10,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1E1E24',
    shadowOpacity: 0.16,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.08)',
  },
  fallbackInner: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
  },
  fallbackSpine: {
    width: 6,
    height: '100%',
  },
  fallbackContent: {
    flex: 1,
    padding: 10,
    justifyContent: 'space-between',
  },
  fallbackBar: {
    width: 22,
    height: 3,
    borderRadius: 2,
  },
  fallbackTitle: {
    fontWeight: '800',
  },
  fallbackAuthor: {
    opacity: 0.85,
    fontWeight: '600',
  },
});
