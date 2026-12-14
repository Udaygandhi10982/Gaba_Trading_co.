import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const stored = localStorage.getItem('gaba-cart');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('gaba-cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addItem = (product, quantity = 1, selectedPacket = null, selectedSize = null, selectedShape = null) => {
    const packet = selectedPacket || (product.packetSizes && product.packetSizes.length > 0 ? product.packetSizes[0] : null);
    const size = selectedSize || (product.sizes && product.sizes.length > 0 ? product.sizes[0] : null);
    const shape = selectedShape || (product.shapes && product.shapes.length > 0 ? product.shapes[0] : null);
    const itemKey = `${product.id}-${size || 'default'}-${shape || 'default'}-${packet || 'default'}`;
    const variantDetail = size && product.variantDetails ? product.variantDetails[size] : null;
    const itemImage = (variantDetail && variantDetail.image) || product.image;
    const itemBrand = (variantDetail && variantDetail.brand) || product.brand;
    const itemWeight = variantDetail && variantDetail.weight;

    setCartItems(prev => {
      const existing = prev.find(item => item.itemKey === itemKey);
      if (existing) {
        return prev.map(item =>
          item.itemKey === itemKey
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          ...product,
          image: itemImage,
          ...(itemBrand ? { brand: itemBrand } : {}),
          ...(itemWeight ? { weight: itemWeight } : {}),
          itemKey,
          selectedPacket: packet,
          selectedSize: size,
          ...(shape ? { selectedShape: shape } : {}),
          quantity,
        },
      ];
    });
  };

  const removeItem = (idOrKey) => {
    setCartItems(prev => prev.filter(item => (item.itemKey || item.id) !== idOrKey));
  };

  const updateQuantity = (idOrKey, quantity) => {
    if (quantity < 1) {
      removeItem(idOrKey);
      return;
    }
    setCartItems(prev =>
      prev.map(item => (item.itemKey || item.id) === idOrKey ? { ...item, quantity } : item)
    );
  };

  const clearCart = () => setCartItems([]);

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const estimatedTotal = cartItems.reduce((sum, item) => {
    if (item.price == null) return sum;
    return sum + item.price * item.quantity;
  }, 0);

  return (
    <CartContext.Provider value={{
      cartItems,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      totalItems,
      estimatedTotal,
      isCartOpen,
      setIsCartOpen,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
