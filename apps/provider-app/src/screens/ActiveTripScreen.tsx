import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  Linking,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { COLORS } from '../constants/colors';
import socketService from '../services/socket';
import Button from '../components/Button';
import Card from '../components/Card';

interface LocationCoords {
  latitude: number;
  longitude: number;
}

interface Trip {
  id: string;
  status: string;
  user: {
    first_name: string;
    last_name: string;
    phone: string;
    rating?: number;
  };
  pickup_location: LocationCoords;
  dropoff_location: LocationCoords;
  pickup_address: string;
  dropoff_address: string;
  estimated_fare: number;
  distance: number;
  duration: number;
}

export default function ActiveTripScreen() {
  const navigation = useNavigation<any>();
  const mapRef = useRef<MapView>(null);
  const locationSubscription = useRef<any>(null);

  const [activeTrip, setActiveTrip] = useState<Trip | null>(null);
  const [currentLocation, setCurrentLocation] = useState<LocationCoords | null>(null);
  const [routeCoordinates, setRouteCoordinates] = useState<LocationCoords[]>([]);
  const [distance, setDistance] = useState<number>(0);
  const [eta, setEta] = useState<number>(0);
  const [tripTimer, setTripTimer] = useState<number>(0);

  useEffect(() => {
    loadActiveTrip();
    startLocationTracking();

    // Timer for active trip
    const timer = setInterval(() => {
      if (activeTrip?.status === 'started') {
        setTripTimer((prev) => prev + 1);
      }
    }, 1000);

    return () => {
      clearInterval(timer);
      stopLocationTracking();
    };
  }, []);

  useEffect(() => {
    if (activeTrip) {
      socketService.subscribeToTrip(activeTrip.id);
      socketService.on('trip:cancelled', handleTripCancelled);

      return () => {
        socketService.off('trip:cancelled');
        socketService.unsubscribeFromTrip(activeTrip.id);
      };
    }
  }, [activeTrip]);

  useEffect(() => {
    if (currentLocation && activeTrip) {
      updateRoute();
    }
  }, [currentLocation, activeTrip]);

  const loadActiveTrip = async () => {
    // Mock active trip - In production, fetch from API
    const mockTrip: Trip = {
      id: '123',
      status: 'accepted',
      user: {
        first_name: 'John',
        last_name: 'Doe',
        phone: '+1234567890',
        rating: 4.8,
      },
      pickup_location: {
        latitude: 37.78825,
        longitude: -122.4324,
      },
      dropoff_location: {
        latitude: 37.79825,
        longitude: -122.4424,
      },
      pickup_address: '123 Main St, San Francisco, CA',
      dropoff_address: '456 Market St, San Francisco, CA',
      estimated_fare: 25.50,
      distance: 5.2,
      duration: 15,
    };

    setActiveTrip(mockTrip);
  };

  const startLocationTracking = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required');
        return;
      }

      // Get initial location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const coords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      setCurrentLocation(coords);

      // Start watching location
      locationSubscription.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000, // Update every 5 seconds
          distanceInterval: 10, // Or every 10 meters
        },
        (location) => {
          const newCoords = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          };
          setCurrentLocation(newCoords);

          // Send location to server
          socketService.emit('provider:location:update', {
            location: newCoords,
            heading: location.coords.heading,
            speed: location.coords.speed,
          });
        }
      );
    } catch (error) {
      console.error('Location tracking error:', error);
    }
  };

  const stopLocationTracking = () => {
    if (locationSubscription.current) {
      locationSubscription.current.remove();
      locationSubscription.current = null;
    }
  };

  const updateRoute = () => {
    if (!currentLocation || !activeTrip) return;

    let destination: LocationCoords;

    if (activeTrip.status === 'accepted' || activeTrip.status === 'arrived') {
      // Route to pickup
      destination = activeTrip.pickup_location;
    } else if (activeTrip.status === 'started') {
      // Route to dropoff
      destination = activeTrip.dropoff_location;
    } else {
      return;
    }

    // Create route (straight line - in production use Directions API)
    setRouteCoordinates([currentLocation, destination]);

    // Calculate distance and ETA
    const dist = calculateDistance(currentLocation, destination);
    setDistance(dist);
    setEta((dist / 30) * 60); // Assuming 30 km/h average speed

    // Fit map to show route
    if (mapRef.current) {
      mapRef.current.fitToCoordinates([currentLocation, destination], {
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

  const handleTripCancelled = (data: any) => {
    Alert.alert(
      'Trip Cancelled',
      'The passenger has cancelled this trip.',
      [{ text: 'OK', onPress: () => navigation.goBack() }]
    );
  };

  const handleArrived = async () => {
    if (!activeTrip) return;

    Alert.alert(
      'Confirm Arrival',
      'Have you arrived at the pickup location?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, I\'ve Arrived',
          onPress: async () => {
            try {
              // Update trip status via API
              socketService.emit('trip:arrived', { tripId: activeTrip.id });
              setActiveTrip({ ...activeTrip, status: 'arrived' });
              Alert.alert('Success', 'Passenger has been notified of your arrival');
            } catch (error) {
              Alert.alert('Error', 'Failed to update trip status');
            }
          },
        },
      ]
    );
  };

  const handleStartTrip = async () => {
    if (!activeTrip) return;

    Alert.alert(
      'Start Trip',
      'Is the passenger in the vehicle?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Start Trip',
          onPress: async () => {
            try {
              socketService.emit('trip:start', { tripId: activeTrip.id });
              setActiveTrip({ ...activeTrip, status: 'started' });
              setTripTimer(0);
              Alert.alert('Success', 'Trip started successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to start trip');
            }
          },
        },
      ]
    );
  };

  const handleCompleteTrip = async () => {
    if (!activeTrip) return;

    Alert.alert(
      'Complete Trip',
      'Have you reached the destination?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Complete Trip',
          onPress: async () => {
            try {
              socketService.emit('trip:complete', { tripId: activeTrip.id });
              Alert.alert(
                'Trip Completed',
                'Trip completed successfully!',
                [{ text: 'OK', onPress: () => navigation.goBack() }]
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to complete trip');
            }
          },
        },
      ]
    );
  };

  const handleCallPassenger = () => {
    if (activeTrip?.user.phone) {
      Linking.openURL(`tel:${activeTrip.user.phone}`);
    }
  };

  const handleChatPassenger = () => {
    Alert.alert('Chat', 'Opening chat with passenger...');
  };

  const handleNavigate = () => {
    if (!activeTrip) return;

    const destination = activeTrip.status === 'started'
      ? activeTrip.dropoff_location
      : activeTrip.pickup_location;

    const url = Platform.select({
      ios: `maps:0,0?q=${destination.latitude},${destination.longitude}`,
      android: `geo:0,0?q=${destination.latitude},${destination.longitude}`,
    });

    if (url) {
      Linking.openURL(url);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusText = (status: string) => {
    const statusMap: any = {
      accepted: 'Heading to pickup',
      arrived: 'Waiting for passenger',
      started: 'Trip in progress',
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status: string) => {
    const colorMap: any = {
      accepted: COLORS.primary,
      arrived: COLORS.warning,
      started: COLORS.success,
    };
    return colorMap[status] || COLORS.gray[500];
  };

  if (!activeTrip) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <Ionicons name="car-outline" size={80} color={COLORS.gray[300]} />
          <Text style={styles.emptyText}>No active trip</Text>
          <Button
            title="Go to Dashboard"
            onPress={() => navigation.navigate('Dashboard')}
            style={styles.emptyButton}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Map */}
      {currentLocation && (
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={{
            latitude: currentLocation.latitude,
            longitude: currentLocation.longitude,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          }}
          showsUserLocation
          showsMyLocationButton={false}
        >
          {/* Pickup Marker */}
          <Marker
            coordinate={activeTrip.pickup_location}
            title="Pickup"
          >
            <View style={styles.markerContainer}>
              <Ionicons name="location" size={40} color={COLORS.primary} />
            </View>
          </Marker>

          {/* Dropoff Marker */}
          <Marker
            coordinate={activeTrip.dropoff_location}
            title="Dropoff"
          >
            <View style={styles.markerContainer}>
              <Ionicons name="flag" size={40} color={COLORS.error} />
            </View>
          </Marker>

          {/* Route Polyline */}
          {routeCoordinates.length > 0 && (
            <Polyline
              coordinates={routeCoordinates}
              strokeColor={COLORS.primary}
              strokeWidth={4}
            />
          )}
        </MapView>
      )}

      {/* Status Bar */}
      <View style={styles.statusBar}>
        <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(activeTrip.status) }]} />
        <Text style={styles.statusText}>{getStatusText(activeTrip.status)}</Text>
        {activeTrip.status === 'started' && (
          <View style={styles.timerContainer}>
            <Ionicons name="time-outline" size={16} color={COLORS.gray[600]} />
            <Text style={styles.timerText}>{formatTime(tripTimer)}</Text>
          </View>
        )}
      </View>

      {/* Navigation Button */}
      <TouchableOpacity
        style={styles.navigationButton}
        onPress={handleNavigate}
      >
        <Ionicons name="navigate" size={24} color={COLORS.white} />
      </TouchableOpacity>

      {/* Bottom Sheet */}
      <View style={styles.bottomSheet}>
        {/* ETA Card */}
        {eta > 0 && activeTrip.status !== 'started' && (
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

        {/* Passenger Info */}
        <Card variant="elevated" style={styles.passengerCard}>
          <View style={styles.passengerInfo}>
            <View style={styles.passengerAvatar}>
              <Ionicons name="person" size={30} color={COLORS.white} />
            </View>
            <View style={styles.passengerDetails}>
              <Text style={styles.passengerName}>
                {activeTrip.user.first_name} {activeTrip.user.last_name}
              </Text>
              <View style={styles.passengerRating}>
                <Ionicons name="star" size={16} color={COLORS.warning} />
                <Text style={styles.ratingText}>
                  {activeTrip.user.rating || '5.0'}
                </Text>
              </View>
            </View>
            <View style={styles.passengerActions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleCallPassenger}
              >
                <Ionicons name="call" size={24} color={COLORS.primary} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleChatPassenger}
              >
                <Ionicons name="chatbubble" size={24} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
          </View>
        </Card>

        {/* Trip Details */}
        <Card variant="elevated" style={styles.tripCard}>
          <View style={styles.tripDetail}>
            <Ionicons name="location" size={20} color={COLORS.primary} />
            <View style={styles.tripDetailText}>
              <Text style={styles.tripDetailLabel}>Pickup</Text>
              <Text style={styles.tripDetailValue} numberOfLines={1}>
                {activeTrip.pickup_address}
              </Text>
            </View>
          </View>
          <View style={styles.tripDetailDivider} />
          <View style={styles.tripDetail}>
            <Ionicons name="flag" size={20} color={COLORS.error} />
            <View style={styles.tripDetailText}>
              <Text style={styles.tripDetailLabel}>Dropoff</Text>
              <Text style={styles.tripDetailValue} numberOfLines={1}>
                {activeTrip.dropoff_address}
              </Text>
            </View>
          </View>
          <View style={styles.tripDetailDivider} />
          <View style={styles.tripDetail}>
            <Ionicons name="cash" size={20} color={COLORS.success} />
            <View style={styles.tripDetailText}>
              <Text style={styles.tripDetailLabel}>Fare</Text>
              <Text style={styles.tripDetailValue}>
                ${activeTrip.estimated_fare.toFixed(2)}
              </Text>
            </View>
          </View>
        </Card>

        {/* Action Buttons */}
        {activeTrip.status === 'accepted' && (
          <Button
            title="I've Arrived"
            onPress={handleArrived}
            style={styles.actionButtonLarge}
          />
        )}

        {activeTrip.status === 'arrived' && (
          <Button
            title="Start Trip"
            onPress={handleStartTrip}
            style={styles.actionButtonLarge}
          />
        )}

        {activeTrip.status === 'started' && (
          <Button
            title="Complete Trip"
            onPress={handleCompleteTrip}
            style={styles.actionButtonLarge}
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
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timerText: {
    marginLeft: 5,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray[600],
  },
  navigationButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 120 : 100,
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
      },
      android: {
        elevation: 5,
      },
    }),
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
  passengerCard: {
    marginBottom: 15,
  },
  passengerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  passengerAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  passengerDetails: {
    flex: 1,
    marginLeft: 15,
  },
  passengerName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  passengerRating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  ratingText: {
    marginLeft: 5,
    fontSize: 14,
    color: COLORS.gray[600],
  },
  passengerActions: {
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
  actionButtonLarge: {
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