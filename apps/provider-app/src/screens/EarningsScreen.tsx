import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/colors';
import Card from '../components/Card';

const { width } = Dimensions.get('window');

export default function EarningsScreen() {
  const [period, setPeriod] = useState<'today' | 'week' | 'month'>('today');

  const earnings = {
    today: { amount: 125.50, trips: 8, hours: 4.5 },
    week: { amount: 850.75, trips: 52, hours: 28 },
    month: { amount: 3420.00, trips: 215, hours: 120 },
  };

  const currentEarnings = earnings[period];

  const transactions = [
    { id: '1', type: 'trip', amount: 15.50, description: 'Trip to Downtown', time: '10:30 AM' },
    { id: '2', type: 'trip', amount: 22.75, description: 'Trip to Airport', time: '09:15 AM' },
    { id: '3', type: 'bonus', amount: 10.00, description: 'Peak Hour Bonus', time: '08:00 AM' },
    { id: '4', type: 'trip', amount: 18.25, description: 'Trip to Mall', time: '07:45 AM' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Earnings</Text>
        <TouchableOpacity style={styles.exportButton}>
          <Ionicons name="download-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {(['today', 'week', 'month'] as const).map((p) => (
            <TouchableOpacity
              key={p}
              style={[styles.periodButton, period === p && styles.periodButtonActive]}
              onPress={() => setPeriod(p)}
            >
              <Text style={[styles.periodText, period === p && styles.periodTextActive]}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Earnings Card */}
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryDark]}
          style={styles.earningsCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.earningsLabel}>Total Earnings</Text>
          <Text style={styles.earningsAmount}>${currentEarnings.amount.toFixed(2)}</Text>
          <View style={styles.earningsStats}>
            <View style={styles.earningStat}>
              <Ionicons name="car" size={20} color={COLORS.white} />
              <Text style={styles.earningStatText}>{currentEarnings.trips} trips</Text>
            </View>
            <View style={styles.earningStat}>
              <Ionicons name="time" size={20} color={COLORS.white} />
              <Text style={styles.earningStatText}>{currentEarnings.hours}h online</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <Card variant="elevated" style={styles.statCard}>
            <Ionicons name="trending-up" size={32} color={COLORS.success} />
            <Text style={styles.statValue}>$15.70</Text>
            <Text style={styles.statLabel}>Avg per Trip</Text>
          </Card>
          <Card variant="elevated" style={styles.statCard}>
            <Ionicons name="flash" size={32} color={COLORS.warning} />
            <Text style={styles.statValue}>$28.00</Text>
            <Text style={styles.statLabel}>Peak Earnings</Text>
          </Card>
        </View>

        {/* Chart Placeholder */}
        <Card variant="elevated" style={styles.chartCard}>
          <Text style={styles.chartTitle}>Earnings Overview</Text>
          <View style={styles.chartPlaceholder}>
            <Ionicons name="bar-chart" size={60} color={COLORS.gray[300]} />
            <Text style={styles.chartText}>Chart will be displayed here</Text>
          </View>
        </Card>

        {/* Transactions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          {transactions.map((transaction) => (
            <Card key={transaction.id} variant="elevated" style={styles.transactionCard}>
              <View style={styles.transactionRow}>
                <View
                  style={[
                    styles.transactionIcon,
                    {
                      backgroundColor:
                        transaction.type === 'bonus'
                          ? COLORS.warning + '20'
                          : COLORS.primary + '20',
                    },
                  ]}
                >
                  <Ionicons
                    name={transaction.type === 'bonus' ? 'gift' : 'car'}
                    size={20}
                    color={transaction.type === 'bonus' ? COLORS.warning : COLORS.primary}
                  />
                </View>
                <View style={styles.transactionDetails}>
                  <Text style={styles.transactionDescription}>{transaction.description}</Text>
                  <Text style={styles.transactionTime}>{transaction.time}</Text>
                </View>
                <Text style={styles.transactionAmount}>+${transaction.amount.toFixed(2)}</Text>
              </View>
            </Card>
          ))}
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  exportButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  periodSelector: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 12,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  periodButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  periodText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  periodTextActive: {
    color: COLORS.white,
  },
  earningsCard: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 24,
  },
  earningsLabel: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.9,
    marginBottom: 8,
  },
  earningsAmount: {
    fontSize: 40,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 20,
  },
  earningsStats: {
    flexDirection: 'row',
    gap: 24,
  },
  earningStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  earningStatText: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.9,
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 20,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  chartCard: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  chartPlaceholder: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.gray[50],
    borderRadius: 12,
  },
  chartText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 12,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  transactionCard: {
    marginBottom: 12,
  },
  transactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  transactionTime: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.success,
  },
});