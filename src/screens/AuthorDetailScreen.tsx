import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { FadeSlideIn } from '../components/AnimatedFadeSlide';
import { AuthorAvatar } from '../components/AuthorAvatar';
import { BookRowCard } from '../components/BookRowCard';
import { useLibrary } from '../context/LibraryContext';
import { ALL_ITEMS } from '../data/books';
import type { RootStackParamList } from '../navigation/types';
import { fetchAuthorProfile } from '../services/bookSearchApi';
import { fetchMangakaProfile } from '../services/mangaApi';
import { APP_COLORS } from '../theme/tokens';
import type { AuthorSummary, Book } from '../types/book';

type AuthorNavProp = NativeStackNavigationProp<RootStackParamList, 'AuthorDetail'>;

export function AuthorDetailScreen() {
  const navigation = useNavigation<AuthorNavProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'AuthorDetail'>>();
  const { authorName, authorKey, malAuthorId, authorImageUrl } = route.params;
  const { progressMap, savedBookIds, cacheBook, toggleSavedBook } = useLibrary();

  const [profile, setProfile] = useState<AuthorSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loader = malAuthorId
      ? fetchMangakaProfile(authorName, malAuthorId, ALL_ITEMS)
      : fetchAuthorProfile(authorName, authorKey, ALL_ITEMS);

    loader
      .then((res) => {
        if (active) setProfile(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authorName, authorKey, malAuthorId]);

  const openBook = (book: Book) => {
    if (book.source && book.source !== 'curated') {
      cacheBook(book);
    }
    navigation.navigate('BookDetail', { bookId: book.id });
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
        <Text style={styles.topTitle}>
          {malAuthorId ? 'Mangaka Profile' : 'Author Profile'}
        </Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <FadeSlideIn delay={0} style={styles.profileCard}>
          <AuthorAvatar
            name={authorName}
            authorKey={authorKey}
            imageUrl={profile?.imageUrl ?? authorImageUrl}
            size={88}
          />
          <Text style={styles.name}>{authorName}</Text>
          {profile?.birthYear ? (
            <Text style={styles.dates}>{profile.birthYear}</Text>
          ) : null}

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{profile?.books.length ?? 1}</Text>
              <Text style={styles.statLabel}>Previous Works</Text>
            </View>
            {profile?.workCount ? (
              <View style={styles.statBox}>
                <Text style={styles.statVal}>{profile.workCount}</Text>
                <Text style={styles.statLabel}>Works Indexed</Text>
              </View>
            ) : null}
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={70} style={styles.section}>
          <Text style={styles.sectionTitle}>Biography</Text>
          {loading ? (
            <ActivityIndicator color={APP_COLORS.accent} style={{ marginTop: 8 }} />
          ) : (
            <Text style={styles.bio}>{profile?.bio}</Text>
          )}
        </FadeSlideIn>

        <FadeSlideIn delay={130} style={styles.section}>
          <Text style={styles.sectionTitle}>
            Previous Works & Books ({profile?.books.length ?? 0})
          </Text>
          <View style={styles.listGap}>
            {(profile?.books ?? []).map((book) => (
              <BookRowCard
                key={book.id}
                book={book}
                progress={progressMap[book.id]}
                isSaved={savedBookIds.includes(book.id)}
                onPress={() => openBook(book)}
                onToggleSave={() => toggleSavedBook(book.id, book)}
              />
            ))}
          </View>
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
  profileCard: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontSize: 22,
    fontWeight: '900',
    color: APP_COLORS.ink,
    textAlign: 'center',
    marginTop: 4,
  },
  dates: {
    fontSize: 13,
    color: APP_COLORS.inkMuted,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
  },
  statBox: {
    alignItems: 'center',
    backgroundColor: APP_COLORS.bg,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 12,
  },
  statVal: {
    fontSize: 16,
    fontWeight: '800',
    color: APP_COLORS.accent,
  },
  statLabel: {
    fontSize: 11,
    color: APP_COLORS.inkMuted,
    fontWeight: '600',
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: APP_COLORS.ink,
  },
  bio: {
    fontSize: 14,
    lineHeight: 21,
    color: APP_COLORS.inkMuted,
  },
  listGap: {
    gap: 10,
  },
});
