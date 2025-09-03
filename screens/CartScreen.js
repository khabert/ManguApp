import React from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  StyleSheet, 
  Image,
  Alert,
  TextInput
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useCart } from '../contexts/CartContext';
import { getAuthToken, fetchAuthenticatedUser } from '../utils/auth';

const CartScreen = () => {
  const navigation = useNavigation();
  const { 
    cartItems = [], 
    removeFromCart, 
    updateItemQuantity, 
    getTotalCartAmount,
    clearCart,
  } = useCart();

  const serviceFee = getTotalCartAmount() * 0.07;
  const deliveryFee = 0; // This will be calculated in checkout
  const totalAmount = getTotalCartAmount() + serviceFee + deliveryFee;

  const renderCartItem = ({ item }) => {
    if (!item) return null;

    let price, itemTotal;
    switch(item.measurement) {
      case 'Set':
        price = item.basePrice || 0;
        itemTotal = item.quantity;
        break;
      case 'Whole':
        price = item.sizeOptions?.[item.selectedSize] || 0;
        itemTotal = price * item.quantity;
        break;
      default:
        price = item.price || 0;
        itemTotal = price * item.quantity;
    }

    return (
      <View style={styles.cartItem}>
        <Image 
          source={{ uri: item.image }} 
          style={styles.cartItemImage}
          defaultSource={require('../assets/logo.png')}
        />
        <View style={styles.cartItemDetails}>
          <Text style={styles.cartItemName}>{item.name}</Text>
          {item.measurement === 'Whole' && item.selectedSize && (
            <Text style={styles.cartItemSize}>Size: {item.selectedSize}</Text>
          )}
          <Text style={styles.cartItemPrice}>
            UGX {price.toLocaleString()}
          </Text>
          
          <View style={styles.quantityContainer}>
            <TouchableOpacity 
              style={styles.quantityButton}
              onPress={() => {
                const newQuantity = item.quantity - (item.measurement === 'Kgs' ? 0.5 : 1);
                if (newQuantity >= (item.measurement === 'Kgs' ? 0.5 : 1)) {
                  updateItemQuantity(item._id, newQuantity, item.selectedSize);
                } else {
                  removeFromCart(item._id, item.selectedSize);
                }
              }}
            >
              <Text style={styles.quantityButtonText}>-</Text>
            </TouchableOpacity>
            
            <Text style={styles.quantityText}>
              {item.quantity} {item.measurement === 'Kgs' ? 'kg' : ''}
            </Text>
            
            <TouchableOpacity 
              style={styles.quantityButton}
              onPress={() => {
                updateItemQuantity(
                  item._id, 
                  item.quantity + (item.measurement === 'Kgs' ? 0.5 : 1),
                  item.selectedSize
                );
              }}
            >
              <Text style={styles.quantityButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <Text style={styles.cartItemTotal}>
          UGX {itemTotal.toLocaleString()}
        </Text>
        
        <TouchableOpacity 
          style={styles.removeButton}
          onPress={() => removeFromCart(item._id, item.selectedSize)}
        >
          <Text style={styles.removeButtonText}>×</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {(Array.isArray(cartItems) ? cartItems : []).length === 0 ? (
        <View style={styles.emptyCart}>
          <Text style={styles.emptyCartText}>Your cart is empty</Text>
          <Text style={styles.emptyCartSubtext}>Add some products to get started</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={Array.isArray(cartItems) ? cartItems : []}
            renderItem={renderCartItem}
            keyExtractor={(item, index) => 
              `${item?._id || 'no-id'}-${item?.selectedSize || 'no-size'}-${index}`
            }
            contentContainerStyle={styles.cartList}
          />

          
          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal:</Text>
              <Text style={styles.summaryValue}>
                UGX {getTotalCartAmount().toLocaleString()}
              </Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Service Fee (7%):</Text>
              <Text style={styles.summaryValue}>
                UGX {serviceFee.toLocaleString()}
              </Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Fee:</Text>
              <Text style={styles.summaryValue}>UGX {deliveryFee.toLocaleString()}</Text>
            </View>
            
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalValue}>
                UGX {totalAmount.toLocaleString()}
              </Text>
            </View>
            
            <TouchableOpacity 
              style={styles.checkoutButton}
              onPress={async () => {
                const token = await getAuthToken();
                if (!token) {
                  Alert.alert(
                    'Login Required',
                    'You need to log in to proceed to checkout',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Login', onPress: () => navigation.navigate('Account') }
                    ]
                  );
                } else {
                  navigation.navigate('Checkout', {
                    deliveryFee: 5000,
                    totalAmount: totalAmount
                  });
                }
              }}
            >
              <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.clearCartButton}
              onPress={clearCart}
            >
              <Text style={styles.clearCartButtonText}>Clear Cart</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  emptyCart: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyCartText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  emptyCartSubtext: {
    fontSize: 16,
    color: '#666',
  },
  cartList: {
    padding: 15,
  },
  cartItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  cartItemImage: {
    width: 60,
    height: 60,
    borderRadius: 5,
  },
  cartItemDetails: {
    flex: 1,
    marginHorizontal: 10,
  },
  cartItemName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  cartItemSize: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  cartItemPrice: {
    fontSize: 14,
    color: '#27ae60',
    marginTop: 5,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  quantityButton: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 15,
  },
  quantityButtonText: {
    fontSize: 18,
  },
  quantityText: {
    marginHorizontal: 10,
    fontSize: 16,
  },
  cartItemTotal: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  removeButton: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  removeButtonText: {
    fontSize: 24,
    color: '#e74c3c',
  },
  summaryContainer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 16,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalRow: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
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
  checkoutButton: {
    backgroundColor: '#27ae60',
    padding: 15,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 20,
  },
  checkoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  clearCartButton: {
    backgroundColor: '#e74c3c',
    padding: 15,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 10,
  },
  clearCartButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default CartScreen;