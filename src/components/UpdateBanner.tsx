import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Updates from 'expo-updates';
import { Ionicons } from '@expo/vector-icons';
import { APP_COLORS } from '../theme/tokens';

/**
 * Displays a one-tap OTA update banner inside installed APKs when an EAS Update
 * is available or ready to reload.
 */
export function UpdateBanner() {
  const {
    isUpdateAvailable,
    isUpdatePending,
    isDownloading,
  } = Updates.useUpdates();

  if (!isUpdateAvailable && !isUpdatePending) {
    return null;
  }

  const handleAction = () => {
    if (isUpdatePending) {
      void Updates.reloadAsync();
    } else if (isUpdateAvailable && !isDownloading) {
      void Updates.fetchUpdateAsync();
    }
  };

  return (
    <View style={styles.banner}>
      <Ionicons name="sparkles" size={16} color="#FFFFFF" />
      <Text style={styles.text} numberOfLines={1}>
        {isUpdatePending
          ? 'Update ready to apply'
          : isDownloading
          ? 'Downloading latest update...'
          : 'New NovelCut update available'}
      </Text>
      <Pressable
        onPress={handleAction}
        disabled={isDownloading}
        style={styles.btn}
      >
        {isDownloading ? (
          <ActivityIndicator size="small" color={APP_COLORS.ink} />
        ) : (
          <Text style={styles.btnText}>
            {isUpdatePending ? 'Reload Now' : 'Update'}
          </Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: APP_COLORS.sageDark,
    paddingHorizontal: 14,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  text: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  btn: {
    backgroundColor: APP_COLORS.gold,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    minWidth: 72,
    alignItems: 'center',
  },
  btnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1E1E24',
  },
});
