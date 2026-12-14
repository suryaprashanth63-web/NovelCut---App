import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScalePressable } from './AnimatedFadeSlide';
import { useLibrary } from '../context/LibraryContext';
import { APP_COLORS } from '../theme/tokens';

interface ReviewSectionProps {
  targetId: string;
  targetType: 'book' | 'movie';
  targetTitle: string;
}

/**
 * Interactive 1-5 star rating & review composer/list persisted locally.
 */
export function ReviewSection({
  targetId,
  targetType,
  targetTitle,
}: ReviewSectionProps) {
  const { reviews, addReview, removeReview } = useLibrary();
  const [selectedRating, setSelectedRating] = useState(5);
  const [comment, setComment] = useState('');

  const itemReviews = useMemo(
    () => reviews.filter((r) => r.targetId === targetId),
    [reviews, targetId]
  );

  const avgRating = useMemo(() => {
    if (itemReviews.length === 0) return null;
    const sum = itemReviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / itemReviews.length).toFixed(1);
  }, [itemReviews]);

  const handleSubmit = () => {
    const trimmed = comment.trim();
    if (trimmed.length === 0) return;
    addReview({
      targetId,
      targetType,
      targetTitle,
      rating: selectedRating,
      comment: trimmed,
    });
    setComment('');
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Ratings & Reviews</Text>
        {avgRating ? (
          <View style={styles.avgPill}>
            <Ionicons name="star" size={13} color={APP_COLORS.gold} />
            <Text style={styles.avgText}>
              {avgRating} ({itemReviews.length})
            </Text>
          </View>
        ) : null}
      </View>

      {/* Composer Card */}
      <View style={styles.composer}>
        <Text style={styles.composerLabel}>
          Rate this {targetType === 'movie' ? 'film' : 'title'}
        </Text>
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Pressable
              key={star}
              onPress={() => setSelectedRating(star)}
              hitSlop={6}
              accessibilityLabel={`Rate ${star} stars`}
            >
              <Ionicons
                name={star <= selectedRating ? 'star' : 'star-outline'}
                size={26}
                color={star <= selectedRating ? APP_COLORS.gold : APP_COLORS.inkSubtle}
              />
            </Pressable>
          ))}
        </View>

        <TextInput
          value={comment}
          onChangeText={setComment}
          placeholder={`Write your thoughts on ${targetTitle}...`}
          placeholderTextColor={APP_COLORS.inkSubtle}
          multiline
          style={styles.input}
        />

        <ScalePressable
          onPress={handleSubmit}
          style={[
            styles.submitBtn,
            comment.trim().length === 0 && styles.submitBtnDisabled,
          ]}
        >
          <Text style={styles.submitText}>Submit Review</Text>
        </ScalePressable>
      </View>

      {/* Reviews List */}
      {itemReviews.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>
            No personal reviews yet—leave the first rating above.
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {itemReviews.map((rev) => (
            <View key={rev.id} style={styles.reviewCard}>
              <View style={styles.reviewTop}>
                <View style={styles.reviewStars}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Ionicons
                      key={s}
                      name={s <= rev.rating ? 'star' : 'star-outline'}
                      size={13}
                      color={s <= rev.rating ? APP_COLORS.gold : APP_COLORS.inkSubtle}
                    />
                  ))}
                </View>
                <Pressable
                  onPress={() => removeReview(rev.id)}
                  hitSlop={8}
                  accessibilityLabel="Delete review"
                >
                  <Ionicons
                    name="trash-outline"
                    size={16}
                    color={APP_COLORS.inkSubtle}
                  />
                </Pressable>
              </View>
              <Text style={styles.reviewComment}>{rev.comment}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: APP_COLORS.ink,
  },
  avgPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: APP_COLORS.goldSoft,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  avgText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#8D5B14',
  },
  composer: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    padding: 15,
    gap: 10,
  },
  composerLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: APP_COLORS.ink,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    backgroundColor: APP_COLORS.bg,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    borderRadius: 12,
    padding: 12,
    minHeight: 74,
    textAlignVertical: 'top',
    fontSize: 13.5,
    color: APP_COLORS.ink,
  },
  submitBtn: {
    backgroundColor: APP_COLORS.accent,
    borderRadius: 22,
    paddingVertical: 12,
    alignItems: 'center',
  },
  submitBtnDisabled: {
    opacity: 0.45,
  },
  submitText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  emptyBox: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    padding: 16,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: APP_COLORS.inkMuted,
    textAlign: 'center',
  },
  list: {
    gap: 10,
  },
  reviewCard: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    padding: 13,
    gap: 6,
  },
  reviewTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reviewStars: {
    flexDirection: 'row',
    gap: 3,
  },
  reviewComment: {
    fontSize: 13.5,
    lineHeight: 19,
    color: APP_COLORS.ink,
  },
});
