import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';

const PaymentMethods = ({ paymentMethod, setPaymentMethod }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Payment Method</Text>
      
      <TouchableOpacity
        style={[
          styles.paymentOption,
          paymentMethod === 'cash_on_delivery' && styles.selectedOption
        ]}
        onPress={() => setPaymentMethod('cash_on_delivery')}
      >
        <Text style={styles.optionText}>Cash on Delivery</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[
          styles.paymentOption,
          paymentMethod === 'mobile_money' && styles.selectedOption,
          { opacity: 0.5 }
        ]}
        onPress={() => {
          Alert.alert(
            'Mobile Money Payment',
            'This payment method is currently unavailable. Please use Cash on Delivery.'
          );
        }}
        disabled={true}
      >
        <Text style={styles.optionText}>Mobile Money (Coming Soon)</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  paymentOption: {
    padding: 15,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 10,
  },
  selectedOption: {
    borderColor: '#27ae60',
    backgroundColor: '#e8f5e9',
  },
  optionText: {
    fontSize: 16,
  },
});

export default PaymentMethods;