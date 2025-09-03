import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  Image, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView,
  Alert,
  FlatList
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { getAllProducts } from '../utils/api';
import styles from '../styles/ProductDetailsStyles';
import { useCart } from '../contexts/CartContext';

const ProductDetailsScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { product } = route.params || {};
  const [quantity, setQuantity] = useState(1);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedSize, setSelectedSize] = useState('medium');
  const { addToCart } = useCart();

  if (!product) {
    return (
      <View style={styles.container}>
        <Text>Product not found</Text>
      </View>
    );
  }

  useEffect(() => {
    fetchRelatedProducts();
  }, [product]);

  const fetchRelatedProducts = async () => {
    try {
      setLoading(true);
      const products = await getAllProducts();
      const related = products.filter(
        p => p.category === product?.category && p._id !== product?._id
      ).slice(0, 4);
      setRelatedProducts(related);
    } catch (error) {
      console.error("Error fetching related products:", error);
    } finally {
      setLoading(false);
    }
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

  const handleAddToCart = () => {
    addToCart(product, quantity, product.sizeOptions ? selectedSize : null);
    Alert.alert('Success', 'Product added to cart');
  };

  const renderRelatedProduct = ({ item }) => (
    <TouchableOpacity 
      style={styles.relatedProductCard}
      onPress={() => navigation.replace('ProductDetails', { product: item })}
    >
      <Image 
        source={{ uri: item.image }} 
        style={styles.relatedProductImage}
        defaultSource={require('../assets/logo.png')}
      />
      <Text style={styles.relatedProductName} numberOfLines={1}>{item.name}</Text>
      <Text style={styles.relatedProductPrice}>UGX {item.price.toLocaleString()}</Text>
    </TouchableOpacity>
  );

  const renderSizeOption = (size) => (
    <TouchableOpacity
      key={size}
      style={[
        styles.sizeOption,
        selectedSize === size && styles.selectedSizeOption
      ]}
      onPress={() => setSelectedSize(size)}
    >
      <Text style={[
        styles.sizeText,
        selectedSize === size && styles.selectedSizeText
      ]}>
        {size.charAt(0).toUpperCase() + size.slice(1)}
      </Text>
    </TouchableOpacity>
  );

  // Add null checks for sizeOptions
  const calculateTotalPrice = () => {
    if (!product?.sizeOptions?.[selectedSize]) {
      return (product?.price || 0) * quantity;
    }
    return product.sizeOptions[selectedSize] * quantity;
  };

  const formatPrice = (price) => {
    return price ? `UGX ${price.toLocaleString()}` : 'Price not available';
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Product Images */}
        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: product?.image }} 
            style={styles.mainImage}
            resizeMode="contain"
            defaultSource={require('../assets/logo.png')}
          />
        </View>

        {/* Product Info */}
        <View style={styles.infoContainer}>
          <Text style={styles.productName}>{product?.name || 'Product Name'}</Text>
          
          {/* Rating */}
          <View style={styles.ratingContainer}>
            {[1, 2, 3, 4].map((i) => (
              <Image 
                key={i}
                source={require('../assets/star_icon.jpg')} 
                style={styles.starIcon}
              />
            ))}
            <Image 
              source={require('../assets/star_dull_icon.webp')} 
              style={styles.starIcon}
            />
            <Text style={styles.ratingText}>(111 reviews)</Text>
          </View>

          {/* Price with safety check */}
          <Text style={styles.priceText}>
            {product?.sizeOptions ? 
              formatPrice(product.sizeOptions[selectedSize]) : 
              formatPrice(product?.price)}
            {product?.measurement === 'Kgs' ? ' / kg' : ''}
          </Text>

          {/* Description */}
          <Text style={styles.descriptionText}>
            {product.description || 'Best foods for life and strength'}
          </Text>

          {/* Size Options (if available) */}
          {product.sizeOptions && (
            <View style={styles.sizeContainer}>
              <Text style={styles.sectionTitle}>Select Size:</Text>
              <View style={styles.sizeOptionsContainer}>
                {Object.keys(product.sizeOptions).map(renderSizeOption)}
              </View>
            </View>
          )}

          {/* Quantity Selector */}
          <View style={styles.quantityContainer}>
            <Text style={styles.sectionTitle}>Quantity:</Text>
            <View style={styles.quantitySelector}>
              <TouchableOpacity 
                style={styles.quantityButton} 
                onPress={decreaseQuantity}
              >
                <Text style={styles.quantityButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.quantityText}>
                {quantity} {product.measurement === 'Kgs' ? 'kg' : ''}
              </Text>
              <TouchableOpacity 
                style={styles.quantityButton} 
                onPress={increaseQuantity}
              >
                <Text style={styles.quantityButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Total Price */}
          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalPrice}>
              UGX {calculateTotalPrice().toLocaleString()}
            </Text>
          </View>

          {/* Add to Cart Button */}
          <TouchableOpacity 
            style={styles.addToCartButton}
            onPress={handleAddToCart}
          >
            <Text style={styles.addToCartText}>ADD TO CART</Text>
          </TouchableOpacity>

          {/* Product Details */}
          <View style={styles.detailsContainer}>
            <Text style={styles.sectionTitle}>Product Details</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Category:</Text>
              <Text style={styles.detailValue}>{product.category}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Measurement:</Text>
              <Text style={styles.detailValue}>{product.measurement}</Text>
            </View>
          </View>
        </View>

        {/* Related Products */}
        <View style={styles.relatedProductsContainer}>
          <Text style={styles.sectionTitle}>Related Products</Text>
          {loading ? (
            <Text>Loading related products...</Text>
          ) : (
            <FlatList
              horizontal
              data={relatedProducts}
              renderItem={renderRelatedProduct}
              keyExtractor={item => item._id.toString()}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.relatedProductsList}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProductDetailsScreen;