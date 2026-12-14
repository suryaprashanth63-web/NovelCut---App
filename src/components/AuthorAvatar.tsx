import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import { APP_COLORS } from '../theme/tokens';
import { resolveWikipediaPortrait } from '../utils/authorImages';

const LOCAL_AUTHOR_PORTRAITS: Record<string, ImageSourcePropType> = {
  'jordan belfort': require('../../assets/authors/jordan-belfort.png'),
};

interface AuthorAvatarProps {
  name: string;
  authorKey?: string;
  imageUrl?: string;
  size?: number;
}

/**
 * Displays the author's or mangaka's real portrait photo (bundled portrait, direct URL,
 * Open Library, or Wikipedia fallback), falling back to initials only if unavailable.
 */
export function AuthorAvatar({
  name,
  authorKey,
  imageUrl,
  size = 36,
}: AuthorAvatarProps) {
  const localSource = LOCAL_AUTHOR_PORTRAITS[name.trim().toLowerCase()];

  const primaryUri =
    imageUrl ??
    (authorKey
      ? `https://covers.openlibrary.org/a/olid/${authorKey}-M.jpg?default=false`
      : undefined);

  const [failedUri, setFailedUri] = useState<string | null>(null);
  const [wikiEntry, setWikiEntry] = useState<{ name: string; url: string } | null>(
    null
  );

  const primaryFailed = Boolean(primaryUri && failedUri === primaryUri);
  const wikiUri = wikiEntry?.name === name ? wikiEntry.url : null;
  const wikiFailed = Boolean(wikiUri && failedUri === wikiUri);

  useEffect(() => {
    if (localSource || (primaryUri && !primaryFailed)) return;
    let active = true;
    resolveWikipediaPortrait(name).then((url) => {
      if (active && url) {
        setWikiEntry({ name, url });
      }
    });
    return () => {
      active = false;
    };
  }, [name, localSource, primaryUri, primaryFailed]);

  const activeUri = localSource
    ? undefined
    : primaryUri && !primaryFailed
    ? primaryUri
    : wikiUri && !wikiFailed
    ? wikiUri
    : undefined;

  const initials = name
    .replace(/,/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <View
      style={[
        styles.wrap,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
    >
      {localSource ? (
        <Image
          source={localSource}
          style={{ width: size, height: size, borderRadius: size / 2 }}
          resizeMode="cover"
        />
      ) : activeUri ? (
        <Image
          source={{ uri: activeUri }}
          style={{ width: size, height: size, borderRadius: size / 2 }}
          resizeMode="cover"
          onError={() => setFailedUri(activeUri)}
        />
      ) : (
        <Text style={[styles.initials, { fontSize: Math.round(size * 0.36) }]}>
          {initials || 'A'}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: APP_COLORS.sage,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
  },
  initials: {
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
