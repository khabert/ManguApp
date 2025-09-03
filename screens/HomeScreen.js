import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, ActivityIndicator, RefreshControl, TextInput, ScrollView } from 'react-native';
import { getAllProducts } from '../utils/api';
import styles from '../styles/HomeScreenStyles';
import { useNavigation } from '@react-navigation/native';
import CartPopup from '../components/CartPopup';

// Create a memoized ProductCard component
const ProductCard = React.memo(({ item, onAddToCart, onPress }) => {
  return (
    <TouchableOpacity
      style={styles.productCard}
      onPress={onPress}
    >
      <Image 
        source={{ uri: item.image }} 
        style={styles.productImage}
        defaultSource={require('../assets/logo.png')}
      />
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.productPrice}>UGX {item.price.toLocaleString()}</Text>
        <TouchableOpacity 
          style={styles.cartButton}
          onPress={(e) => {
            e.stopPropagation();
            onAddToCart(item);
          }}
        >
          <Text style={styles.cartButtonText}>Add to Cart</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
});

const HomeScreen = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showCartPopup, setShowCartPopup] = useState(false);
  const navigation = useNavigation();

  const fetchProducts = async () => {
    try {
      const data = await getAllProducts();
      setProducts(data);
      setError(null);
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err.message || 'Failed to load products. Please check your connection.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchProducts();
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleAddToCart = useCallback((product) => {
    if (!product) return;
    setSelectedProduct(product);
    setShowCartPopup(true);
  }, []);

  const filteredProducts = useMemo(() => {
    if (!searchQuery) return products;
    return products.filter(product =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [products, searchQuery]);

  const productsByCategory = useMemo(() => {
    return filteredProducts.reduce((acc, product) => {
      const category = product.category;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(product);
      return acc;
    }, {});
  }, [filteredProducts]);

  const featuredProducts = filteredProducts.slice(0, 8);

  // Use useCallback for renderItem to prevent recreation
  const renderProduct = useCallback(({ item }) => {
    const handlePress = () => {
      navigation.navigate('ProductDetails', { product: item });
    };

    return (
      <ProductCard
        item={item}
        onAddToCart={handleAddToCart}
        onPress={handlePress}
      />
    );
  }, [navigation, handleAddToCart]);

  const renderCategorySection = useCallback((category) => {
    const categoryProducts = productsByCategory[category] || [];
    if (categoryProducts.length === 0) return null;

    return (
      <View key={category} style={styles.categorySection}>
        <Text style={styles.sectionTitle}>{category}</Text>
        <FlatList
          horizontal
          data={categoryProducts}
          renderItem={renderProduct}
          keyExtractor={(item) => item._id.toString()}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
          // Performance optimizations
          initialNumToRender={3}
          maxToRenderPerBatch={5}
          windowSize={5}
          removeClippedSubviews={true}
        />
      </View>
    );
  }, [productsByCategory, renderProduct]);

  // Helper function to get category images
  const getCategoryImage = useCallback((category) => {
    switch(category.toLowerCase()) {
      case 'fruits':
        return require('../assets/fruits-category.jpg');
      case 'vegetables':
        return require('../assets/vegetables-category.jpg');
      case 'meats & fish':
        return require('../assets/meat-category.jpg');
      case 'spices':
        return require('../assets/spices-category.webp');
      case 'foods':
        return require('../assets/foods-category.webp');
      default:
        return require('../assets/grocery-category.jpg');
    }
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#27ae60" />
        <Text style={styles.loadingText}>Loading products...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={fetchProducts}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchWrapper}>
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search on Mangu Market"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          <TouchableOpacity style={styles.searchIcon}>
            <Image 
              source={require('../assets/search.jpg')} 
              style={styles.searchIconImage}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        }
      >
        {searchQuery ? (
          // Show search results view when searching
          <View style={styles.searchResultsContainer}>
            <Text style={styles.searchResultsTitle}>Search Results</Text>
            {filteredProducts.length === 0 ? (
              <Text style={styles.noResultsText}>No products found matching "{searchQuery}"</Text>
            ) : (
              <FlatList
                data={filteredProducts}
                renderItem={renderProduct}
                keyExtractor={(item) => item._id.toString()}
                numColumns={2}
                scrollEnabled={false}
                contentContainerStyle={styles.searchResultsList}
                // Performance optimizations
                initialNumToRender={8}
                maxToRenderPerBatch={10}
                windowSize={10}
                removeClippedSubviews={true}
              />
            )}
          </View>
        ) : (
          // Show normal home screen when not searching
          <>
            {/* Enhanced Special Offers Banner */}
            <View style={styles.bannerContainer}>
              <Image
                source={require('../assets/special-offer.jpg')}
                style={styles.bannerImage}
              />
              <View style={styles.bannerTextContainer}>
                <Text style={styles.bannerTitle}>Mangu Market Special</Text>
                <Text style={styles.bannerSubtitle}>
                  Get fresh groceries at real market prices with only 7% service fee
                </Text>
                <TouchableOpacity style={styles.bannerButton}>
                  <Text style={styles.bannerButtonText}>Shop Now</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Categories */}
            <Text style={styles.sectionTitle}>Categories</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.categoriesContainer}
            >
              {Object.keys(productsByCategory).map((cat) => (
                <TouchableOpacity 
                  key={cat} 
                  style={styles.categoryBox}
                  onPress={() => navigation.navigate('Categories', { category: cat })}
                >
                  <Image
                    source={getCategoryImage(cat)}
                    style={styles.categoryImage}
                  />
                  <Text style={styles.categoryText}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Featured Products */}
            <View style={styles.categorySection}>
              <Text style={styles.sectionTitle}>Featured Products</Text>
              <FlatList
                horizontal
                data={featuredProducts}
                renderItem={renderProduct}
                keyExtractor={(item) => item._id.toString()}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalList}
                // Performance optimizations
                initialNumToRender={3}
                maxToRenderPerBatch={5}
                windowSize={5}
                removeClippedSubviews={true}
              />
            </View>

            {/* Category Sections */}
            {Object.keys(productsByCategory).map(renderCategorySection)}
          </>
        )}
      </ScrollView>

      {/* CartPopup moved here */}
      <CartPopup 
        product={selectedProduct} 
        visible={showCartPopup} 
        onClose={() => setShowCartPopup(false)} 
      />
    </View>
  );
};

export default HomeScreen;