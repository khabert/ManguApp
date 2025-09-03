// CategoriesScreen.js
import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, ActivityIndicator, TextInput } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { getAllProducts } from '../utils/api';
import styles from '../styles/CategoriesScreenStyles';

const CategoriesScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const { category } = route.params || {};

  // If no category is passed, show all categories with sample products
  const isAllCategoriesView = !category;

  const fetchProducts = async () => {
    try {
      const data = await getAllProducts();
      
      if (isAllCategoriesView) {
        // Show all categories with 6 products each
        setProducts(data);
        setFilteredProducts(data);
      } else {
        // Filter by specific category
        const filteredProducts = data.filter(
          product => product.category.toLowerCase() === category.toLowerCase()
        );
        setProducts(filteredProducts);
        setFilteredProducts(filteredProducts);
      }
      setError(null);
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [category]);

  useEffect(() => {
    if (searchQuery) {
      const filtered = products.filter(product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts(products);
    }
  }, [searchQuery, products]);

  const getCategoryImage = (category) => {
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
  };

  // Group products by category for all categories view
  const groupProductsByCategory = () => {
    const grouped = {};
    filteredProducts.forEach(product => {
      if (!grouped[product.category]) {
        grouped[product.category] = [];
      }
      if (grouped[product.category].length < 6) {
        grouped[product.category].push(product);
      }
    });
    return grouped;
  };

  const renderProduct = ({ item }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => navigation.navigate('ProductDetails', { product: item })}
    >
      <Image 
        source={{ uri: item.image }} 
        style={styles.productImage}
        defaultSource={require('../assets/logo.png')}
      />
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.productPrice}>UGX {item.price.toLocaleString()}</Text>
        <Text style={styles.productMeasurement}>{item.measurement}</Text>
        <TouchableOpacity 
          style={styles.cartButton}
          onPress={() => console.log('Add to cart:', item)}
        >
          <Text style={styles.cartButtonText}>Add to Cart</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderCategorySection = (categoryName, categoryProducts) => (
    <View key={categoryName} style={styles.categorySection}>
      <TouchableOpacity 
        style={styles.categoryHeaderRow}
        onPress={() => navigation.navigate('CategoriesMain', { category: categoryName })}
      >
        <Image
          source={getCategoryImage(categoryName)}
          style={styles.categoryThumbnail}
        />
        <Text style={styles.categoryTitle}>{categoryName}</Text>
        <Text style={styles.viewAllText}>View All →</Text>
      </TouchableOpacity>
      
      <FlatList
        data={categoryProducts}
        renderItem={renderProduct}
        keyExtractor={(item) => item._id.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalList}
        // Add performance optimizations like HomeScreen
        initialNumToRender={3}
        maxToRenderPerBatch={5}
        windowSize={5}
        removeClippedSubviews={true}
      />
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#27ae60" />
        <Text style={styles.loadingText}>
          {isAllCategoriesView ? 'Loading categories...' : `Loading ${category}...`}
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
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
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder={isAllCategoriesView ? "Search all products..." : `Search in ${category}`}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity style={styles.searchIcon}>
          <Image 
            source={require('../assets/search.jpg')} 
            style={styles.searchIconImage}
          />
        </TouchableOpacity>
      </View>

      {isAllCategoriesView ? (
        /* All Categories View */
        <FlatList
          data={Object.entries(groupProductsByCategory())}
          renderItem={({ item: [categoryName, categoryProducts] }) => 
            renderCategorySection(categoryName, categoryProducts)
          }
          keyExtractor={([categoryName]) => categoryName}
          contentContainerStyle={styles.categoriesContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {searchQuery 
                  ? `No products found matching "${searchQuery}"`
                  : 'No products found'}
              </Text>
            </View>
          }
          // Add performance optimizations
          initialNumToRender={2}
          maxToRenderPerBatch={3}
          windowSize={5}
        />
      ) : (
        /* Single Category View */
        <>
          {/* Back to All Categories */}
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.navigate('CategoriesMain')}
          >
            <Text style={styles.backButtonText}>← Back to All Categories</Text>
          </TouchableOpacity>

          {/* Category Header with Image */}
          <View style={styles.categoryHeaderContainer}>
            <Image
              source={getCategoryImage(category)}
              style={styles.categoryImage}
            />
            <Text style={styles.categoryHeaderTitle}>{category}</Text>
          </View>

          {/* Products List */}
          <FlatList
            data={filteredProducts}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.productCard, { 
                  width: '48%', // Grid layout for single category
                  margin: 5,
                  marginRight: 0 // Remove right margin for grid
                }]}
                onPress={() => navigation.navigate('ProductDetails', { product: item })}
              >
                <Image 
                  source={{ uri: item.image }} 
                  style={styles.productImage}
                  defaultSource={require('../assets/logo.png')}
                />
                <View style={styles.productInfo}>
                  <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.productPrice}>UGX {item.price.toLocaleString()}</Text>
                  <Text style={styles.productMeasurement}>{item.measurement}</Text>
                  <TouchableOpacity 
                    style={styles.cartButton}
                    onPress={() => console.log('Add to cart:', item)}
                  >
                    <Text style={styles.cartButtonText}>Add to Cart</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item._id.toString()}
            numColumns={2}
            contentContainerStyle={styles.productsContainer}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                  {searchQuery 
                    ? `No products found matching "${searchQuery}"`
                    : 'No products found in this category'}
                </Text>
              </View>
            }
          />
        </>
      )}
    </View>
  );
};

export default CategoriesScreen;