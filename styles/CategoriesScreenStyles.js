import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingTop: 15,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f2f5', // Changed to match HomeScreen
    borderRadius: 25,
    marginHorizontal: 15,
    marginVertical: 10,
    paddingHorizontal: 15,
    height: 50,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    paddingVertical: 0,
  },
  searchIcon: {
    padding: 10,
  },
  searchIconImage: {
    width: 20,
    height: 20,
    tintColor: null, // Added to match HomeScreen
  },
  backButton: {
    padding: 10,
    marginHorizontal: 15,
    marginBottom: 10,
  },
  backButtonText: {
    fontSize: 16,
    color: '#27ae60',
    fontWeight: '600',
  },
  categoryHeaderContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  categoryImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 10,
  },
  categoryHeaderTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  productsContainer: {
    paddingHorizontal: 10,
  },
  
  // UPDATED: Use the same product card style as HomeScreen for consistency
  productCard: {
    width: 160, // Fixed width like HomeScreen
    backgroundColor: '#fff',
    borderRadius: 10,
    marginRight: 15, // Only right margin for horizontal scrolling
    padding: 10,
    elevation: 2,
  },
  productImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: '#f5f5f5',
  },
  productInfo: {
    marginTop: 5,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 5,
    color: '#2c3e50',
  },
  productPrice: {
    fontSize: 14,
    color: '#27ae60',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  productMeasurement: {
    fontSize: 12,
    color: '#7f8c8d',
    marginBottom: 10,
  },
  cartButton: {
    backgroundColor: '#27ae60',
    borderRadius: 5,
    padding: 8,
    alignItems: 'center',
  },
  cartButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#7f8c8d',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#e74c3c',
    marginBottom: 20,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  retryButton: {
    backgroundColor: '#3498db',
    borderRadius: 5,
    padding: 12,
    paddingHorizontal: 25,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  // Category section styles - UPDATED to match HomeScreen
  categorySection: {
    marginBottom: 25,
  },
  categoryHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    paddingHorizontal: 15,
  },
  categoryThumbnail: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    color: '#2c3e50',
  },
  viewAllText: {
    color: '#27ae60',
    fontSize: 14,
    fontWeight: '500',
  },
  horizontalList: {
    paddingHorizontal: 15,
    paddingVertical: 5, // Added vertical padding to match HomeScreen
  },
  categoriesContainer: {
    paddingBottom: 20,
  },
  
  // NEW: Add section title style to match HomeScreen
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 15,
    marginVertical: 10,
    color: '#2c3e50',
  },
});