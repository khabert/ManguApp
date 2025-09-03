import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const OrderSummary = ({ subtotal, serviceFee, deliveryFee, totalAmount }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Order Summary</Text>
      
      <View style={styles.summaryRow}>
        <Text style={styles.label}>Subtotal:</Text>
        <Text style={styles.value}>UGX {subtotal.toLocaleString()}</Text>
      </View>
      
      <View style={styles.summaryRow}>
        <Text style={styles.label}>Service Fee (7%):</Text>
        <Text style={styles.value}>UGX {serviceFee.toLocaleString()}</Text>
      </View>
      
      <View style={styles.summaryRow}>
        <Text style={styles.label}>Delivery Fee:</Text>
        <Text style={styles.value}>UGX {deliveryFee.toLocaleString()}</Text>
      </View>
      
      <View style={[styles.summaryRow, styles.totalRow]}>
        <Text style={styles.totalLabel}>Total:</Text>
        <Text style={styles.totalValue}>UGX {totalAmount.toLocaleString()}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  label: {
    fontSize: 16,
    color: '#555',
  },
  value: {
    fontSize: 16,
    fontWeight: '500',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
    marginTop: 5,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#27ae60',
  },
});

export default OrderSummary;