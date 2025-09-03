import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Keyboard } from 'react-native';
import Constants from 'expo-constants';
import DeliveryMap from './DeliveryMap';
import CustomAutocomplete from './CustomAutocomplete';

const DeliveryOptions = ({ 
  deliveryOption, 
  setDeliveryOption, 
  location, 
  setLocation,
  setDeliveryFee
}) => {
  const [showMap, setShowMap] = useState(false);
  const [selectedCoords, setSelectedCoords] = useState(null);

  // Get API key and company location directly from Constants
  const googleMapsApiKey = Constants.expoConfig?.extra?.googleMapsApiKey;
  const companyLocation = { 
    latitude: Constants.expoConfig?.extra?.companyLat || 0.3113, 
    longitude: Constants.expoConfig?.extra?.companyLng || 32.5799 
  };

  // Check if API key is available
  useEffect(() => {
    if (!googleMapsApiKey) {
      console.error('Google Maps API key not found in app config');
      Alert.alert('Error', 'Google Maps configuration error. Please try again later.');
    }
  }, [googleMapsApiKey]);

  const handleDeliveryOptionChange = (option) => {
    setDeliveryOption(option);
    Keyboard.dismiss(); // Dismiss keyboard when changing option
    
    if (option === 'pickup') {
      setDeliveryFee(0);
      setLocation('Pickup');
      setShowMap(false);
      setSelectedCoords(null);
    } else {
      setShowMap(false);
    }
  };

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

  const handlePlaceSelect = (data) => {
    if (data && data.geometry) {
      const { lat, lng } = data.geometry.location;
      const coords = { latitude: lat, longitude: lng };
      
      setLocation(data.description);
      setSelectedCoords(coords);
      calculateFeeFromCoords(coords);
    }
  };

  const handleMapLocationSelect = (coords, address) => {
    setSelectedCoords(coords);
    setLocation(address);
    calculateFeeFromCoords(coords);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Delivery Options</Text>
      
      <View style={styles.optionsContainer}>
        <TouchableOpacity
          style={[
            styles.optionButton,
            deliveryOption === 'deliver' && styles.selectedOption
          ]}
          onPress={() => handleDeliveryOptionChange('deliver')}
        >
          <Text style={[
            styles.optionText,
            deliveryOption === 'deliver' && styles.selectedOptionText
          ]}>Deliver to me</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.optionButton,
            deliveryOption === 'pickup' && styles.selectedOption
          ]}
          onPress={() => handleDeliveryOptionChange('pickup')}
        >
          <Text style={[
            styles.optionText,
            deliveryOption === 'pickup' && styles.selectedOptionText
          ]}>Pickup</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.locationContainer}>
        <Text style={styles.label}>
          {deliveryOption === 'deliver' ? 'Delivery Location' : 'Pickup Location'}
        </Text>
        
        {deliveryOption === 'deliver' && googleMapsApiKey ? (
          <>
            <CustomAutocomplete
              value={location}
              onChangeText={(text) => {
                setLocation(text);
                if (text === '') {
                  setSelectedCoords(null);
                  setDeliveryFee(0);
                }
              }}
              placeholder="Enter delivery address"
              onPlaceSelect={handlePlaceSelect}
              apiKey={googleMapsApiKey}
            />
            
            <TouchableOpacity 
              style={styles.toggleMapButton}
              onPress={() => {
                setShowMap(!showMap);
                Keyboard.dismiss();
              }}
            >
              <Text style={styles.toggleMapButtonText}>
                {showMap ? 'Hide Map' : 'Or Use Map to Select Location'}
              </Text>
            </TouchableOpacity>
            
            {showMap && (
              <DeliveryMap
                deliveryLocation={location}
                setDeliveryLocation={setLocation}
                setDeliveryFee={setDeliveryFee}
                onLocationSelect={handleMapLocationSelect}
                selectedCoords={selectedCoords}
                companyLocation={companyLocation}
                googleMapsApiKey={googleMapsApiKey}
              />
            )}
          </>
        ) : deliveryOption === 'deliver' ? (
          <Text>Loading Google Maps...</Text>
        ) : (
          <View style={styles.pickupLocation}>
            <Text style={styles.pickupText}>Mangu Market - Main Store</Text>
            <Text style={styles.pickupAddress}>123 Market Street, Kampala, Uganda</Text>
            <Text style={styles.pickupNote}>Free pickup available during business hours (8AM-6PM)</Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  optionsContainer: {
    flexDirection: 'row',
    marginBottom: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 5,
  },
  optionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  selectedOption: {
    backgroundColor: '#27ae60',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  optionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6c757d',
  },
  selectedOptionText: {
    color: 'white',
    fontWeight: 'bold',
  },
  locationContainer: {
    marginTop: 10,
  },
  label: {
    marginBottom: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#495057',
  },
  toggleMapButton: {
    backgroundColor: '#6c757d',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 10,
  },
  toggleMapButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  pickupLocation: {
    backgroundColor: '#e9ecef',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  pickupText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#212529',
  },
  pickupAddress: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 5,
  },
  pickupNote: {
    fontSize: 12,
    color: '#28a745',
    fontStyle: 'italic',
  },
});

export default DeliveryOptions;