import React, { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  const addToCart = (product, quantity = 1, selectedSize = null) => {
    if (!product) return;

    setCartItems(prevItems => {
      const isWholeItem = product.measurement === 'Whole';
      const existingItem = prevItems.find(item => 
        item._id === product._id && 
        (!isWholeItem || item.selectedSize === selectedSize)
      );

      if (existingItem) {
        return prevItems.map(item =>
          item._id === product._id && 
          (!isWholeItem || item.selectedSize === selectedSize)
            ? { 
                ...item, 
                quantity: item.quantity + quantity,
                ...(isWholeItem && { sizeOptions: product.sizeOptions })
              }
            : item
        );
      }

      return [
        ...prevItems,
        {
          ...product,
          quantity,
          ...(isWholeItem && {
            selectedSize,
            sizeOptions: product.sizeOptions
          }),
          basePrice: product.price,
        }
      ];
    });
  };

  // In CartContext.js
  const removeFromCart = (productId, selectedSize = null) => {
    setCartItems(prevItems => {
      const items = Array.isArray(prevItems) ? prevItems : [];
      return items.filter(item => 
        !(item._id === productId && 
        (selectedSize === null || item.selectedSize === selectedSize))
      );
    });
  };

  const updateItemQuantity = (productId, newQuantity, selectedSize = null) => {
    setCartItems(prevItems => {
      const items = Array.isArray(prevItems) ? prevItems : [];
      return items.map(item =>
        item._id === productId && 
        (selectedSize === null || item.selectedSize === selectedSize)
          ? { ...item, quantity: Math.max(
              item.measurement === 'Kgs' ? 0.5 : 1, 
              newQuantity
            )}
          : item
      );
    });
  };

  const getTotalCartAmount = () => {
    if (!Array.isArray(cartItems)) return 0;
    
    return cartItems.reduce((total, item) => {
      if (!item) return total;
      
      let price;
      switch(item.measurement) {
        case 'Set':
          price = item.basePrice || 0;
          return total + price * item.quantity;
        case 'Whole':
          price = item.sizeOptions?.[item.selectedSize] || 0;
          return total + (price * item.quantity);
        default: // 'Kgs' or others
          price = item.price || 0;
          return total + (price * item.quantity);
      }
    }, 0);
  };

  const clearCart = () => {
    setCartItems([]);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems: Array.isArray(cartItems) ? cartItems : [],
        addToCart,
        removeFromCart,
        updateItemQuantity,
        getTotalCartAmount,
        clearCart,
        cartCount: Array.isArray(cartItems) 
          ? cartItems.reduce((count, item) => count + (item?.quantity || 0), 0)
          : 0,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};