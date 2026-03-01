'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { db } from './firebase';
import { ref, onValue, set, remove, push, get } from 'firebase/database';
import { useAuth } from './AuthContext';
import { toast } from 'sonner';

interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  batchNo: string;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: any, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  totalAmount: number;
  itemCount: number;
  loading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setCartItems([]);
      setLoading(false);
      return;
    }

    const cartRef = ref(db, `cart/${user.uid}/items`);
    const unsubscribe = onValue(cartRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const items = Object.entries(data).map(([id, values]: [string, any]) => ({
          id,
          ...values,
        }));
        setCartItems(items);
      } else {
        setCartItems([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const addToCart = async (product: any, quantity: number = 1) => {
    if (!user) {
      toast.error('Please login to add items to cart');
      return;
    }

    const existingItem = cartItems.find(item => item.productId === product.id);
    
    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (newQuantity > product.stock) {
        toast.warning('Not enough stock available');
        return;
      }
      await set(ref(db, `cart/${user.uid}/items/${existingItem.id}/quantity`), newQuantity);
    } else {
      if (quantity > product.stock) {
        toast.warning('Not enough stock available');
        return;
      }
      const newItemRef = push(ref(db, `cart/${user.uid}/items`));
      await set(newItemRef, {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: quantity,
        image: product.image || '',
        batchNo: product.batchNo || ''
      });
    }
    toast.success(`${product.name} added to cart`);
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    if (!user) return;
    const item = cartItems.find(i => i.productId === productId);
    if (!item) return;

    if (quantity <= 0) {
      await removeFromCart(productId);
      return;
    }

    // Check stock
    const productSnap = await get(ref(db, `products/${productId}`));
    if (productSnap.exists()) {
      const product = productSnap.val();
      if (quantity > product.stock) {
        toast.warning('Max stock reached');
        return;
      }
    }

    await set(ref(db, `cart/${user.uid}/items/${item.id}/quantity`), quantity);
  };

  const removeFromCart = async (productId: string) => {
    if (!user) return;
    const item = cartItems.find(i => i.productId === productId);
    if (item) {
      await remove(ref(db, `cart/${user.uid}/items/${item.id}`));
      toast.info('Item removed from cart');
    }
  };

  const clearCart = async () => {
    if (!user) return;
    await remove(ref(db, `cart/${user.uid}`));
  };

  const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      totalAmount,
      itemCount,
      loading
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
