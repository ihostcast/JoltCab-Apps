import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  Animated,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { COLORS } from '../constants/colors';
import { useTripStore } from '../store/tripStore';
import socketService from '../services/socket';
import Button from '../components/Button';
import Card from '../components/Card';

interface LocationCoords {
  latitude: number;
  longitude: number;
}

export default function TripTrackingScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { currentTrip, cancelTrip } = useTripStore();
  const mapRef = useRef<MapView>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const [driverLocation, setDriverLocation] = useState<LocationCoords | null>(null);
  const [routeCoordinates, setRouteCoordinates] = useState<LocationCoords[]>([]);
  const [eta, setEta] = useState<number>(0);
  const [distance, setDistance] = useState<number>(0);

  useEffect(() => {
    // Start pulse animation for driver marker
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.3,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Subscribe to trip updates
    if (currentTrip) {
      socketService.subscribeToTrip(currentTrip.id);

      // Listen for trip status updates
      socketService.on('trip:status:updated', handleTripStatusUpdate);
      socketService.on('trip:location:updated', handleLocationUpdate);
      socketService.on('trip:arrived', handleDriverArrived);
      socketService.on('trip:started', handleTripStarted);
      socketService.on('trip:completed', handleTripCompleted);

      // Initialize driver location if available
      if (currentTrip.provider?.location) {
        setDriverLocation({
          latitude: currentTrip.provider.location.latitude,
          longitude: currentTrip.provider.location.longitude,
        });
      }

      // Create initial route
      if (currentTrip.pickup_location && currentTrip.provider?.location) {
        updateRoute(
          {
            latitude: currentTrip.provider.location.latitude,
            longitude: currentTrip.provider.location.longitude,
          },
          {
            latitude: currentTrip.pickup_location.latitude,
            longitude: currentTrip.pickup_location.longitude,
          }
        );
      }
    }

    return () => {
      if (currentTrip) {
        socketService.off('trip:status:updated');
        socketService.off('trip:location:updated');
        socketService.off('trip:arrived');
        socketService.off('trip:started');
        socketService.off('trip:completed');
        socketService.unsubscribeFromTrip(currentTrip.id);
      }
    };
  }, [currentTrip]);

  const handleTripStatusUpdate = (data: any) => {
    console.log('Trip status updated:', data);
  };

  const handleLocationUpdate = (data: any) => {
    const newLocation = {
      latitude: data.location.latitude,
      longitude: data.location.longitude,
    };
    setDriverLocation(newLocation);

    // Update route based on trip status
    if (currentTrip) {
      if (currentTrip.status === 'accepted' || currentTrip.status === 'arrived') {
        // Route to pickup
        updateRoute(newLocation, {
          latitude: currentTrip.pickup_location.latitude,
          longitude: currentTrip.pickup_location.longitude,
        });
      } else if (currentTrip.status === 'started') {
        // Route to dropoff
        updateRoute(newLocation, {
          latitude: currentTrip.dropoff_location.latitude,
          longitude: currentTrip.dropoff_location.longitude,
        });
      }
    }

    // Animate map to show driver location
    if (mapRef.current) {
      mapRef.current.animateCamera({
        center: newLocation,
        zoom: 15,
      });
    }
  };

  const handleDriverArrived = () => {
    Alert.alert(
      'Driver Arrived',
      'Your driver has arrived at the pickup location. Please come out.',
      [{ text: 'OK' }]
    );
  };

  const handleTripStarted = () => {
    Alert.alert(
      'Trip Started',
      'Your trip has started. Enjoy your ride!',
      [{ text: 'OK' }]
    );
  };

  const handleTripCompleted = () => {
    Alert.alert(
      'Trip Completed',
      'Your trip has been completed successfully',
      [
        {
          text: 'Rate Trip',
          onPress: () => navigation.replace('TripRating', { tripId: currentTrip?.id }),
        },
      ]
    );
  };

  const updateRoute = (from: LocationCoords, to: LocationCoords) => {
    // Simple straight line route (in production, use Directions API)
    setRouteCoordinates([from, to]);

    // Calculate distance
    const dist = calculateDistance(from, to);
    setDistance(dist);

    // Calculate ETA (assuming 30 km/h average speed)
    const etaMinutes = (dist / 30) * 60;
    setEta(etaMinutes);

    // Fit map to show both markers
    if (mapRef.current) {
      mapRef.current.fitToCoordinates([from, to], {
        edgePadding: { top: 100, right: 50, bottom: 300, left: 50 },
        animated: true,
      });
    }
  };

  const calculateDistance = (from: LocationCoords, to: LocationCoords): number => {
    const R = 6371; // Earth's radius in km
    const dLat = toRad(to.latitude - from.latitude);
    const dLon = toRad(to.longitude - from.longitude);
    const lat1 = toRad(from.latitude);
    const lat2 = toRad(to.latitude);

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const toRad = (value: number): number => {
    return (value * Math.PI) / 180;
  };

  const handleCancelTrip = () => {
    Alert.alert(
      'Cancel Trip',
      'Are you sure you want to cancel this trip? A cancellation fee may apply.',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            if (currentTrip) {
              await cancelTrip(currentTrip.id, 'User cancelled');
              navigation.navigate('Home');
            }
          },
        },
      ]
    );
  };

  const handleCallDriver = () => {
    if (currentTrip?.provider?.phone) {
      Alert.alert('Call Driver', `Call ${currentTrip.provider.phone}?`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call', onPress: () => console.log('Calling driver...') },
      ]);
    }
  };

  const handleChatDriver = () => {
    Alert.alert('Chat', 'Opening chat with driver...', [
      { text: 'OK', onPress: () => console.log('Opening chat...') },
    ]);
  };

  const getStatusText = (status: string) => {
    const statusMap: any = {
      requested: 'Finding driver...',
      accepted: 'Driver is on the way',
      arrived: 'Driver has arrived',
      started: 'Trip in progress',
      completed: 'Trip completed',
      cancelled: 'Trip cancelled',
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status: string) => {
    const colorMap: any = {
      requested: COLORS.warning,
      accepted: COLORS.primary,
      arrived: COLORS.success,
      started: COLORS.info,
      completed: COLORS.success,
      cancelled: COLORS.error,
    };
    return colorMap[status] || COLORS.gray[500];
  };

  if (!currentTrip) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <Ionicons name="car-outline" size={80} color={COLORS.gray[300]} />
          <Text style={styles.emptyText}>No active trip</Text>
          <Button
            title="Go Home"
            onPress={() => navigation.navigate('Home')}
            style={styles.emptyButton}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Map */}
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: currentTrip.pickup_location.latitude,
          longitude: currentTrip.pickup_location.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {/* Pickup Marker */}
        <Marker
          coordinate={{
            latitude: currentTrip.pickup_location.latitude,
            longitude: currentTrip.pickup_location.longitude,
          }}
          title="Pickup"
        >
          <View style={styles.markerContainer}>
            <Ionicons name="location" size={40} color={COLORS.primary} />
          </View>
        </Marker>

        {/* Dropoff Marker */}
        <Marker
          coordinate={{
            latitude: currentTrip.dropoff_location.latitude,
            longitude: currentTrip.dropoff_location.longitude,
          }}
          title="Dropoff"
        >
          <View style={styles.markerContainer}>
            <Ionicons name="flag" size={40} color={COLORS.error} />
          </View>
        </Marker>

        {/* Driver Marker */}
        {driverLocation && (
          <Marker coordinate={driverLocation} title="Driver">
            <Animated.View
              style={[
                styles.driverMarker,
                { transform: [{ scale: pulseAnim }] },
              ]}
            >
              <Ionicons name="car" size={30} color={COLORS.white} />
            </Animated.View>
          </Marker>
        )}

        {/* Route Polyline */}
        {routeCoordinates.length > 0 && (
          <Polyline
            coordinates={routeCoordinates}
            strokeColor={COLORS.primary}
            strokeWidth={4}
          />
        )}
      </MapView>

      {/* Status Bar */}
      <View style={styles.statusBar}>
        <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(currentTrip.status) }]} />
        <Text style={styles.statusText}>{getStatusText(currentTrip.status)}</Text>
      </View>

      {/* Bottom Sheet */}
      <View style={styles.bottomSheet}>
        {/* ETA Card */}
        {eta > 0 && (
          <Card variant="elevated" style={styles.etaCard}>
            <View style={styles.etaContent}>
              <View style={styles.etaItem}>
                <Ionicons name="time-outline" size={24} color={COLORS.primary} />
                <Text style={styles.etaLabel}>ETA</Text>
                <Text style={styles.etaValue}>{Math.round(eta)} min</Text>
              </View>
              <View style={styles.etaDivider} />
              <View style={styles.etaItem}>
                <Ionicons name="navigate-outline" size={24} color={COLORS.primary} />
                <Text style={styles.etaLabel}>Distance</Text>
                <Text style={styles.etaValue}>{distance.toFixed(1)} km</Text>
              </View>
            </View>
          </Card>
        )}

        {/* Driver Info */}
        {currentTrip.provider && (
          <Card variant="elevated" style={styles.driverCard}>
            <View style={styles.driverInfo}>
              <View style={styles.driverAvatar}>
                <Ionicons name="person" size={30} color={COLORS.white} />
              </View>
              <View style={styles.driverDetails}>
                <Text style={styles.driverName}>
                  {currentTrip.provider.first_name} {currentTrip.provider.last_name}
                </Text>
                <View style={styles.driverRating}>
                  <Ionicons name="star" size={16} color={COLORS.warning} />
                  <Text style={styles.ratingText}>
                    {currentTrip.provider.rating || '5.0'}
                  </Text>
                </View>
                <Text style={styles.vehicleInfo}>
                  {currentTrip.provider.vehicle?.make} {currentTrip.provider.vehicle?.model} • {currentTrip.provider.vehicle?.plate_number}
                </Text>
              </View>
              <View style={styles.driverActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={handleCallDriver}
                >
                  <Ionicons name="call" size={24} color={COLORS.primary} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={handleChatDriver}
                >
                  <Ionicons name="chatbubble" size={24} color={COLORS.primary} />
                </TouchableOpacity>
              </View>
            </View>
          </Card>
        )}

        {/* Trip Details */}
        <Card variant="elevated" style={styles.tripCard}>
          <View style={styles.tripDetail}>
            <Ionicons name="location" size={20} color={COLORS.primary} />
            <View style={styles.tripDetailText}>
              <Text style={styles.tripDetailLabel}>Pickup</Text>
              <Text style={styles.tripDetailValue} numberOfLines={1}>
                {currentTrip.pickup_address || 'Pickup location'}
              </Text>
            </View>
          </View>
          <View style={styles.tripDetailDivider} />
          <View style={styles.tripDetail}>
            <Ionicons name="flag" size={20} color={COLORS.error} />
            <View style={styles.tripDetailText}>
              <Text style={styles.tripDetailLabel}>Dropoff</Text>
              <Text style={styles.tripDetailValue} numberOfLines={1}>
                {currentTrip.dropoff_address || 'Dropoff location'}
              </Text>
            </View>
          </View>
        </Card>

        {/* Cancel Button */}
        {(currentTrip.status === 'requested' || currentTrip.status === 'accepted') && (
          <Button
            title="Cancel Trip"
            onPress={handleCancelTrip}
            variant="outline"
            style={styles.cancelButton}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    alignItems: 'center',
  },
  driverMarker: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.white,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  statusBar: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 15,
    borderRadius: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  etaCard: {
    marginBottom: 15,
  },
  etaContent: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  etaItem: {
    alignItems: 'center',
    flex: 1,
  },
  etaLabel: {
    fontSize: 12,
    color: COLORS.gray[500],
    marginTop: 5,
  },
  etaValue: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 2,
  },
  etaDivider: {
    width: 1,
    backgroundColor: COLORS.gray[200],
    marginHorizontal: 20,
  },
  driverCard: {
    marginBottom: 15,
  },
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  driverAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  driverDetails: {
    flex: 1,
    marginLeft: 15,
  },
  driverName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  driverRating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  ratingText: {
    marginLeft: 5,
    fontSize: 14,
    color: COLORS.gray[600],
  },
  vehicleInfo: {
    fontSize: 14,
    color: COLORS.gray[500],
    marginTop: 5,
  },
  driverActions: {
    flexDirection: 'row',
  },
  actionButton: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: COLORS.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  tripCard: {
    marginBottom: 15,
  },
  tripDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  tripDetailText: {
    flex: 1,
    marginLeft: 15,
  },
  tripDetailLabel: {
    fontSize: 12,
    color: COLORS.gray[500],
  },
  tripDetailValue: {
    fontSize: 16,
    color: COLORS.text,
    marginTop: 2,
  },
  tripDetailDivider: {
    height: 1,
    backgroundColor: COLORS.gray[200],
    marginVertical: 5,
  },
  cancelButton: {
    marginBottom: 10,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: COLORS.gray[500],
    marginTop: 20,
    marginBottom: 30,
  },
  emptyButton: {
    minWidth: 200,
  },
});