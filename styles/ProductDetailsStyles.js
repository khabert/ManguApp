import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centerContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 18,
    color: '#ff4444',
  },
  scrollContainer: {
    paddingBottom: 30,
  },
  imageContainer: {
    height: 320,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  mainImage: {
    width: '80%',
    height: '80%',
    resizeMode: 'contain',
  },
  infoContainer: {
    padding: 20,
    paddingTop: 15,
  },
  productName: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
    color: '#333',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  starIcon: {
    width: 18,
    height: 18,
    marginRight: 2,
    tintColor: '#FFD700',
  },
  ratingText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
  },
  priceText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#27ae60',
    marginBottom: 16,
  },
  descriptionText: {
    fontSize: 15,
    color: '#555',
    marginBottom: 20,
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  sizeContainer: {
    marginBottom: 20,
  },
  sizeOptionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  sizeOption: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginRight: 10,
    marginBottom: 10,
    minWidth: 80,
    alignItems: 'center',
  },
  selectedSizeOption: {
    borderColor: '#27ae60',
    backgroundColor: '#e8f5e9',
  },
  sizeText: {
    fontSize: 15,
    fontWeight: '500',
  },
  selectedSizeText: {
    color: '#27ae60',
  },
  sizePriceText: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  quantityContainer: {
    marginBottom: 20,
  },
  quantitySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  quantityButton: {
    width: 42,
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
  },
  quantityButtonText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  quantityText: {
    marginHorizontal: 15,
    fontSize: 17,
    minWidth: 60,
    textAlign: 'center',
    fontWeight: '500',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  totalLabel: {
    fontSize: 17,
    fontWeight: '600',
  },
  totalPrice: {
    fontSize: 17,
    fontWeight: '700',
    color: '#27ae60',
  },
  addToCartButton: {
    backgroundColor: '#27ae60',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 25,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  addToCartText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  detailsContainer: {
    marginBottom: 30,
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 15,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  detailLabel: {
    width: 120,
    fontSize: 15,
    color: '#666',
  },
  detailValue: {
    fontSize: 15,
    fontWeight: '500',
    flex: 1,
  },
  relatedProductsContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  relatedProductsList: {
    paddingTop: 5,
    paddingBottom: 10,
  },
  relatedProductCard: {
    width: 160,
    marginRight: 15,
  },
  relatedProductImage: {
    width: 160,
    height: 160,
    borderRadius: 10,
    marginBottom: 8,
    backgroundColor: '#f8f9fa',
  },
  relatedProductName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
    color: '#333',
  },
  relatedProductPrice: {
    fontSize: 15,
    fontWeight: '600',
    color: '#27ae60',
  },
  noRelatedProducts: {
    textAlign: 'center',
    color: '#666',
    marginTop: 10,
  },
});