import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { useTripStore } from '../store/tripStore';
import socketService from '../services/socket';
import Card from '../components/Card';
import Button from '../components/Button';
import { Trip } from '../types';

export default function TripRequestsScreen() {
  const { tripRequests, acceptTrip, rejectTrip, addTripRequest, removeTripRequest } = useTripStore();
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    // Listen for new trip requests
    socketService.on('trip:new-request', handleNewRequest);
    socketService.on('trip:cancelled', handleTripCancelled);

    return () => {
      socketService.off('trip:new-request');
      socketService.off('trip:cancelled');
    };
  }, []);

  const handleNewRequest = (trip: Trip) => {
    addTripRequest(trip);
    // Show notification
    Alert.alert('New Trip Request', 'You have a new trip request!');
  };

  const handleTripCancelled = (data: { tripId: string }) => {
    removeTripRequest(data.tripId);
  };

  const handleViewDetails = (trip: Trip) => {
    setSelectedTrip(trip);
    setShowModal(true);
  };

  const handleAccept = async (trip: Trip) => {
    try {
      await acceptTrip(trip.id);
      setShowModal(false);
      Alert.alert('Success', 'Trip accepted! Navigate to the pickup location.');
    } catch (error) {
      Alert.alert('Error', 'Failed to accept trip. Please try again.');
    }
  };

  const handleReject = async (trip: Trip) => {
    Alert.alert(
      'Reject Trip',
      'Are you sure you want to reject this trip?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            await rejectTrip(trip.id, 'Driver rejected');
            setShowModal(false);
          },
        },
      ]
    );
  };

  const renderTripRequest = ({ item }: { item: Trip }) => (
    <Card variant="elevated" style={styles.tripCard} onPress={() => handleViewDetails(item)}>
      <View style={styles.tripHeader}>
        <View style={styles.fareContainer}>
          <Text style={styles.fareAmount}>${item.estimatedFare}</Text>
          <Text style={styles.fareLabel}>Estimated</Text>
        </View>
        <View style={styles.distanceContainer}>
          <Ionicons name="navigate" size={16} color={COLORS.textSecondary} />
          <Text style={styles.distanceText}>{item.distance.toFixed(1)} km</Text>
        </View>
      </View>

      <View style={styles.locationContainer}>
        <View style={styles.locationRow}>
          <View style={[styles.locationDot, { backgroundColor: COLORS.primary }]} />
          <Text style={styles.locationText} numberOfLines={1}>
            {item.pickupAddress}
          </Text>
        </View>
        <View style={styles.locationDivider} />
        <View style={styles.locationRow}>
          <View style={[styles.locationDot, { backgroundColor: COLORS.error }]} />
          <Text style={styles.locationText} numberOfLines={1}>
            {item.dropoffAddress}
          </Text>
        </View>
      </View>

      <View style={styles.tripFooter}>
        <View style={styles.timeContainer}>
          <Ionicons name="time-outline" size={16} color={COLORS.textSecondary} />
          <Text style={styles.timeText}>2 min away</Text>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.rejectButton}
            onPress={() => handleReject(item)}
          >
            <Ionicons name="close" size={20} color={COLORS.error} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.acceptButton}
            onPress={() => handleAccept(item)}
          >
            <Ionicons name="checkmark" size={20} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="notifications-off-outline" size={80} color={COLORS.gray[300]} />
      <Text style={styles.emptyTitle}>No Trip Requests</Text>
      <Text style={styles.emptyText}>
        You'll see new trip requests here when passengers request rides nearby
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Trip Requests</Text>
        {tripRequests.length > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{tripRequests.length}</Text>
          </View>
        )}
      </View>

      <FlatList
        data={tripRequests}
        renderItem={renderTripRequest}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
      />

      {/* Trip Details Modal */}
      <Modal
        visible={showModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Trip Details</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            {selectedTrip && (
              <>
                <View style={styles.modalFare}>
                  <Text style={styles.modalFareAmount}>${selectedTrip.estimatedFare}</Text>
                  <Text style={styles.modalFareLabel}>Estimated Fare</Text>
                </View>

                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Pickup Location</Text>
                  <Text style={styles.modalSectionText}>{selectedTrip.pickupAddress}</Text>
                </View>

                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Dropoff Location</Text>
                  <Text style={styles.modalSectionText}>{selectedTrip.dropoffAddress}</Text>
                </View>

                <View style={styles.modalStats}>
                  <View style={styles.modalStat}>
                    <Ionicons name="navigate" size={20} color={COLORS.primary} />
                    <Text style={styles.modalStatText}>{selectedTrip.distance.toFixed(1)} km</Text>
                  </View>
                  <View style={styles.modalStat}>
                    <Ionicons name="time" size={20} color={COLORS.primary} />
                    <Text style={styles.modalStatText}>{selectedTrip.duration} min</Text>
                  </View>
                  <View style={styles.modalStat}>
                    <Ionicons name="card" size={20} color={COLORS.primary} />
                    <Text style={styles.modalStatText}>{selectedTrip.paymentMethod}</Text>
                  </View>
                </View>

                <View style={styles.modalActions}>
                  <Button
                    title="Reject"
                    onPress={() => handleReject(selectedTrip)}
                    variant="outline"
                    style={styles.modalButton}
                    textStyle={{ color: COLORS.error }}
                  />
                  <Button
                    title="Accept Trip"
                    onPress={() => handleAccept(selectedTrip)}
                    style={styles.modalButton}
                  />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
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
  badge: {
    marginLeft: 12,
    backgroundColor: COLORS.error,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 24,
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  listContent: {
    padding: 20,
  },
  tripCard: {
    marginBottom: 16,
  },
  tripHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  fareContainer: {
    alignItems: 'flex-start',
  },
  fareAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  fareLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  distanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray[100],
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  distanceText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginLeft: 4,
  },
  locationContainer: {
    marginBottom: 16,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  locationText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
  },
  locationDivider: {
    width: 2,
    height: 16,
    backgroundColor: COLORS.border,
    marginLeft: 5,
    marginVertical: 4,
  },
  tripFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  rejectButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.error + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  acceptButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  modalFare: {
    alignItems: 'center',
    paddingVertical: 24,
    marginBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalFareAmount: {
    fontSize: 40,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  modalFareLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  modalSection: {
    marginBottom: 20,
  },
  modalSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  modalSectionText: {
    fontSize: 16,
    color: COLORS.text,
  },
  modalStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 20,
    marginBottom: 24,
    backgroundColor: COLORS.gray[50],
    borderRadius: 12,
  },
  modalStat: {
    alignItems: 'center',
  },
  modalStatText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 4,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
  },
});