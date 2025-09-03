import React, { useState, useEffect } from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { useCart } from '../contexts/CartContext';

const CartPopup = ({ product, visible, onClose }) => {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState(null);

  // Reset when product changes
  useEffect(() => {
    setQuantity(1);
    if (product?.measurement === 'Whole' && product.sizeOptions) {
      setSelectedSize(Object.keys(product.sizeOptions)[0]);
    } else {
      setSelectedSize(null);
    }
  }, [product]);

  if (!product || !visible) return null;

  const handleAddToCart = () => {
    addToCart(
      product, 
      quantity, 
      product.measurement === 'Whole' ? selectedSize : null
    );
    onClose();
  };

  const increaseQuantity = () => {
    setQuantity(prev => {
      if (product.measurement === 'Kgs') return prev + 0.5;
      return prev + 1;
    });
  };

  const decreaseQuantity = () => {
    setQuantity(prev => {
      if (product.measurement === 'Kgs' && prev > 0.5) return prev - 0.5;
      if (prev > 1) return prev - 1;
      return prev;
    });
  };

  // Calculate price based on measurement type
  const totalPrice = product.measurement === 'Whole' 
    ? (product.sizeOptions?.[selectedSize] || 0) * quantity
    : (product.price || 0) * quantity;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.popup}>
          {/* Product Header Section */}
          <View style={styles.productHeader}>
            <Image 
              source={{ uri: product.image }} 
              style={styles.productImage}
              defaultSource={require('../assets/logo.png')}
            />
            <View style={styles.productInfo}>
              <Text style={styles.productName} numberOfLines={2}>{product.name}</Text>
              <Text style={styles.productMeasurement}>
                {product.measurement === 'Whole' ? 'Per item' : 
                 product.measurement === 'Kgs' ? 'Per kilogram' : 
                 product.measurement === 'Set' ? 'Per set' : ''}
              </Text>
              <Text style={styles.productPrice}>
                UGX {product.measurement === 'Whole' 
                  ? (product.sizeOptions?.[selectedSize] || product.price || 0).toLocaleString()
                  : (product.price || 0).toLocaleString()}
              </Text>
            </View>
          </View>

          <Text style={styles.title}>Customize Your Order</Text>
          
          {/* Size Selection (only for Whole measurement) */}
          {product.measurement === 'Whole' && product.sizeOptions && (
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Select Size:</Text>
              <View style={styles.sizeOptions}>
                {Object.keys(product.sizeOptions).map(size => (
                  <TouchableOpacity
                    key={size}
                    style={[
                      styles.sizeButton,
                      selectedSize === size && styles.selectedSizeButton
                    ]}
                    onPress={() => setSelectedSize(size)}
                  >
                    <Text style={[
                      styles.sizeButtonText,
                      selectedSize === size && styles.selectedSizeText
                    ]}>
                      {size.charAt(0).toUpperCase() + size.slice(1)}
                    </Text>
                    <Text style={[
                      styles.sizePriceText,
                      selectedSize === size && styles.selectedSizeText
                    ]}>
                      UGX {product.sizeOptions[size].toLocaleString()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Quantity Selector */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Quantity:</Text>
            <View style={styles.quantitySelector}>
              <TouchableOpacity 
                style={styles.quantityButton} 
                onPress={decreaseQuantity}
              >
                <Text style={styles.quantityButtonText}>-</Text>
              </TouchableOpacity>
              <View style={styles.quantityDisplay}>
                <Text style={styles.quantityText}>{quantity}</Text>
                <Text style={styles.quantityUnit}>
                  {product.measurement === 'Kgs' ? 'kg' : ''}
                </Text>
              </View>
              <TouchableOpacity 
                style={styles.quantityButton} 
                onPress={increaseQuantity}
              >
                <Text style={styles.quantityButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Order Summary */}
          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Unit Price:</Text>
              <Text style={styles.summaryValue}>
                UGX {product.measurement === 'Whole' 
                  ? (product.sizeOptions?.[selectedSize] || product.price || 0).toLocaleString()
                  : (product.price || 0).toLocaleString()}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Quantity:</Text>
              <Text style={styles.summaryValue}>
                {quantity} {product.measurement === 'Kgs' ? 'kg' : ''}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalPrice}>
                UGX {totalPrice.toLocaleString()}
              </Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={onClose}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.addButton}
              onPress={handleAddToCart}
            >
              <Text style={styles.addButtonText}>Add to Cart</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  popup: {
    width: '90%',
    maxWidth: 400,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  productHeader: {
    flexDirection: 'row',
    marginBottom: 20,
    alignItems: 'center',
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 15,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  productMeasurement: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#27ae60',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  sectionContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#444',
    marginBottom: 10,
  },
  sizeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  sizeButton: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 80,
  },
  selectedSizeButton: {
    borderColor: '#27ae60',
    backgroundColor: '#e8f5e9',
  },
  sizeButtonText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  sizePriceText: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  selectedSizeText: {
    color: '#27ae60',
  },
  quantitySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  quantityButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
  },
  quantityButtonText: {
    fontSize: 20,
    color: '#333',
  },
  quantityDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  quantityText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 5,
  },
  quantityUnit: {
    fontSize: 14,
    color: '#666',
  },
  summaryContainer: {
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 10,
  },
  totalRow: {
    marginTop: 5,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  totalPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#27ae60',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 15,
  },
  cancelButton: {
    flex: 1,
    padding: 15,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  cancelButtonText: {
    color: '#333',
    fontWeight: 'bold',
    fontSize: 16,
  },
  addButton: {
    flex: 1,
    padding: 15,
    backgroundColor: '#27ae60',
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default CartPopup;