import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  StyleSheet, 
  Alert,
  ActivityIndicator,
  TextInput,
  Keyboard
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useCart } from '../contexts/CartContext';
import axios from 'axios';
import DeliveryOptions from '../components/Checkout/DeliveryOptions';
import PaymentMethods from '../components/Checkout/PaymentMethods';
import OrderSummary from '../components/Checkout/OrderSummary';
import { getAuthToken, fetchAuthenticatedUser } from '../utils/auth';
import Constants from 'expo-constants';

// Get backend URL from environment variables
const BASE_URL = Constants.expoConfig?.extra?.backendUrl;

const CheckoutScreen = () => {
  const navigation = useNavigation();
  const { cartItems, getTotalCartAmount, clearCart } = useCart();
  
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [location, setLocation] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash_on_delivery');
  const [deliveryOption, setDeliveryOption] = useState('deliver');
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [deliveryTime, setDeliveryTime] = useState('now');
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [delivererNumber, setDelivererNumber] = useState('');

  // Add safe access to cartItems
  const safeCartItems = cartItems || [];
  const subtotal = getTotalCartAmount();
  const serviceFee = subtotal * 0.07;
  const totalAmount = subtotal + serviceFee + deliveryFee;

  useEffect(() => {
    const checkAuth = async () => {
      const user = await fetchAuthenticatedUser();
      if (!user) {
        Alert.alert(
          'Login Required',
          'You need to log in to proceed to checkout',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Login', onPress: () => navigation.navigate('Account') }
          ]
        );
        return;
      }
      setUser(user);
      setPhone(user.phone || '');
      // Set location based on delivery option
      if (deliveryOption === 'pickup') {
        setLocation('Pickup');
      } else {
        setLocation(user.address || '');
      }
    };

    checkAuth();
  }, []);

  const validatePhone = (value) => {
    const ugandanPhoneRegex = /^(?:\+2567\d{8}|07\d{8})$/;
    if (!ugandanPhoneRegex.test(value)) {
      setError('Invalid Ugandan phone number! Use +2567XXXXXXXX or 07XXXXXXXX');
    } else {
      setError('');
    }
    setPhone(value);
  };

  const handleCheckout = async () => {
    // Use safeCartItems instead of cartItems
    if (safeCartItems.length === 0) {
      Alert.alert('Error', 'Your cart is empty');
      return;
    }

    if (!phone || error) {
      Alert.alert('Error', 'Please enter a valid phone number');
      return;
    }

    if (deliveryOption === 'deliver' && !location) {
      Alert.alert('Error', 'Please enter your delivery location');
      return;
    }

    setIsLoading(true);
    try {
      const token = await getAuthToken();
      const checkoutData = {
        phone,
        location,
        paymentMethod,
        subtotal,
        serviceFee,
        totalAmount,
        deliveryOption,
        deliveryFee,
        deliveryTime,
        cartData: safeCartItems.map(item => ({
          _id: item._id,
          quantity: item.quantity,
          selectedSize: item.selectedSize,
          measurement: item.measurement
        })),
      };

      const response = await axios.post(
        `${BASE_URL}/checkout`,
        checkoutData,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setDelivererNumber(response.data.deliveryContact || '+256 708853662');
        
        // Clear cart after successful checkout
        await axios.post(
          `${BASE_URL}/clearcart`,
          {},
          { headers: { 'Authorization': `Bearer ${token}` } }
        );
        clearCart();
        
        Alert.alert(
          'Order Placed',
          `Your order has been placed successfully!\n\nDeliverer's contact: ${response.data.deliveryContact || '+256 708853662'}`,
          [{ text: 'OK', onPress: () => navigation.navigate('Home') }]
        );
      } else {
        Alert.alert('Error', response.data.message || 'Checkout failed');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      if (error.response?.status === 401) {
        Alert.alert('Session Expired', 'Please login again');
        navigation.navigate('Account');
      } else {
        Alert.alert('Error', 'An error occurred during checkout');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#27ae60" />
        <Text style={styles.loadingText}>Loading checkout...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container} 
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.sectionTitle}>Delivery Information</Text>
      
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          style={[styles.input, error ? styles.inputError : null]}
          value={phone}
          onChangeText={validatePhone}
          placeholder="07XXXXXXXX or +2567XXXXXXXX"
          keyboardType="phone-pad"
          onBlur={() => Keyboard.dismiss()}
        />
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </View>

      <DeliveryOptions 
        deliveryOption={deliveryOption}
        setDeliveryOption={setDeliveryOption}
        location={location}
        setLocation={setLocation}
        setDeliveryFee={setDeliveryFee}
      />

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Delivery Time</Text>
        <View style={styles.deliveryTimeContainer}>
          {['now', 'morning', 'afternoon', 'evening'].map((time) => (
            <TouchableOpacity
              key={time}
              style={[
                styles.deliveryTimeButton,
                deliveryTime === time && styles.selectedDeliveryTime
              ]}
              onPress={() => {
                setDeliveryTime(time);
                Keyboard.dismiss();
              }}
            >
              <Text style={[
                styles.deliveryTimeText,
                deliveryTime === time && styles.selectedDeliveryTimeText
              ]}>
                {time.charAt(0).toUpperCase() + time.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <PaymentMethods 
        paymentMethod={paymentMethod}
        setPaymentMethod={setPaymentMethod}
      />

      <OrderSummary 
        subtotal={subtotal}
        serviceFee={serviceFee}
        deliveryFee={deliveryFee}
        totalAmount={totalAmount}
      />

      <TouchableOpacity 
        style={[styles.checkoutButton, isLoading && styles.checkoutButtonDisabled]}
        onPress={handleCheckout}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.checkoutButtonText}>
            {paymentMethod === 'cash_on_delivery' ? 'Place Order' : 'Proceed to Payment'}
          </Text>
        )}
      </TouchableOpacity>

      {delivererNumber && (
        <View style={styles.deliveryInfo}>
          <Text style={styles.deliveryInfoText}>
            Deliverer's Contact: {delivererNumber}
          </Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6c757d',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    marginBottom: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#495057',
  },
  input: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
  },
  inputError: {
    borderColor: '#dc3545',
  },
  errorText: {
    color: '#dc3545',
    marginTop: 5,
    fontSize: 14,
  },
  deliveryTimeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  deliveryTimeButton: {
    padding: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 10,
    width: '48%',
    alignItems: 'center',
  },
  selectedDeliveryTime: {
    borderColor: '#27ae60',
    backgroundColor: '#27ae60',
  },
  deliveryTimeText: {
    fontSize: 14,
    color: '#6c757d',
  },
  selectedDeliveryTimeText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  checkoutButton: {
    backgroundColor: '#27ae60',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  checkoutButtonDisabled: {
    backgroundColor: '#6c757d',
  },
  checkoutButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  deliveryInfo: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#e8f5e9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#27ae60',
  },
  deliveryInfoText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
  },
});

export default CheckoutScreen;