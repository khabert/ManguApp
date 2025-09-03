import React, { useState, useEffect } from 'react';
import { 
  View, 
  TextInput, 
  FlatList, 
  TouchableOpacity, 
  Text, 
  StyleSheet,
  ActivityIndicator,
  Keyboard 
} from 'react-native';
import axios from 'axios';

const CustomAutocomplete = ({ 
  value, 
  onChangeText, 
  placeholder, 
  onPlaceSelect,
  apiKey 
}) => {
  const [predictions, setPredictions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [debounceTimer, setDebounceTimer] = useState(null);
  const [isFocused, setIsFocused] = useState(false);

  const fetchPredictions = async (input) => {
    if (!input || input.length < 3) {
      setPredictions([]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.get(
        `https://maps.googleapis.com/maps/api/place/autocomplete/json`,
        {
          params: {
            input: input,
            key: apiKey,
            types: 'address',
            location: '0.3136,32.5810', // Kampala coordinates
            radius: 50000, // 50km radius to include Wakiso, Mukono, Entebbe
          }
        }
      );
      
      setPredictions(response.data.predictions || []);
    } catch (error) {
      console.error('Error fetching predictions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = async (placeId) => {
    try {
      const response = await axios.get(
        `https://maps.googleapis.com/maps/api/place/details/json`,
        {
          params: {
            placeid: placeId,
            key: apiKey,
            fields: 'formatted_address,geometry,name'
          }
        }
      );
      
      if (response.data.result && onPlaceSelect) {
        onPlaceSelect({
          description: response.data.result.formatted_address,
          geometry: {
            location: {
              lat: response.data.result.geometry.location.lat,
              lng: response.data.result.geometry.location.lng
            }
          }
        });
        setPredictions([]); // Clear predictions after selection
        Keyboard.dismiss(); // Dismiss keyboard
      }
    } catch (error) {
      console.error('Error fetching place details:', error);
    }
  };

  const handleTextChange = (text) => {
    onChangeText(text);
    
    // Clear previous timer
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    
    // Set new timer for debouncing
    setDebounceTimer(
      setTimeout(() => {
        fetchPredictions(text);
      }, 300) // Reduced debounce time for better UX
    );
  };

  return (
    <View style={styles.container}>
      <TextInput
        value={value}
        onChangeText={handleTextChange}
        placeholder={placeholder}
        style={styles.input}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setTimeout(() => setIsFocused(false), 200)} // Small delay to allow selection
      />
      
      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#27ae60" />
        </View>
      )}
      
      {isFocused && predictions.length > 0 && (
        <View style={styles.predictionsContainer}>
          <FlatList
            data={predictions}
            keyExtractor={(item) => item.place_id}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={styles.predictionItem}
                onPress={() => handleSelect(item.place_id)}
              >
                <Text style={styles.predictionText}>{item.description}</Text>
              </TouchableOpacity>
            )}
            style={styles.predictionsList}
            keyboardShouldPersistTaps="handled"
            // Add these props to fix the nesting issue
            nestedScrollEnabled={true}
            scrollEnabled={false}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    zIndex: 1000, // Ensure it appears above other elements
  },
  input: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
  },
  loadingContainer: {
    padding: 10,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderTopWidth: 0,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  predictionsContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderTopWidth: 0,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    maxHeight: 200,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  predictionItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  predictionText: {
    fontSize: 14,
  },
});

export default CustomAutocomplete;