import React, { useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FadeSlideIn, ScalePressable } from '../components/AnimatedFadeSlide';
import { BookCover } from '../components/BookCover';
import { NovelCutLogo } from '../components/NovelCutLogo';
import { useLibrary } from '../context/LibraryContext';
import { BOOKS } from '../data/books';
import type { RootStackParamList } from '../navigation/types';
import { APP_COLORS } from '../theme/tokens';

type WelcomeNavProp = NativeStackNavigationProp<RootStackParamList, 'Welcome'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const FONT_SERIF = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia',
});

export function WelcomeScreen() {
  const navigation = useNavigation<WelcomeNavProp>();
  const { markWelcomeSeen } = useLibrary();

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [scrollX] = useState(() => new Animated.Value(0));
  const [activeSlide, setActiveSlide] = useState(0);

  const showcaseBooks = BOOKS.slice(0, 3);

  const finishOnboarding = () => {
    markWelcomeSeen();
    navigation.replace('MainTabs');
  };

  const goToSlide = (idx: number) => {
    scrollRef.current?.scrollTo({ x: idx * SCREEN_WIDTH, animated: true });
    setActiveSlide(idx);
  };

  const dot1Width = scrollX.interpolate({
    inputRange: [0, SCREEN_WIDTH],
    outputRange: [26, 8],
    extrapolate: 'clamp',
  });
  const dot2Width = scrollX.interpolate({
    inputRange: [0, SCREEN_WIDTH],
    outputRange: [8, 26],
    extrapolate: 'clamp',
  });

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor:
            activeSlide === 0 ? APP_COLORS.sage : APP_COLORS.cinemaDark,
        },
      ]}
    >
      <StatusBar style="light" />
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <NovelCutLogo size={34} showWordmark darkBackground />
          <Pressable onPress={finishOnboarding} hitSlop={10} style={styles.skipBtn}>
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </View>

        {/* Swipeable 2-Slide Intro */}
        <Animated.ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            {
              useNativeDriver: false,
              listener: (e: { nativeEvent: { contentOffset: { x: number } } }) => {
                const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
                if (idx !== activeSlide) setActiveSlide(idx);
              },
            }
          )}
        >
          {/* Slide 1: Sage Green Editorial Community Intro */}
          <View style={[styles.slide, { width: SCREEN_WIDTH }]}>
            <FadeSlideIn delay={60} style={styles.slideCenter}>
              <Text style={styles.communityTag}>READING COMMUNITY</Text>

              <View style={styles.fanRow}>
                {showcaseBooks.map((book, index) => (
                  <View
                    key={book.id}
                    style={[
                      styles.fanItem,
                      index === 0 && styles.fanLeft,
                      index === 1 && styles.fanCenter,
                      index === 2 && styles.fanRight,
                    ]}
                  >
                    <BookCover book={book} size="md" />
                  </View>
                ))}
              </View>

              <Text style={styles.slideHeading}>
                Books Behind Iconic Films—Curated in One Place.
              </Text>
              <Text style={styles.slideBody}>
                Explore real published books, search any title worldwide, discover its original author, and see where to read it.
              </Text>
            </FadeSlideIn>

            <View style={styles.slideActionWrap}>
              <ScalePressable
                onPress={() => goToSlide(1)}
                style={styles.sageNextBtn}
              >
                <Text style={styles.sageNextText}>Continue</Text>
                <Ionicons name="arrow-forward" size={17} color="#1E1E24" />
              </ScalePressable>
            </View>
          </View>

          {/* Slide 2: Warm Literary Quote + Start Reading CTA */}
          <View style={[styles.slide, { width: SCREEN_WIDTH }]}>
            <View style={styles.slideCenter}>
              <View style={styles.quoteCard}>
                <Ionicons name="sparkles" size={22} color={APP_COLORS.accent} />
                <Text style={styles.quoteText}>
                  “Reading Is A Conversation. All Books Talk, But A Good Book Listens As Well.”
                </Text>
              </View>

              <View style={styles.featureList}>
                <View style={styles.featurePill}>
                  <Ionicons name="search" size={16} color={APP_COLORS.accent} />
                  <Text style={styles.featurePillText}>
                    Search any book with real covers & author bios
                  </Text>
                </View>
                <View style={styles.featurePill}>
                  <Ionicons name="compass-outline" size={16} color={APP_COLORS.accent} />
                  <Text style={styles.featurePillText}>
                    Direct links to platforms where you can read it
                  </Text>
                </View>
                <View style={styles.featurePill}>
                  <Ionicons name="book-outline" size={16} color={APP_COLORS.accent} />
                  <Text style={styles.featurePillText}>
                    Distraction-free Paper, Sepia & Night reader
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.slideActionWrap}>
              <ScalePressable onPress={finishOnboarding} style={styles.amberBtn}>
                <Text style={styles.amberBtnText}>Start Reading</Text>
              </ScalePressable>
            </View>
          </View>
        </Animated.ScrollView>

        {/* Animated Page Indicator Dots */}
        <View style={styles.dotsRow}>
          <Pressable onPress={() => goToSlide(0)}>
            <Animated.View
              style={[
                styles.dot,
                {
                  width: dot1Width,
                  backgroundColor:
                    activeSlide === 0 ? '#FFFFFF' : 'rgba(255,255,255,0.35)',
                },
              ]}
            />
          </Pressable>
          <Pressable onPress={() => goToSlide(1)}>
            <Animated.View
              style={[
                styles.dot,
                {
                  width: dot2Width,
                  backgroundColor:
                    activeSlide === 1 ? APP_COLORS.accent : 'rgba(255,255,255,0.35)',
                },
              ]}
            />
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  topBar: {
    paddingHorizontal: 22,
    paddingTop: 8,
    paddingBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skipBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  skipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  slide: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  slideCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
  },
  communityTag: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.6,
    color: 'rgba(255,255,255,0.88)',
  },
  fanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 196,
  },
  fanItem: {
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
  },
  fanLeft: {
    transform: [{ rotate: '-8deg' }, { translateX: 18 }, { scale: 0.9 }],
    opacity: 0.88,
  },
  fanCenter: {
    zIndex: 3,
    transform: [{ translateY: -8 }, { scale: 1.05 }],
  },
  fanRight: {
    transform: [{ rotate: '8deg' }, { translateX: -18 }, { scale: 0.9 }],
    opacity: 0.88,
  },
  slideHeading: {
    fontSize: 25,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 31,
    letterSpacing: -0.4,
  },
  slideBody: {
    fontSize: 14.5,
    lineHeight: 21,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    maxWidth: 320,
  },
  quoteCard: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(196, 137, 59, 0.35)',
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    gap: 12,
  },
  quoteText: {
    fontSize: 20,
    lineHeight: 29,
    fontFamily: FONT_SERIF,
    fontWeight: '600',
    color: '#FAF6EE',
    textAlign: 'center',
  },
  featureList: {
    width: '100%',
    gap: 10,
  },
  featurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  featurePillText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#EDE7DC',
  },
  slideActionWrap: {
    paddingBottom: 6,
  },
  sageNextBtn: {
    backgroundColor: '#FAF6EE',
    borderRadius: 28,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sageNextText: {
    fontSize: 15.5,
    fontWeight: '800',
    color: '#1E1E24',
  },
  amberBtn: {
    backgroundColor: APP_COLORS.accent,
    borderRadius: 28,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: APP_COLORS.accent,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  amberBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 14,
  },
  dot: {
    height: 7,
    borderRadius: 4,
  },
});
