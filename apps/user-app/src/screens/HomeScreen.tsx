import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { useAuthStore } from '../store/authStore';
import { useTripStore } from '../store/tripStore';
import Button from '../components/Button';
import Card from '../components/Card';

export default function HomeScreen() {
  const { user } = useAuthStore();
  const { currentTrip, nearbyProviders } = useTripStore();
  const [userLocation, setUserLocation] = useState<any>(null);

  useEffect(() => {
    // Request location permissions and get current location
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    // TODO: Implement location permission request
    Alert.alert('Location', 'Location feature will be implemented with Google Maps');
  };

  const handleBookRide = () => {
    Alert.alert('Book Ride', 'Booking feature coming soon!');
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {user?.name}!</Text>
          <Text style={styles.subtitle}>Where would you like to go?</Text>
        </View>
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications-outline" size={24} color={COLORS.text} />
          <View style={styles.badge} />
        </TouchableOpacity>
      </View>

      {/* Map Placeholder */}
      <View style={styles.mapPlaceholder}>
        <Ionicons name="map-outline" size={80} color={COLORS.gray[300]} />
        <Text style={styles.mapText}>Map will be displayed here</Text>
        <Text style={styles.mapSubtext}>Google Maps integration coming soon</Text>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <Card variant="elevated" style={styles.actionCard}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleBookRide}
          >
            <View style={styles.actionIcon}>
              <Ionicons name="car-sport" size={32} color={COLORS.primary} />
            </View>
            <Text style={styles.actionTitle}>Book a Ride</Text>
            <Text style={styles.actionSubtitle}>Get picked up now</Text>
          </TouchableOpacity>
        </Card>

        <Card variant="elevated" style={styles.actionCard}>
          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.actionIcon}>
              <Ionicons name="time" size={32} color={COLORS.warning} />
            </View>
            <Text style={styles.actionTitle}>Schedule</Text>
            <Text style={styles.actionSubtitle}>Book for later</Text>
          </TouchableOpacity>
        </Card>
      </View>

      {/* Stats */}
      <View style={styles.stats}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{user?.totalTrips || 0}</Text>
          <Text style={styles.statLabel}>Total Trips</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{user?.rating?.toFixed(1) || '5.0'}</Text>
          <Text style={styles.statLabel}>Rating</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>${user?.walletBalance || 0}</Text>
          <Text style={styles.statLabel}>Wallet</Text>
        </View>
      </View>

      {/* Book Ride Button */}
      <Button
        title="Book a Ride Now"
        onPress={handleBookRide}
        fullWidth
        size="large"
        icon={<Ionicons name="car-sport" size={20} color={COLORS.white} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundSecondary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: COLORS.white,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.error,
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: COLORS.gray[50],
    justifyContent: 'center',
    alignItems: 'center',
    margin: 20,
    borderRadius: 16,
  },
  mapText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 16,
  },
  mapSubtext: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 4,
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 20,
  },
  actionCard: {
    flex: 1,
  },
  actionButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  actionIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.gray[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  stats: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 20,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: 12,
  },
});