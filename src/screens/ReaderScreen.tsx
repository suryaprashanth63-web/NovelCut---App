import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useLibrary } from '../context/LibraryContext';
import type { RootStackParamList } from '../navigation/types';
import { READER_THEMES } from '../theme/tokens';
import type { HighlightColor, ReaderTheme } from '../types/book';
import { computeBookProgressPercent } from '../utils/catalog';

const HIGHLIGHT_COLORS: Record<
  HighlightColor,
  { label: string; bg: string; border: string; swatch: string }
> = {
  amber: {
    label: 'Amber',
    bg: 'rgba(226, 164, 59, 0.24)',
    border: '#C4893B',
    swatch: '#E2A43B',
  },
  sage: {
    label: 'Sage',
    bg: 'rgba(75, 100, 85, 0.22)',
    border: '#4B6455',
    swatch: '#4B6455',
  },
  rose: {
    label: 'Rose',
    bg: 'rgba(196, 85, 92, 0.2)',
    border: '#C4555C',
    swatch: '#C4555C',
  },
};

type ReaderNavProp = NativeStackNavigationProp<RootStackParamList, 'Reader'>;

const FONT_SERIF = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia',
});

const LINE_HEIGHT_PRESETS = [
  { label: 'Compact', value: 1.45 },
  { label: 'Balanced', value: 1.65 },
  { label: 'Airy', value: 1.85 },
];

export function ReaderScreen() {
  const navigation = useNavigation<ReaderNavProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'Reader'>>();
  const {
    progressMap,
    bookmarks,
    highlights,
    readerSettings,
    resolveBook,
    updateProgress,
    toggleChapterBookmark,
    saveHighlight,
    removeHighlight,
    updateReaderSettings,
  } = useLibrary();

  const book = resolveBook(route.params.bookId);
  const initialIndex = useMemo(() => {
    if (!book) return 0;
    const requested =
      route.params.chapterIndex ?? progressMap[book.id]?.chapterIndex ?? 0;
    return Math.max(0, Math.min(requested, book.chapters.length - 1));
  }, [book, route.params.chapterIndex, progressMap]);

  const [chapterIndex, setChapterIndex] = useState(initialIndex);
  const [chromeVisible, setChromeVisible] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const [highlightMode, setHighlightMode] = useState(false);
  const [editingParagraph, setEditingParagraph] = useState<{
    index: number;
    text: string;
  } | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [selectedColor, setSelectedColor] = useState<HighlightColor>('amber');
  const [scrollRatio, setScrollRatio] = useState(() => {
    if (!book) return 0;
    const saved = progressMap[book.id];
    return saved && saved.chapterIndex === initialIndex ? saved.scrollRatio : 0;
  });

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const restoredForChapterRef = useRef<number | null>(null);
  const viewportHeightRef = useRef(0);
  const contentHeightRef = useRef(0);
  const lastSavedAtRef = useRef(0);

  const theme = READER_THEMES[readerSettings.theme];

  const chapter = book?.chapters[chapterIndex];
  const isChapterBookmarked = useMemo(() => {
    if (!book) return false;
    return bookmarks.some(
      (b) => b.bookId === book.id && b.chapterIndex === chapterIndex
    );
  }, [bookmarks, book, chapterIndex]);

  const chapterHighlights = useMemo(() => {
    if (!book) return new Map<number, (typeof highlights)[number]>();
    const map = new Map<number, (typeof highlights)[number]>();
    for (const h of highlights) {
      if (h.bookId === book.id && h.chapterIndex === chapterIndex) {
        map.set(h.paragraphIndex, h);
      }
    }
    return map;
  }, [highlights, book, chapterIndex]);

  const openHighlightModal = (idx: number, text: string) => {
    const existing = chapterHighlights.get(idx);
    setSelectedColor(existing?.color ?? 'amber');
    setNoteInput(existing?.note ?? '');
    setEditingParagraph({ index: idx, text });
  };

  const overallPercent = useMemo(() => {
    if (!book) return 0;
    return computeBookProgressPercent(
      chapterIndex,
      book.chapters.length,
      scrollRatio
    );
  }, [book, chapterIndex, scrollRatio]);

  const saveProgressNow = useCallback(
    (idx: number, ratio: number) => {
      if (!book) return;
      updateProgress({
        bookId: book.id,
        chapterIndex: idx,
        scrollRatio: ratio,
        percentComplete: computeBookProgressPercent(
          idx,
          book.chapters.length,
          ratio
        ),
        updatedAt: Date.now(),
      });
    },
    [book, updateProgress]
  );

  // Record initial open in progress storage without synchronous setState
  useEffect(() => {
    if (!book) return;
    const saved = progressMap[book.id];
    const initialRatio =
      saved && saved.chapterIndex === chapterIndex ? saved.scrollRatio : 0;
    saveProgressNow(chapterIndex, initialRatio);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book?.id]);

  const maybeRestoreScroll = useCallback(() => {
    if (!book) return;
    if (restoredForChapterRef.current === chapterIndex) return;
    const saved = progressMap[book.id];
    if (!saved || saved.chapterIndex !== chapterIndex || saved.scrollRatio <= 0.02) {
      restoredForChapterRef.current = chapterIndex;
      return;
    }
    const maxOffset = contentHeightRef.current - viewportHeightRef.current;
    if (maxOffset > 20) {
      restoredForChapterRef.current = chapterIndex;
      scrollRef.current?.scrollTo({
        y: maxOffset * saved.scrollRatio,
        animated: false,
      });
    }
  }, [book, chapterIndex, progressMap]);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    const maxScroll = Math.max(1, contentSize.height - layoutMeasurement.height);
    const ratio = Math.max(0, Math.min(1, contentOffset.y / maxScroll));
    setScrollRatio(ratio);

    const now = Date.now();
    if (now - lastSavedAtRef.current > 800) {
      lastSavedAtRef.current = now;
      saveProgressNow(chapterIndex, ratio);
    }
  };

  const goToChapter = (nextIndex: number) => {
    if (!book) return;
    const clamped = Math.max(0, Math.min(nextIndex, book.chapters.length - 1));
    const saved = progressMap[book.id];
    const nextRatio =
      saved && saved.chapterIndex === clamped ? saved.scrollRatio : 0;
    saveProgressNow(clamped, nextRatio);
    restoredForChapterRef.current = null;
    setScrollRatio(nextRatio);
    setChapterIndex(clamped);
    setTocOpen(false);
    if (!saved || saved.chapterIndex !== clamped) {
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    }
  };

  const adjustFontSize = (delta: number) => {
    const next = Math.max(14, Math.min(26, readerSettings.fontSize + delta));
    updateReaderSettings({ fontSize: next });
  };

  if (!book || !chapter) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
        <View style={styles.emptyWrap}>
          <Text style={[styles.emptyText, { color: theme.text }]}>
            Chapter unavailable.
          </Text>
          <Pressable onPress={() => navigation.goBack()} style={styles.backBtnPlain}>
            <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Return</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.background }]}
      edges={['top', 'bottom']}
    >
      <StatusBar style={theme.statusBarStyle} />

      {/* Top Distraction-Free Header */}
      {chromeVisible ? (
        <View
          style={[
            styles.topBar,
            { backgroundColor: theme.surface, borderBottomColor: theme.border },
          ]}
        >
          <Pressable
            onPress={() => {
              saveProgressNow(chapterIndex, scrollRatio);
              navigation.goBack();
            }}
            hitSlop={10}
            style={styles.topIconBtn}
            accessibilityLabel="Close reader"
          >
            <Ionicons name="arrow-back" size={21} color={theme.text} />
          </Pressable>

          <Pressable
            onPress={() => setTocOpen(true)}
            style={styles.titleCenter}
          >
            <Text style={[styles.headerBook, { color: theme.mutedText }]} numberOfLines={1}>
              {book.title}
            </Text>
            <Text style={[styles.headerChapter, { color: theme.text }]} numberOfLines={1}>
              {chapter.title} ▾
            </Text>
          </Pressable>

          <View style={styles.topActions}>
            <Pressable
              onPress={() => setHighlightMode((v) => !v)}
              hitSlop={8}
              style={[
                styles.topIconBtn,
                highlightMode && {
                  backgroundColor: theme.accent,
                  borderRadius: 10,
                },
              ]}
              accessibilityLabel="Toggle highlight mode"
            >
              <Ionicons
                name="color-wand-outline"
                size={18}
                color={highlightMode ? '#FFFFFF' : theme.text}
              />
            </Pressable>
            <Pressable
              onPress={() =>
                toggleChapterBookmark({
                  bookId: book.id,
                  chapterIndex,
                  chapterTitle: chapter.title,
                  snippet: chapter.paragraphs[0] ?? book.synopsis,
                })
              }
              hitSlop={8}
              style={styles.topIconBtn}
              accessibilityLabel="Bookmark chapter"
            >
              <Ionicons
                name={isChapterBookmarked ? 'bookmark' : 'bookmark-outline'}
                size={20}
                color={isChapterBookmarked ? theme.accent : theme.text}
              />
            </Pressable>
            <Pressable
              onPress={() => setSettingsOpen(true)}
              hitSlop={8}
              style={styles.topIconBtn}
              accessibilityLabel="Reader theme and font settings"
            >
              <Text style={[styles.aaLabel, { color: theme.text }]}>Aa</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {/* Main Prose ScrollView */}
      <ScrollView
        ref={scrollRef}
        style={styles.proseScroll}
        contentContainerStyle={styles.proseContainer}
        onScroll={handleScroll}
        scrollEventThrottle={120}
        onLayout={(e) => {
          viewportHeightRef.current = e.nativeEvent.layout.height;
          maybeRestoreScroll();
        }}
        onContentSizeChange={(_, h) => {
          contentHeightRef.current = h;
          maybeRestoreScroll();
        }}
      >
        <Pressable
          onPress={() => setChromeVisible((v) => !v)}
          style={styles.proseTapArea}
        >
          <Text style={[styles.chapterEyebrow, { color: theme.accent }]}>
            CHAPTER {chapterIndex + 1} OF {book.chapters.length}
          </Text>
          <Text style={[styles.chapterHeading, { color: theme.text }]}>
            {chapter.title}
          </Text>
          <View style={[styles.headingRule, { backgroundColor: theme.border }]} />

          {highlightMode ? (
            <View
              style={[
                styles.highlightHintBar,
                { backgroundColor: theme.surface, borderColor: theme.accent },
              ]}
            >
              <Ionicons name="color-wand" size={14} color={theme.accent} />
              <Text style={[styles.highlightHintText, { color: theme.text }]}>
                Highlight mode on — tap any paragraph to highlight or add a note
              </Text>
            </View>
          ) : null}

          {chapter.paragraphs.map((paragraph, idx) => {
            const hl = chapterHighlights.get(idx);
            const hlStyle = hl ? HIGHLIGHT_COLORS[hl.color] : null;
            return (
              <Pressable
                key={`${chapter.id}-p-${idx}`}
                onLongPress={() => openHighlightModal(idx, paragraph)}
                onPress={() => {
                  if (highlightMode) {
                    openHighlightModal(idx, paragraph);
                  } else {
                    setChromeVisible((v) => !v);
                  }
                }}
                style={
                  hlStyle
                    ? [
                        styles.highlightedBox,
                        {
                          backgroundColor: hlStyle.bg,
                          borderLeftColor: hlStyle.border,
                        },
                      ]
                    : undefined
                }
              >
                <Text
                  style={[
                    styles.paragraph,
                    {
                      color: theme.text,
                      fontSize: readerSettings.fontSize,
                      lineHeight: Math.round(
                        readerSettings.fontSize * readerSettings.lineHeightMultiplier
                      ),
                    },
                  ]}
                >
                  {paragraph}
                </Text>
                {hl?.note ? (
                  <View style={styles.noteChip}>
                    <Ionicons name="chatbubble-outline" size={11} color={theme.accent} />
                    <Text style={[styles.noteChipText, { color: theme.mutedText }]}>
                      {hl.note}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}

          {/* End-of-chapter Navigation */}
          <View style={[styles.endChapterBox, { borderTopColor: theme.border }]}>
            {chapterIndex < book.chapters.length - 1 ? (
              <Pressable
                onPress={() => goToChapter(chapterIndex + 1)}
                style={[styles.nextChapterBtn, { backgroundColor: theme.accent }]}
              >
                <Text style={styles.nextChapterBtnText}>
                  Next: {book.chapters[chapterIndex + 1].title}
                </Text>
                <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
              </Pressable>
            ) : (
              <View style={styles.finishedBox}>
                <Ionicons name="checkmark-circle" size={26} color={theme.accent} />
                <Text style={[styles.finishedTitle, { color: theme.text }]}>
                  {book.availability === 'full'
                    ? 'You reached the end of the book!'
                    : 'End of Curated Preview'}
                </Text>
                <Text style={[styles.finishedSub, { color: theme.mutedText }]}>
                  {book.movie
                    ? `Movie adaptation: ${book.movie.title} (${book.movie.releaseYear}), directed by ${book.movie.director}.`
                    : book.anime
                    ? `Anime adaptation: ${book.anime.title} (${book.anime.releaseYear}) · ${book.anime.studio}.`
                    : `By ${book.author}${book.bookYear > 0 ? ` · ${book.bookYear}` : ''}`}
                </Text>
              </View>
            )}
          </View>
        </Pressable>
      </ScrollView>

      {/* Bottom Progress & Chapter Bar */}
      {chromeVisible ? (
        <View
          style={[
            styles.bottomBar,
            { backgroundColor: theme.surface, borderTopColor: theme.border },
          ]}
        >
          <View style={styles.progressHeader}>
            <Text style={[styles.progressMeta, { color: theme.mutedText }]}>
              Book progress · {overallPercent}%
            </Text>
            <Text style={[styles.progressMeta, { color: theme.mutedText }]}>
              Tap page to hide controls
            </Text>
          </View>
          <View style={[styles.progressTrack, { backgroundColor: theme.border }]}>
            <View
              style={[
                styles.progressFill,
                { width: `${overallPercent}%`, backgroundColor: theme.accent },
              ]}
            />
          </View>

          <View style={styles.chapterNavRow}>
            <Pressable
              disabled={chapterIndex === 0}
              onPress={() => goToChapter(chapterIndex - 1)}
              style={[
                styles.navBtn,
                { opacity: chapterIndex === 0 ? 0.35 : 1 },
              ]}
            >
              <Ionicons name="chevron-back" size={16} color={theme.text} />
              <Text style={[styles.navBtnText, { color: theme.text }]}>Prev</Text>
            </Pressable>

            <Pressable onPress={() => setTocOpen(true)} style={styles.tocPill}>
              <Ionicons name="list" size={15} color={theme.text} />
              <Text style={[styles.tocPillText, { color: theme.text }]}>
                {chapterIndex + 1} / {book.chapters.length}
              </Text>
            </Pressable>

            <Pressable
              disabled={chapterIndex >= book.chapters.length - 1}
              onPress={() => goToChapter(chapterIndex + 1)}
              style={[
                styles.navBtn,
                { opacity: chapterIndex >= book.chapters.length - 1 ? 0.35 : 1 },
              ]}
            >
              <Text style={[styles.navBtnText, { color: theme.text }]}>Next</Text>
              <Ionicons name="chevron-forward" size={16} color={theme.text} />
            </Pressable>
          </View>
        </View>
      ) : (
        <View
          style={[
            styles.minimalProgressBar,
            { backgroundColor: theme.border },
          ]}
        >
          <View
            style={[
              styles.minimalProgressFill,
              { width: `${overallPercent}%`, backgroundColor: theme.accent },
            ]}
          />
        </View>
      )}

      {/* Theme & Typography Settings Modal */}
      <Modal
        visible={settingsOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setSettingsOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setSettingsOpen(false)}
        >
          <Pressable
            onPress={() => undefined}
            style={[styles.sheet, { backgroundColor: theme.surface }]}
          >
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: theme.text }]}>
                Reading Appearance
              </Text>
              <Pressable onPress={() => setSettingsOpen(false)}>
                <Ionicons name="close" size={22} color={theme.text} />
              </Pressable>
            </View>

            {/* Theme Swatches */}
            <Text style={[styles.settingLabel, { color: theme.mutedText }]}>
              THEME
            </Text>
            <View style={styles.themeRow}>
              {(['light', 'sepia', 'dark'] as ReaderTheme[]).map((mode) => {
                const palette = READER_THEMES[mode];
                const selected = readerSettings.theme === mode;
                return (
                  <Pressable
                    key={mode}
                    onPress={() => updateReaderSettings({ theme: mode })}
                    style={[
                      styles.themeOption,
                      {
                        backgroundColor: palette.background,
                        borderColor: selected ? theme.accent : palette.border,
                        borderWidth: selected ? 2.5 : 1,
                      },
                    ]}
                  >
                    <Text style={[styles.themeSample, { color: palette.text }]}>
                      Aa
                    </Text>
                    <Text style={[styles.themeName, { color: palette.text }]}>
                      {palette.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Font Size */}
            <Text style={[styles.settingLabel, { color: theme.mutedText }]}>
              TEXT SIZE ({readerSettings.fontSize}pt)
            </Text>
            <View style={styles.stepperRow}>
              <Pressable
                onPress={() => adjustFontSize(-1)}
                style={[styles.stepperBtn, { borderColor: theme.border }]}
              >
                <Text style={[styles.stepperBtnText, { color: theme.text }]}>
                  A−
                </Text>
              </Pressable>
              <View style={styles.fontPreviewBox}>
                <Text
                  style={{
                    color: theme.text,
                    fontSize: readerSettings.fontSize,
                    fontFamily: FONT_SERIF,
                  }}
                >
                  Sample text
                </Text>
              </View>
              <Pressable
                onPress={() => adjustFontSize(1)}
                style={[styles.stepperBtn, { borderColor: theme.border }]}
              >
                <Text style={[styles.stepperBtnText, { color: theme.text }]}>
                  A+
                </Text>
              </Pressable>
            </View>

            {/* Line Spacing */}
            <Text style={[styles.settingLabel, { color: theme.mutedText }]}>
              LINE SPACING
            </Text>
            <View style={styles.spacingRow}>
              {LINE_HEIGHT_PRESETS.map((preset) => {
                const active =
                  Math.abs(readerSettings.lineHeightMultiplier - preset.value) < 0.05;
                return (
                  <Pressable
                    key={preset.label}
                    onPress={() =>
                      updateReaderSettings({ lineHeightMultiplier: preset.value })
                    }
                    style={[
                      styles.spacingBtn,
                      {
                        borderColor: active ? theme.accent : theme.border,
                        backgroundColor: active ? theme.accent : 'transparent',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.spacingText,
                        { color: active ? '#FFFFFF' : theme.text },
                      ]}
                    >
                      {preset.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Table of Contents Modal */}
      <Modal
        visible={tocOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setTocOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setTocOpen(false)}
        >
          <Pressable
            onPress={() => undefined}
            style={[styles.tocSheet, { backgroundColor: theme.surface }]}
          >
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: theme.text }]}>
                Chapters ({book.chapters.length})
              </Text>
              <Pressable onPress={() => setTocOpen(false)}>
                <Ionicons name="close" size={22} color={theme.text} />
              </Pressable>
            </View>
            <ScrollView style={styles.tocList}>
              {book.chapters.map((item, idx) => {
                const active = idx === chapterIndex;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => goToChapter(idx)}
                    style={[
                      styles.tocItem,
                      { borderBottomColor: theme.border },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tocIndex,
                        { color: active ? theme.accent : theme.mutedText },
                      ]}
                    >
                      {idx + 1}
                    </Text>
                    <Text
                      style={[
                        styles.tocItemText,
                        {
                          color: active ? theme.accent : theme.text,
                          fontWeight: active ? '800' : '500',
                        },
                      ]}
                    >
                      {item.title}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Highlight & Personal Note Modal */}
      <Modal
        visible={editingParagraph !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setEditingParagraph(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setEditingParagraph(null)}
        >
          <Pressable
            onPress={() => undefined}
            style={[styles.sheet, { backgroundColor: theme.surface }]}
          >
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: theme.text }]}>
                Highlight & Note
              </Text>
              <Pressable onPress={() => setEditingParagraph(null)}>
                <Ionicons name="close" size={22} color={theme.text} />
              </Pressable>
            </View>

            {editingParagraph ? (
              <Text
                style={[styles.hlPreview, { color: theme.mutedText }]}
                numberOfLines={3}
              >
                “{editingParagraph.text}”
              </Text>
            ) : null}

            <Text style={[styles.settingLabel, { color: theme.mutedText }]}>
              HIGHLIGHT COLOR
            </Text>
            <View style={styles.hlColorsRow}>
              {(['amber', 'sage', 'rose'] as HighlightColor[]).map((colorKey) => {
                const cfg = HIGHLIGHT_COLORS[colorKey];
                const active = selectedColor === colorKey;
                return (
                  <Pressable
                    key={colorKey}
                    onPress={() => setSelectedColor(colorKey)}
                    style={[
                      styles.hlColorBtn,
                      {
                        borderColor: active ? cfg.swatch : theme.border,
                        borderWidth: active ? 2 : 1,
                        backgroundColor: cfg.bg,
                      },
                    ]}
                  >
                    <View
                      style={[styles.hlDot, { backgroundColor: cfg.swatch }]}
                    />
                    <Text style={[styles.hlColorLabel, { color: theme.text }]}>
                      {cfg.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.settingLabel, { color: theme.mutedText }]}>
              PERSONAL NOTE (OPTIONAL)
            </Text>
            <TextInput
              value={noteInput}
              onChangeText={setNoteInput}
              placeholder="Write your thought or movie comparison note..."
              placeholderTextColor={theme.mutedText}
              multiline
              style={[
                styles.noteInput,
                {
                  color: theme.text,
                  borderColor: theme.border,
                  backgroundColor: theme.background,
                },
              ]}
            />

            <View style={styles.hlActions}>
              {editingParagraph && chapterHighlights.has(editingParagraph.index) ? (
                <Pressable
                  onPress={() => {
                    const existing = chapterHighlights.get(editingParagraph.index);
                    if (existing) removeHighlight(existing.id);
                    setEditingParagraph(null);
                  }}
                  style={[styles.hlDeleteBtn, { borderColor: theme.border }]}
                >
                  <Text style={[styles.hlDeleteText, { color: theme.mutedText }]}>
                    Remove
                  </Text>
                </Pressable>
              ) : null}
              <Pressable
                onPress={() => {
                  if (!editingParagraph) return;
                  saveHighlight({
                    bookId: book.id,
                    bookTitle: book.title,
                    chapterIndex,
                    chapterTitle: chapter.title,
                    paragraphIndex: editingParagraph.index,
                    text: editingParagraph.text,
                    note: noteInput.trim() || undefined,
                    color: selectedColor,
                  });
                  setEditingParagraph(null);
                }}
                style={[styles.hlSaveBtn, { backgroundColor: theme.accent }]}
              >
                <Text style={styles.hlSaveText}>Save Highlight</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
  },
  backBtnPlain: {
    backgroundColor: '#17171C',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 18,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  topIconBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerBook: {
    fontSize: 11,
    fontWeight: '600',
  },
  headerChapter: {
    fontSize: 13,
    fontWeight: '800',
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  aaLabel: {
    fontSize: 16,
    fontWeight: '800',
  },
  proseScroll: {
    flex: 1,
  },
  proseContainer: {
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 54,
    maxWidth: 680,
    alignSelf: 'center',
    width: '100%',
  },
  proseTapArea: {
    gap: 16,
  },
  chapterEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.3,
  },
  chapterHeading: {
    fontSize: 25,
    fontWeight: '700',
    fontFamily: FONT_SERIF,
    lineHeight: 32,
  },
  headingRule: {
    height: 1,
    width: 48,
    marginBottom: 8,
  },
  paragraph: {
    fontFamily: FONT_SERIF,
    textAlign: 'left',
  },
  endChapterBox: {
    marginTop: 22,
    paddingTop: 22,
    borderTopWidth: 1,
  },
  nextChapterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  nextChapterBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    flexShrink: 1,
  },
  finishedBox: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  finishedTitle: {
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  finishedSub: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  bottomBar: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    gap: 8,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressMeta: {
    fontSize: 11,
    fontWeight: '600',
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  chapterNavRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 2,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  navBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  tocPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: 'rgba(128,128,128,0.12)',
  },
  tocPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  minimalProgressBar: {
    height: 3,
    width: '100%',
  },
  minimalProgressFill: {
    height: '100%',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 32,
    gap: 14,
  },
  tocSheet: {
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    maxHeight: '75%',
    gap: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  settingLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 4,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  themeOption: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 4,
  },
  themeSample: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: FONT_SERIF,
  },
  themeName: {
    fontSize: 12,
    fontWeight: '700',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepperBtn: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  stepperBtnText: {
    fontSize: 16,
    fontWeight: '800',
  },
  fontPreviewBox: {
    flex: 1,
    alignItems: 'center',
  },
  spacingRow: {
    flexDirection: 'row',
    gap: 10,
  },
  spacingBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  spacingText: {
    fontSize: 13,
    fontWeight: '700',
  },
  tocList: {
    maxHeight: 420,
  },
  tocItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    gap: 12,
  },
  tocIndex: {
    width: 28,
    fontSize: 13,
    fontWeight: '700',
  },
  tocItemText: {
    flex: 1,
    fontSize: 14,
  },
  highlightHintBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  highlightHintText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  highlightedBox: {
    borderLeftWidth: 3,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 6,
  },
  noteChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  noteChipText: {
    flex: 1,
    fontSize: 12,
    fontStyle: 'italic',
  },
  hlPreview: {
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  hlColorsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  hlColorBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  hlDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  hlColorLabel: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  noteInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    minHeight: 74,
    textAlignVertical: 'top',
    fontSize: 13.5,
  },
  hlActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  hlDeleteBtn: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hlDeleteText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  hlSaveBtn: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hlSaveText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
