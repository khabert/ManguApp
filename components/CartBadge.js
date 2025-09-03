import React from 'react';
import { View, Text } from 'react-native';
import { useCart } from '../contexts/CartContext';

const CartBadge = () => {
  const { cartCount } = useCart();

  if (!cartCount || cartCount <= 0) return null;

  return (
    <View style={{
      position: 'absolute',
      right: -6,
      top: -3,
      backgroundColor: '#27ae60',
      borderRadius: 9,
      width: 18,
      height: 18,
      justifyContent: 'center',
      alignItems: 'center',
    }}>
      <Text style={{ color: 'white', fontSize: 10, fontWeight: 'bold' }}>
        {cartCount > 9 ? '9+' : cartCount}
      </Text>
    </View>
  );
};

export default CartBadge;