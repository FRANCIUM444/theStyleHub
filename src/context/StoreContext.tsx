import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';
import type { CartItem, ColorVariant, Product, SizeOption } from '../types/fashion';
import { PRODUCTS } from '../data/products';

interface StoreContextValue {
  products: Product[];
  activeProduct: Product;
  selectProduct: (id: string) => void;
  selectedColor: ColorVariant;
  setSelectedColor: (color: ColorVariant) => void;
  selectedSize: SizeOption;
  setSelectedSize: (size: SizeOption) => void;
  quantity: number;
  setQuantity: (q: number) => void;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToBag: (product?: Product, color?: ColorVariant, size?: SizeOption, qty?: number) => void;
  updateCartQuantity: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  wishlistIds: string[];
  toggleWishlist: (id: string) => void;
  isWishlisted: (id: string) => boolean;
  isBagOpen: boolean;
  setIsBagOpen: (open: boolean) => void;
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isAccountOpen: boolean;
  setIsAccountOpen: (open: boolean) => void;
  inspectedProduct: Product | null;
  setInspectedProduct: (product: Product | null) => void;
  buyNowTarget: { product: Product; color: ColorVariant; size: SizeOption; quantity: number } | null;
  triggerBuyNow: (product?: Product, color?: ColorVariant, size?: SizeOption, qty?: number) => void;
  closeBuyNow: () => void;
  toast: { message: string; subtext?: string } | null;
  showToast: (message: string, subtext?: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeProductId, setActiveProductId] = useState<string>(PRODUCTS[0].id);
  const [selectedColorMap, setSelectedColorMap] = useState<Record<string, ColorVariant>>({});
  const [selectedSizeMap, setSelectedSizeMap] = useState<Record<string, SizeOption>>({});
  const [quantity, setQuantity] = useState<number>(1);

  const [cart, setCart] = useState<CartItem[]>([
    {
      key: `${PRODUCTS[0].id}__${PRODUCTS[0].colors[0].name}__M`,
      product: PRODUCTS[0],
      color: PRODUCTS[0].colors[0],
      size: 'M',
      quantity: 1,
    },
  ]);

  const [wishlistIds, setWishlistIds] = useState<string[]>(['elegant-dress']);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const [buyNowTarget, setBuyNowTarget] = useState<{
    product: Product;
    color: ColorVariant;
    size: SizeOption;
    quantity: number;
  } | null>(null);
  const [toast, setToast] = useState<{ message: string; subtext?: string } | null>(null);

  const activeProduct = useMemo(
    () => PRODUCTS.find((p) => p.id === activeProductId) ?? PRODUCTS[0],
    [activeProductId]
  );

  const selectedColor = selectedColorMap[activeProduct.id] ?? activeProduct.colors[0];
  const selectedSize = selectedSizeMap[activeProduct.id] ?? 'M';

  const showToast = useCallback((message: string, subtext?: string) => {
    setToast({ message, subtext });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  }, []);

  const selectProduct = useCallback((id: string) => {
    setActiveProductId(id);
    setQuantity(1);
  }, []);

  const setSelectedColor = useCallback(
    (color: ColorVariant) => {
      setSelectedColorMap((prev) => ({ ...prev, [activeProduct.id]: color }));
    },
    [activeProduct.id]
  );

  const setSelectedSize = useCallback(
    (size: SizeOption) => {
      setSelectedSizeMap((prev) => ({ ...prev, [activeProduct.id]: size }));
    },
    [activeProduct.id]
  );

  const addToBag = useCallback(
    (
      product: Product = activeProduct,
      color: ColorVariant = selectedColorMap[product.id] ?? product.colors[0],
      size: SizeOption = selectedSizeMap[product.id] ?? 'M',
      qty: number = quantity
    ) => {
      const key = `${product.id}__${color.name}__${size}`;
      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + qty } : item
          );
        }
        return [...prev, { key, product, color, size, quantity: qty }];
      });
      showToast(`Added to Bag — ${product.shortName}`, `${color.name} · Size ${size} · Qty ${qty}`);
    },
    [activeProduct, selectedColorMap, selectedSizeMap, quantity, showToast]
  );

  const updateCartQuantity = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (id: string) => {
      const prod = PRODUCTS.find((p) => p.id === id);
      setWishlistIds((prev) => {
        const exists = prev.includes(id);
        if (exists) {
          showToast(`Removed from Saved`, prod?.shortName);
          return prev.filter((x) => x !== id);
        }
        showToast(`Saved to Atelier Wishlist`, prod?.shortName);
        return [...prev, id];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback((id: string) => wishlistIds.includes(id), [wishlistIds]);

  const triggerBuyNow = useCallback(
    (
      product: Product = activeProduct,
      color: ColorVariant = selectedColorMap[product.id] ?? product.colors[0],
      size: SizeOption = selectedSizeMap[product.id] ?? 'M',
      qty: number = quantity
    ) => {
      setBuyNowTarget({ product, color, size, quantity: qty });
    },
    [activeProduct, selectedColorMap, selectedSizeMap, quantity]
  );

  const closeBuyNow = useCallback(() => setBuyNowTarget(null), []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.priceINR * item.quantity, 0),
    [cart]
  );

  return (
    <StoreContext.Provider
      value={{
        products: PRODUCTS,
        activeProduct,
        selectProduct,
        selectedColor,
        setSelectedColor,
        selectedSize,
        setSelectedSize,
        quantity,
        setQuantity,
        cart,
        cartCount,
        cartSubtotal,
        addToBag,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        wishlistIds,
        toggleWishlist,
        isWishlisted,
        isBagOpen,
        setIsBagOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        isSearchOpen,
        setIsSearchOpen,
        isAccountOpen,
        setIsAccountOpen,
        inspectedProduct,
        setInspectedProduct,
        buyNowTarget,
        triggerBuyNow,
        closeBuyNow,
        toast,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
};
