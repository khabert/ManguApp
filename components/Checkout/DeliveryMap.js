import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';

const DeliveryMap = ({ 
  deliveryLocation, 
  setDeliveryLocation, 
  setDeliveryFee,
  onLocationSelect,
  selectedCoords,
  companyLocation,
  googleMapsApiKey // Now passed as prop from parent
}) => {
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pinCoords, setPinCoords] = useState(selectedCoords);
  const mapRef = useRef(null);

  useEffect(() => {
    setPinCoords(selectedCoords);
  }, [selectedCoords]);

  useEffect(() => {
    (async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Permission Required',
            'Location permission is needed to calculate delivery fees accurately.',
            [{ text: 'OK' }]
          );
          setLoading(false);
          return;
        }

        let location = await Location.getCurrentPositionAsync({});
        const userCoords = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        };
        
        setUserLocation(userCoords);
        
        // Set initial pin to user's location if no selection exists
        if (!pinCoords) {
          setPinCoords(userCoords);
          reverseGeocode(userCoords);
        }
        
        setLoading(false);
      } catch (error) {
        console.error('Error getting location:', error);
        setLoading(false);
      }
    })();
  }, []);

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * 
      Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const calculateFeeFromCoords = (coords) => {
    const distance = calculateDistance(
      companyLocation.latitude,
      companyLocation.longitude,
      coords.latitude,
      coords.longitude
    );
    
    // Use the exact same logic as your website: distance * 800 with minimum of 2000
    const rounded = Math.ceil(distance);
    let fee = rounded * 800;
    if (fee < 2000) fee = 2000;
    
    setDeliveryFee(fee);
  };

  const handleMapPress = async (e) => {
    const coords = e.nativeEvent.coordinate;
    setPinCoords(coords);
    calculateFeeFromCoords(coords);
    
    // Reverse geocode to get address
    const address = await reverseGeocode(coords);
    if (address && onLocationSelect) {
      onLocationSelect(coords, address);
    }
  };

  const reverseGeocode = async (coords) => {
    try {
      const addresses = await Location.reverseGeocodeAsync(coords);
      if (addresses.length > 0) {
        const address = addresses[0];
        const formattedAddress = [
          address.street,
          address.city,
          address.region,
          address.country
        ].filter(Boolean).join(', ');
        
        setDeliveryLocation(formattedAddress);
        return formattedAddress;
      }
    } catch (error) {
      console.error('Error reverse geocoding:', error);
    }
    return null;
  };

  const centerMap = () => {
    if (mapRef.current && userLocation) {
      mapRef.current.animateToRegion({
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      }, 1000);
    }
  };

  const centerToCompany = () => {
    if (mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: companyLocation.latitude,
        longitude: companyLocation.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      }, 1000);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#27ae60" />
        <Text>Loading map...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Drop a Pin for Delivery Location</Text>
      
      <View style={styles.mapButtonContainer}>
        <TouchableOpacity style={styles.mapButton} onPress={centerMap}>
          <Text style={styles.mapButtonText}>My Location</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.mapButton} onPress={centerToCompany}>
          <Text style={styles.mapButtonText}>Mangu Market</Text>
        </TouchableOpacity>
      </View>
      
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={{
          latitude: userLocation?.latitude || companyLocation.latitude,
          longitude: userLocation?.longitude || companyLocation.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        onPress={handleMapPress}
      >
        {pinCoords && (
          <Marker
            coordinate={pinCoords}
            title="Delivery Location"
            description={deliveryLocation}
            pinColor="#27ae60"
          />
        )}
        <Marker
          coordinate={companyLocation}
          title="Mangu Market"
          description="Main Store"
          pinColor="blue"
        />
      </MapView>
      
      {deliveryLocation && (
        <View style={styles.locationInfo}>
          <Text style={styles.locationText}>Selected: {deliveryLocation}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  loadingContainer: {
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  mapButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  mapButton: {
    backgroundColor: '#27ae60',
    padding: 10,
    borderRadius: 5,
    flex: 1,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  mapButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  map: {
    width: '100%',
    height: 300,
    borderRadius: 8,
  },
  locationInfo: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 5,
  },
  locationText: {
    fontSize: 14,
  },
});

export default DeliveryMap;