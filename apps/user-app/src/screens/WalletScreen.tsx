import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/colors';
import { useAuthStore } from '../store/authStore';
import Button from '../components/Button';
import Card from '../components/Card';

export default function WalletScreen() {
  const { user } = useAuthStore();
  const [balance, setBalance] = useState(user?.walletBalance || 0);

  const handleTopUp = () => {
    Alert.alert('Top Up', 'Top up feature coming soon!');
  };

  const handleWithdraw = () => {
    Alert.alert('Withdraw', 'Withdraw feature coming soon!');
  };

  const transactions = [
    {
      id: '1',
      type: 'debit',
      amount: 15.50,
      description: 'Trip to Downtown',
      date: '2024-01-15T10:30:00',
    },
    {
      id: '2',
      type: 'credit',
      amount: 50.00,
      description: 'Wallet Top-up',
      date: '2024-01-14T15:20:00',
    },
    {
      id: '3',
      type: 'debit',
      amount: 22.75,
      description: 'Trip to Airport',
      date: '2024-01-13T08:45:00',
    },
  ];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Wallet</Text>
      </View>

      {/* Balance Card */}
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        style={styles.balanceCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.balanceHeader}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Ionicons name="wallet" size={24} color={COLORS.white} />
        </View>
        <Text style={styles.balanceAmount}>${balance.toFixed(2)}</Text>
        <View style={styles.balanceActions}>
          <TouchableOpacity
            style={styles.balanceButton}
            onPress={handleTopUp}
          >
            <Ionicons name="add-circle" size={20} color={COLORS.white} />
            <Text style={styles.balanceButtonText}>Top Up</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.balanceButton}
            onPress={handleWithdraw}
          >
            <Ionicons name="arrow-down-circle" size={20} color={COLORS.white} />
            <Text style={styles.balanceButtonText}>Withdraw</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <Card variant="elevated" style={styles.actionCard}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="card" size={32} color={COLORS.primary} />
            <Text style={styles.actionText}>Add Card</Text>
          </TouchableOpacity>
        </Card>
        <Card variant="elevated" style={styles.actionCard}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="receipt" size={32} color={COLORS.warning} />
            <Text style={styles.actionText}>Invoices</Text>
          </TouchableOpacity>
        </Card>
        <Card variant="elevated" style={styles.actionCard}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="gift" size={32} color={COLORS.error} />
            <Text style={styles.actionText}>Promo</Text>
          </TouchableOpacity>
        </Card>
      </View>

      {/* Transactions */}
      <View style={styles.transactionsSection}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        {transactions.map((transaction) => (
          <Card key={transaction.id} variant="elevated" style={styles.transactionCard}>
            <View style={styles.transactionRow}>
              <View
                style={[
                  styles.transactionIcon,
                  {
                    backgroundColor:
                      transaction.type === 'credit'
                        ? COLORS.success + '20'
                        : COLORS.error + '20',
                  },
                ]}
              >
                <Ionicons
                  name={
                    transaction.type === 'credit'
                      ? 'arrow-down'
                      : 'arrow-up'
                  }
                  size={20}
                  color={
                    transaction.type === 'credit'
                      ? COLORS.success
                      : COLORS.error
                  }
                />
              </View>
              <View style={styles.transactionDetails}>
                <Text style={styles.transactionDescription}>
                  {transaction.description}
                </Text>
                <Text style={styles.transactionDate}>
                  {formatDate(transaction.date)}
                </Text>
              </View>
              <Text
                style={[
                  styles.transactionAmount,
                  {
                    color:
                      transaction.type === 'credit'
                        ? COLORS.success
                        : COLORS.error,
                  },
                ]}
              >
                {transaction.type === 'credit' ? '+' : '-'}$
                {transaction.amount.toFixed(2)}
              </Text>
            </View>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundSecondary,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  balanceCard: {
    marginHorizontal: 20,
    marginBottom: 24,
    borderRadius: 16,
    padding: 24,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  balanceLabel: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.9,
  },
  balanceAmount: {
    fontSize: 40,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 24,
  },
  balanceActions: {
    flexDirection: 'row',
    gap: 12,
  },
  balanceButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  balanceButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 24,
  },
  actionCard: {
    flex: 1,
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
  transactionsSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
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
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});