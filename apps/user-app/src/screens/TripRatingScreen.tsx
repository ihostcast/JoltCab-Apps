import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { useTripStore } from '../store/tripStore';
import Button from '../components/Button';
import Card from '../components/Card';

export default function TripRatingScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { rateTrip, isLoading } = useTripStore();
  const tripId = route.params?.tripId;

  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');

  const tips = [
    { label: 'Great Service', value: 'Great service!' },
    { label: 'Clean Car', value: 'Very clean car' },
    { label: 'Safe Driver', value: 'Safe and careful driver' },
    { label: 'Friendly', value: 'Very friendly' },
    { label: 'On Time', value: 'Always on time' },
  ];

  const handleRating = (value: number) => {
    setRating(value);
  };

  const handleTipPress = (tip: string) => {
    if (review.includes(tip)) {
      setReview(review.replace(tip, '').trim());
    } else {
      setReview(review ? `${review} ${tip}` : tip);
    }
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      Alert.alert('Rating Required', 'Please select a rating');
      return;
    }

    try {
      await rateTrip(tripId, rating, review);
      Alert.alert(
        'Thank You!',
        'Your feedback helps us improve our service',
        [{ text: 'OK', onPress: () => navigation.navigate('Home') }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to submit rating. Please try again.');
    }
  };

  const handleSkip = () => {
    navigation.navigate('Home');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeButton} onPress={handleSkip}>
          <Ionicons name="close" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="checkmark-circle" size={80} color={COLORS.success} />
        </View>

        <Text style={styles.title}>Trip Completed!</Text>
        <Text style={styles.subtitle}>How was your ride?</Text>

        {/* Rating Stars */}
        <Card variant="elevated" style={styles.ratingCard}>
          <Text style={styles.ratingLabel}>Rate your driver</Text>
          <View style={styles.stars}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                onPress={() => handleRating(star)}
                style={styles.starButton}
              >
                <Ionicons
                  name={star <= rating ? 'star' : 'star-outline'}
                  size={40}
                  color={star <= rating ? COLORS.warning : COLORS.gray[300]}
                />
              </TouchableOpacity>
            ))}
          </View>
          {rating > 0 && (
            <Text style={styles.ratingText}>
              {rating === 5 && 'Excellent!'}
              {rating === 4 && 'Great!'}
              {rating === 3 && 'Good'}
              {rating === 2 && 'Fair'}
              {rating === 1 && 'Poor'}
            </Text>
          )}
        </Card>

        {/* Quick Tips */}
        {rating > 0 && (
          <View style={styles.tipsSection}>
            <Text style={styles.tipsLabel}>Quick feedback (optional)</Text>
            <View style={styles.tips}>
              {tips.map((tip, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.tipButton,
                    review.includes(tip.value) && styles.tipButtonActive,
                  ]}
                  onPress={() => handleTipPress(tip.value)}
                >
                  <Text
                    style={[
                      styles.tipText,
                      review.includes(tip.value) && styles.tipTextActive,
                    ]}
                  >
                    {tip.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Review Input */}
        {rating > 0 && (
          <Card variant="elevated" style={styles.reviewCard}>
            <Text style={styles.reviewLabel}>Additional comments (optional)</Text>
            <TextInput
              style={styles.reviewInput}
              placeholder="Tell us more about your experience..."
              value={review}
              onChangeText={setReview}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              placeholderTextColor={COLORS.gray[400]}
            />
          </Card>
        )}

        {/* Submit Button */}
        <Button
          title="Submit Rating"
          onPress={handleSubmit}
          loading={isLoading}
          disabled={isLoading || rating === 0}
          fullWidth
          size="large"
          style={styles.submitButton}
        />

        <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
          <Text style={styles.skipText}>Skip for now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    alignItems: 'flex-end',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
  },
  ratingCard: {
    alignItems: 'center',
    paddingVertical: 24,
    marginBottom: 24,
  },
  ratingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  stars: {
    flexDirection: 'row',
    gap: 8,
  },
  starButton: {
    padding: 4,
  },
  ratingText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: 16,
  },
  tipsSection: {
    marginBottom: 24,
  },
  tipsLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  tips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tipButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.gray[100],
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tipButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tipText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
  },
  tipTextActive: {
    color: COLORS.white,
  },
  reviewCard: {
    marginBottom: 24,
  },
  reviewLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  reviewInput: {
    fontSize: 14,
    color: COLORS.text,
    minHeight: 100,
    padding: 12,
    backgroundColor: COLORS.gray[50],
    borderRadius: 8,
  },
  submitButton: {
    marginBottom: 16,
  },
  skipButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
});