import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Keyboard,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { COLORS } from '../constants/colors';
import { useTripStore } from '../store/tripStore';
import Button from '../components/Button';
import Card from '../components/Card';

interface LocationCoords {
  latitude: number;
  longitude: number;
}

interface Place {
  description: string;
  place_id: string;
  coordinates?: LocationCoords;
}

export default function BookRideScreen() {
  const navigation = useNavigation<any>();
  const { createTrip, isLoading } = useTripStore();
  const mapRef = useRef<MapView>(null);

  // Location states
  const [currentLocation, setCurrentLocation] = useState<LocationCoords | null>(null);
  const [pickupLocation, setPickupLocation] = useState<LocationCoords | null>(null);
  const [dropoffLocation, setDropoffLocation] = useState<LocationCoords | null>(null);
  
  // Input states
  const [pickupText, setPickupText] = useState('');
  const [dropoffText, setDropoffText] = useState('');
  const [pickupSuggestions, setPickupSuggestions] = useState<Place[]>([]);
  const [dropoffSuggestions, setDropoffSuggestions] = useState<Place[]>([]);
  const [showPickupSuggestions, setShowPickupSuggestions] = useState(false);
  const [showDropoffSuggestions, setShowDropoffSuggestions] = useState(false);

  // Trip details
  const [selectedPayment, setSelectedPayment] = useState<'card' | 'wallet' | 'cash'>('card');
  const [estimatedFare, setEstimatedFare] = useState(0);
  const [distance, setDistance] = useState(0);
  const [duration, setDuration] = useState(0);
  const [routeCoordinates, setRouteCoordinates] = useState<LocationCoords[]>([]);

  const paymentMethods = [
    { id: 'card', icon: 'card', label: 'Credit Card', subtitle: '**** 1234' },
    { id: 'wallet', icon: 'wallet', label: 'Wallet', subtitle: '$50.00' },
    { id: 'cash', icon: 'cash', label: 'Cash', subtitle: 'Pay driver' },
  ];

  useEffect(() => {
    getCurrentLocation();
  }, []);

  useEffect(() => {
    if (pickupLocation && dropoffLocation) {
      calculateRoute();
    }
  }, [pickupLocation, dropoffLocation]);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to use this feature');
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const coords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      setCurrentLocation(coords);
      setPickupLocation(coords);

      // Get address for current location
      const address = await reverseGeocode(coords);
      setPickupText(address);

      // Center map on current location
      if (mapRef.current) {
        mapRef.current.animateToRegion({
          ...coords,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      }
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Error', 'Failed to get current location');
    }
  };

  const reverseGeocode = async (coords: LocationCoords): Promise<string> => {
    try {
      const result = await Location.reverseGeocodeAsync(coords);
      if (result.length > 0) {
        const address = result[0];
        return `${address.street || ''}, ${address.city || ''}, ${address.region || ''}`.trim();
      }
      return 'Unknown location';
    } catch (error) {
      console.error('Reverse geocode error:', error);
      return 'Unknown location';
    }
  };

  const searchPlaces = async (query: string, isPickup: boolean) => {
    if (query.length < 3) {
      isPickup ? setPickupSuggestions([]) : setDropoffSuggestions([]);
      return;
    }

    try {
      // Mock suggestions - In production, use Google Places API
      const mockSuggestions: Place[] = [
        {
          description: `${query} - Main Street`,
          place_id: '1',
          coordinates: currentLocation ? {
            latitude: currentLocation.latitude + 0.01,
            longitude: currentLocation.longitude + 0.01,
          } : undefined,
        },
        {
          description: `${query} - Downtown`,
          place_id: '2',
          coordinates: currentLocation ? {
            latitude: currentLocation.latitude + 0.02,
            longitude: currentLocation.longitude + 0.02,
          } : undefined,
        },
        {
          description: `${query} - Airport`,
          place_id: '3',
          coordinates: currentLocation ? {
            latitude: currentLocation.latitude + 0.05,
            longitude: currentLocation.longitude + 0.05,
          } : undefined,
        },
      ];

      isPickup ? setPickupSuggestions(mockSuggestions) : setDropoffSuggestions(mockSuggestions);
    } catch (error) {
      console.error('Search error:', error);
    }
  };

  const selectPlace = (place: Place, isPickup: boolean) => {
    if (place.coordinates) {
      if (isPickup) {
        setPickupLocation(place.coordinates);
        setPickupText(place.description);
        setShowPickupSuggestions(false);
        setPickupSuggestions([]);
      } else {
        setDropoffLocation(place.coordinates);
        setDropoffText(place.description);
        setShowDropoffSuggestions(false);
        setDropoffSuggestions([]);
      }
    }
    Keyboard.dismiss();
  };

  const calculateRoute = async () => {
    if (!pickupLocation || !dropoffLocation) return;

    try {
      // Calculate distance
      const dist = calculateDistance(pickupLocation, dropoffLocation);
      setDistance(dist);

      // Estimate duration (assuming 30 km/h average speed)
      const dur = (dist / 30) * 60; // minutes
      setDuration(dur);

      // Calculate fare (base + distance + time)
      const baseFare = 5;
      const perKm = 2;
      const perMin = 0.5;
      const fare = baseFare + (dist * perKm) + (dur * perMin);
      setEstimatedFare(fare);

      // Create simple route (straight line - in production use Directions API)
      const route = [pickupLocation, dropoffLocation];
      setRouteCoordinates(route);

      // Fit map to show both markers
      if (mapRef.current) {
        mapRef.current.fitToCoordinates([pickupLocation, dropoffLocation], {
          edgePadding: { top: 100, right: 50, bottom: 300, left: 50 },
          animated: true,
        });
      }
    } catch (error) {
      console.error('Route calculation error:', error);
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

  const handleBookRide = async () => {
    if (!pickupLocation || !dropoffLocation) {
      Alert.alert('Error', 'Please select both pickup and dropoff locations');
      return;
    }

    if (!pickupText || !dropoffText) {
      Alert.alert('Error', 'Please enter valid addresses');
      return;
    }

    try {
      await createTrip(pickupLocation, dropoffLocation, selectedPayment);
      
      Alert.alert(
        'Success',
        'Your ride has been requested! Finding nearby drivers...',
        [{ text: 'OK', onPress: () => navigation.navigate('Home') }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to book ride. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Book a Ride</Text>
        <TouchableOpacity onPress={getCurrentLocation}>
          <Ionicons name="locate" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Map */}
      <View style={styles.mapContainer}>
        {currentLocation ? (
          <MapView
            ref={mapRef}
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            initialRegion={{
              latitude: currentLocation.latitude,
              longitude: currentLocation.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
            showsUserLocation
            showsMyLocationButton={false}
          >
            {pickupLocation && (
              <Marker
                coordinate={pickupLocation}
                title="Pickup"
                pinColor={COLORS.primary}
              >
                <View style={styles.markerContainer}>
                  <Ionicons name="location" size={40} color={COLORS.primary} />
                </View>
              </Marker>
            )}

            {dropoffLocation && (
              <Marker
                coordinate={dropoffLocation}
                title="Dropoff"
                pinColor={COLORS.error}
              >
                <View style={styles.markerContainer}>
                  <Ionicons name="flag" size={40} color={COLORS.error} />
                </View>
              </Marker>
            )}

            {routeCoordinates.length > 0 && (
              <Polyline
                coordinates={routeCoordinates}
                strokeColor={COLORS.primary}
                strokeWidth={4}
              />
            )}
          </MapView>
        ) : (
          <View style={styles.mapPlaceholder}>
            <Ionicons name="map" size={60} color={COLORS.gray[300]} />
            <Text style={styles.mapText}>Loading map...</Text>
          </View>
        )}
      </View>

      {/* Bottom Sheet */}
      <ScrollView
        style={styles.bottomSheet}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Location Inputs */}
        <Card variant="elevated" style={styles.locationCard}>
          <View style={styles.locationInputs}>
            <View style={styles.locationDots}>
              <View style={[styles.dot, styles.pickupDot]} />
              <View style={styles.dotLine} />
              <View style={[styles.dot, styles.dropoffDot]} />
            </View>
            <View style={styles.inputs}>
              {/* Pickup Input */}
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.locationInput}
                  placeholder="Pickup location"
                  value={pickupText}
                  onChangeText={(text) => {
                    setPickupText(text);
                    searchPlaces(text, true);
                    setShowPickupSuggestions(true);
                  }}
                  onFocus={() => setShowPickupSuggestions(true)}
                />
                {showPickupSuggestions && pickupSuggestions.length > 0 && (
                  <View style={styles.suggestionsContainer}>
                    {pickupSuggestions.map((place) => (
                      <TouchableOpacity
                        key={place.place_id}
                        style={styles.suggestionItem}
                        onPress={() => selectPlace(place, true)}
                      >
                        <Ionicons name="location-outline" size={20} color={COLORS.gray[400]} />
                        <Text style={styles.suggestionText}>{place.description}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              {/* Dropoff Input */}
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.locationInput}
                  placeholder="Dropoff location"
                  value={dropoffText}
                  onChangeText={(text) => {
                    setDropoffText(text);
                    searchPlaces(text, false);
                    setShowDropoffSuggestions(true);
                  }}
                  onFocus={() => setShowDropoffSuggestions(true)}
                />
                {showDropoffSuggestions && dropoffSuggestions.length > 0 && (
                  <View style={styles.suggestionsContainer}>
                    {dropoffSuggestions.map((place) => (
                      <TouchableOpacity
                        key={place.place_id}
                        style={styles.suggestionItem}
                        onPress={() => selectPlace(place, false)}
                      >
                        <Ionicons name="location-outline" size={20} color={COLORS.gray[400]} />
                        <Text style={styles.suggestionText}>{place.description}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            </View>
          </View>
        </Card>

        {/* Trip Details */}
        {estimatedFare > 0 && (
          <Card variant="elevated" style={styles.detailsCard}>
            <View style={styles.detailRow}>
              <View style={styles.detailItem}>
                <Ionicons name="car" size={20} color={COLORS.primary} />
                <Text style={styles.detailLabel}>Distance</Text>
                <Text style={styles.detailValue}>{distance.toFixed(1)} km</Text>
              </View>
              <View style={styles.detailItem}>
                <Ionicons name="time" size={20} color={COLORS.primary} />
                <Text style={styles.detailLabel}>Duration</Text>
                <Text style={styles.detailValue}>{Math.round(duration)} min</Text>
              </View>
              <View style={styles.detailItem}>
                <Ionicons name="cash" size={20} color={COLORS.primary} />
                <Text style={styles.detailLabel}>Fare</Text>
                <Text style={styles.detailValue}>${estimatedFare.toFixed(2)}</Text>
              </View>
            </View>
          </Card>
        )}

        {/* Payment Methods */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          {paymentMethods.map((method) => (
            <TouchableOpacity
              key={method.id}
              style={[
                styles.paymentMethod,
                selectedPayment === method.id && styles.paymentMethodSelected,
              ]}
              onPress={() => setSelectedPayment(method.id as any)}
            >
              <View style={styles.paymentMethodLeft}>
                <Ionicons
                  name={method.icon as any}
                  size={24}
                  color={selectedPayment === method.id ? COLORS.primary : COLORS.gray[400]}
                />
                <View style={styles.paymentMethodText}>
                  <Text style={styles.paymentMethodLabel}>{method.label}</Text>
                  <Text style={styles.paymentMethodSubtitle}>{method.subtitle}</Text>
                </View>
              </View>
              {selectedPayment === method.id && (
                <Ionicons name="checkmark-circle" size={24} color={COLORS.primary} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Book Button */}
        <Button
          title={estimatedFare > 0 ? `Book Ride - $${estimatedFare.toFixed(2)}` : 'Book Ride'}
          onPress={handleBookRide}
          loading={isLoading}
          disabled={!pickupLocation || !dropoffLocation || isLoading}
          style={styles.bookButton}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 15,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray[200],
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
  },
  mapContainer: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.gray[100],
  },
  mapText: {
    marginTop: 10,
    fontSize: 16,
    color: COLORS.gray[400],
  },
  markerContainer: {
    alignItems: 'center',
  },
  bottomSheet: {
    maxHeight: '60%',
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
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
  locationCard: {
    marginBottom: 15,
  },
  locationInputs: {
    flexDirection: 'row',
  },
  locationDots: {
    alignItems: 'center',
    marginRight: 15,
    paddingTop: 15,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  pickupDot: {
    backgroundColor: COLORS.primary,
  },
  dropoffDot: {
    backgroundColor: COLORS.error,
  },
  dotLine: {
    width: 2,
    height: 40,
    backgroundColor: COLORS.gray[300],
    marginVertical: 5,
  },
  inputs: {
    flex: 1,
  },
  inputWrapper: {
    marginBottom: 15,
    position: 'relative',
  },
  locationInput: {
    backgroundColor: COLORS.gray[100],
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    color: COLORS.text,
  },
  suggestionsContainer: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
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
    zIndex: 1000,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray[200],
  },
  suggestionText: {
    marginLeft: 10,
    fontSize: 14,
    color: COLORS.text,
    flex: 1,
  },
  detailsCard: {
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  detailItem: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    color: COLORS.gray[500],
    marginTop: 5,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 2,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 15,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    backgroundColor: COLORS.gray[100],
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  paymentMethodSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '10',
  },
  paymentMethodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentMethodText: {
    marginLeft: 15,
  },
  paymentMethodLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.text,
  },
  paymentMethodSubtitle: {
    fontSize: 14,
    color: COLORS.gray[500],
    marginTop: 2,
  },
  bookButton: {
    marginBottom: 30,
  },
});