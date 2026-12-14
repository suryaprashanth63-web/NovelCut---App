import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { APP_COLORS } from '../theme/tokens';

interface NovelCutLogoProps {
  size?: number;
  showWordmark?: boolean;
  darkBackground?: boolean;
}

const APP_ICON = require('../../assets/icon.png');

/**
 * Displays the meaningful NovelCut emblem (open book page transforming into a cinema film frame)
 * optionally paired with the two-tone NovelCut wordmark.
 */
export function NovelCutLogo({
  size = 38,
  showWordmark = true,
  darkBackground = false,
}: NovelCutLogoProps) {
  return (
    <View style={styles.row}>
      <View
        style={[
          styles.badge,
          {
            width: size,
            height: size,
            borderRadius: Math.round(size * 0.28),
          },
        ]}
      >
        <Image
          source={APP_ICON}
          style={{ width: size, height: size, borderRadius: Math.round(size * 0.28) }}
          resizeMode="cover"
        />
      </View>

      {showWordmark ? (
        <View>
          <Text
            style={[
              styles.wordmark,
              {
                fontSize: Math.round(size * 0.56),
                color: darkBackground ? '#FFFFFF' : APP_COLORS.ink,
              },
            ]}
          >
            Novel<Text style={styles.wordmarkAccent}>Cut</Text>
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  badge: {
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  wordmark: {
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  wordmarkAccent: {
    color: APP_COLORS.accent,
  },
});
