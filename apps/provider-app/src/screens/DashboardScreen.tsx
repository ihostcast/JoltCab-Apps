import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/colors';
import { useAuthStore } from '../store/authStore';
import { useTripStore } from '../store/tripStore';
import Card from '../components/Card';

export default function DashboardScreen() {
  const { provider } = useAuthStore();
  const { isOnline, setOnlineStatus, currentTrip } = useTripStore();
  const [todayEarnings, setTodayEarnings] = useState(125.50);
  const [todayTrips, setTodayTrips] = useState(8);

  const handleToggleOnline = () => {
    if (currentTrip) {
      Alert.alert(
        'Active Trip',
        'You cannot go offline while you have an active trip'
      );
      return;
    }
    setOnlineStatus(!isOnline);
  };

  const stats = [
    {
      icon: 'cash',
      label: 'Today\'s Earnings',
      value: `$${todayEarnings.toFixed(2)}`,
      color: COLORS.success,
    },
    {
      icon: 'car',
      label: 'Trips Today',
      value: todayTrips.toString(),
      color: COLORS.primary,
    },
    {
      icon: 'star',
      label: 'Rating',
      value: provider?.rating.toFixed(1) || '5.0',
      color: COLORS.warning,
    },
    {
      icon: 'time',
      label: 'Online Time',
      value: '4h 30m',
      color: COLORS.info,
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {provider?.name}!</Text>
          <Text style={styles.subtitle}>
            {isOnline ? 'You are online' : 'You are offline'}
          </Text>
        </View>
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications-outline" size={24} color={COLORS.text} />
          <View style={styles.badge} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Online Status Card */}
        <LinearGradient
          colors={isOnline ? [COLORS.primary, COLORS.primaryDark] : [COLORS.gray[400], COLORS.gray[600]]}
          style={styles.statusCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.statusContent}>
            <View style={styles.statusInfo}>
              <Ionicons
                name={isOnline ? 'radio-button-on' : 'radio-button-off'}
                size={32}
                color={COLORS.white}
              />
              <View style={styles.statusText}>
                <Text style={styles.statusTitle}>
                  {isOnline ? 'You\'re Online' : 'You\'re Offline'}
                </Text>
                <Text style={styles.statusSubtitle}>
                  {isOnline
                    ? 'Ready to accept trip requests'
                    : 'Go online to start earning'}
                </Text>
              </View>
            </View>
            <Switch
              value={isOnline}
              onValueChange={handleToggleOnline}
              trackColor={{ false: COLORS.gray[300], true: COLORS.white }}
              thumbColor={isOnline ? COLORS.primary : COLORS.white}
              ios_backgroundColor={COLORS.gray[300]}
            />
          </View>
        </LinearGradient>

        {/* Current Trip */}
        {currentTrip && (
          <Card variant="elevated" style={styles.currentTripCard}>
            <View style={styles.currentTripHeader}>
              <Text style={styles.currentTripTitle}>Current Trip</Text>
              <View style={styles.currentTripStatus}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>In Progress</Text>
              </View>
            </View>
            <View style={styles.locationRow}>
              <Ionicons name="location" size={20} color={COLORS.primary} />
              <Text style={styles.locationText} numberOfLines={1}>
                {currentTrip.pickupAddress}
              </Text>
            </View>
            <View style={styles.locationDivider} />
            <View style={styles.locationRow}>
              <Ionicons name="flag" size={20} color={COLORS.error} />
              <Text style={styles.locationText} numberOfLines={1}>
                {currentTrip.dropoffAddress}
              </Text>
            </View>
            <TouchableOpacity style={styles.viewTripButton}>
              <Text style={styles.viewTripText}>View Trip Details</Text>
              <Ionicons name="arrow-forward" size={16} color={COLORS.primary} />
            </TouchableOpacity>
          </Card>
        )}

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {stats.map((stat, index) => (
            <Card key={index} variant="elevated" style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: stat.color + '20' }]}>
                <Ionicons name={stat.icon as any} size={24} color={stat.color} />
              </View>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </Card>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <Card variant="elevated" style={styles.actionCard}>
              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="map" size={32} color={COLORS.primary} />
                <Text style={styles.actionText}>Navigation</Text>
              </TouchableOpacity>
            </Card>
            <Card variant="elevated" style={styles.actionCard}>
              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="call" size={32} color={COLORS.success} />
                <Text style={styles.actionText}>Call Support</Text>
              </TouchableOpacity>
            </Card>
            <Card variant="elevated" style={styles.actionCard}>
              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="document-text" size={32} color={COLORS.warning} />
                <Text style={styles.actionText}>Documents</Text>
              </TouchableOpacity>
            </Card>
            <Card variant="elevated" style={styles.actionCard}>
              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="settings" size={32} color={COLORS.info} />
                <Text style={styles.actionText}>Settings</Text>
              </TouchableOpacity>
            </Card>
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <Card variant="elevated" style={styles.activityCard}>
            <View style={styles.activityItem}>
              <View style={styles.activityIcon}>
                <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
              </View>
              <View style={styles.activityInfo}>
                <Text style={styles.activityTitle}>Trip Completed</Text>
                <Text style={styles.activityTime}>10 minutes ago</Text>
              </View>
              <Text style={styles.activityAmount}>+$15.50</Text>
            </View>
          </Card>
        </View>
      </ScrollView>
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
  content: {
    flex: 1,
  },
  statusCard: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
  },
  statusContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statusText: {
    marginLeft: 12,
    flex: 1,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 4,
  },
  statusSubtitle: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.9,
  },
  currentTripCard: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  currentTripHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  currentTripTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  currentTripStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.success,
    marginRight: 6,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  locationText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 12,
  },
  locationDivider: {
    width: 2,
    height: 16,
    backgroundColor: COLORS.border,
    marginLeft: 9,
    marginVertical: 4,
  },
  viewTripButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  viewTripText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
    marginRight: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 12,
  },
  statCard: {
    width: '48%',
    alignItems: 'center',
    paddingVertical: 20,
  },
  statIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    width: '48%',
    padding: 16,
  },
  actionButton: {
    alignItems: 'center',
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 8,
  },
  activityCard: {
    marginBottom: 20,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.success + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityInfo: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  activityTime: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  activityAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.success,
  },
});