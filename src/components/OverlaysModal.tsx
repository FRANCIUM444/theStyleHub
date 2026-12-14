import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Search,
  Heart,
  ShoppingBag,
  User,
  CheckCircle2,
  ArrowRight,
  LogOut,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/products';
import {
  hasUnsafeInput,
  sanitizeInput,
  validateEmail,
  validatePasswordStrength,
  validateSafeTextField,
} from '../utils/security';
import {
  fetchSessionUser,
  loginUser,
  logoutUser,
  signupUser,
  submitSecureCheckout,
  type AuthUser,
} from '../services/api';

export const OverlaysModal: React.FC = () => {
  const {
    products,
    isSearchOpen,
    setIsSearchOpen,
    isWishlistOpen,
    setIsWishlistOpen,
    isAccountOpen,
    setIsAccountOpen,
    buyNowTarget,
    closeBuyNow,
    wishlistIds,
    toggleWishlist,
    addToBag,
    selectProduct,
    setInspectedProduct,
  } = useStore();

  // Search state
  const [query, setQuery] = useState('');
  const searchWarning = hasUnsafeInput(query) ? 'Unsafe characters are not permitted in search.' : '';

  // Express Buy Now state
  const [customerName, setCustomerName] = useState('');
  const [customerCity, setCustomerCity] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<
    'atelier_invoice' | 'upi_collect' | 'tokenized_gateway'
  >('atelier_invoice');
  const [expressSubmitting, setExpressSubmitting] = useState(false);
  const [expressOrderRef, setExpressOrderRef] = useState<string | null>(null);
  const [expressTotal, setExpressTotal] = useState<number | null>(null);
  const [buyNowError, setBuyNowError] = useState('');

  // Secure Account / Auth state
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  useEffect(() => {
    fetchSessionUser().then((u) => {
      if (u) setAuthUser(u);
    });
  }, []);

  const filteredProducts = useMemo(() => {
    if (hasUnsafeInput(query)) return [];
    const q = sanitizeInput(query).toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.colors.some((c) => c.name.toLowerCase().includes(q))
    );
  }, [query, products]);

  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds]
  );

  const handleExpressCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyNowTarget) return;

    const nameErr = validateSafeTextField(customerName, 'Full name', 2, 80);
    if (nameErr) {
      setBuyNowError(nameErr);
      return;
    }
    const cityErr = validateSafeTextField(customerCity, 'Delivery city', 2, 80);
    if (cityErr) {
      setBuyNowError(cityErr);
      return;
    }

    setBuyNowError('');
    setExpressSubmitting(true);
    try {
      const res = await submitSecureCheckout({
        items: [
          {
            productId: buyNowTarget.product.id,
            colorName: buyNowTarget.color.name,
            size: buyNowTarget.size,
            quantity: buyNowTarget.quantity,
          },
        ],
        fullName: sanitizeInput(customerName),
        city: sanitizeInput(customerCity),
        paymentMethod,
      });
      setExpressOrderRef(res.orderRef);
      setExpressTotal(res.subtotalINR);
    } catch (err) {
      setBuyNowError(err instanceof Error ? err.message : 'Unable to process reservation.');
    } finally {
      setExpressSubmitting(false);
    }
  };

  const resetBuyNow = () => {
    closeBuyNow();
    window.setTimeout(() => {
      setExpressOrderRef(null);
      setExpressTotal(null);
      setCustomerName('');
      setCustomerCity('');
      setBuyNowError('');
    }, 300);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailErr = validateEmail(authEmail);
    if (emailErr) {
      setAuthError(emailErr);
      return;
    }

    if (authMode === 'signup') {
      const nameErr = validateSafeTextField(authName, 'Full name', 2, 80);
      if (nameErr) {
        setAuthError(nameErr);
        return;
      }
      const passErr = validatePasswordStrength(authPassword);
      if (passErr) {
        setAuthError(passErr);
        return;
      }
    } else if (!authPassword) {
      setAuthError('Please enter your password.');
      return;
    }

    setAuthError('');
    setAuthBusy(true);
    try {
      const user =
        authMode === 'signup'
          ? await signupUser({
              fullName: sanitizeInput(authName),
              email: sanitizeInput(authEmail),
              password: authPassword,
            })
          : await loginUser({
              email: sanitizeInput(authEmail),
              password: authPassword,
            });

      setAuthUser(user);
      setAuthPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication could not be completed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } finally {
      setAuthUser(null);
    }
  };

  return (
    <>
      {/* 1. SEARCH OVERLAY */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSearchOpen(false)}
            className="fixed inset-0 z-[85] bg-[#111111]/55 backdrop-blur-md flex items-start justify-center pt-16 sm:pt-24 px-4"
          >
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl bg-[#F4F1EA] border border-[#111111]/15 p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-center gap-3 pb-4 border-b border-[#111111]/15">
                <Search className="w-5 h-5 text-[#7A746A]" strokeWidth={1.5} />
                <input
                  type="text"
                  autoFocus
                  maxLength={80}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="SEARCH BLAZER, SILK DRESS, CASHMERE COAT, MEN..."
                  className="flex-1 bg-transparent font-index text-xs sm:text-sm tracking-[0.14em] text-[#111111] placeholder:text-[#7A746A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  aria-label="Close search"
                  className="p-1.5 hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {searchWarning && (
                <p className="mt-2 font-index text-[10px] tracking-[0.14em] text-[#7A1B24]">
                  {searchWarning}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {['Blazer', 'White Shirt', 'Trousers', 'Cashmere', 'Silk', 'Jacket', 'Knit'].map(
                  (tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setQuery(tag)}
                      className="px-3 py-1 border border-[#111111]/15 font-index text-[10px] tracking-[0.18em] uppercase hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                    >
                      {tag}
                    </button>
                  )
                )}
              </div>

              <div className="mt-6 max-h-[52vh] overflow-y-auto divide-y divide-[#111111]/10">
                {filteredProducts.length === 0 ? (
                  <p className="py-10 text-center font-grotesk text-sm text-[#7A746A]">
                    No matching silhouettes found.
                  </p>
                ) : (
                  filteredProducts.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setIsSearchOpen(false);
                        selectProduct(p.id);
                        setInspectedProduct(p);
                      }}
                      className="w-full py-3.5 px-2 flex items-center justify-between gap-4 hover:bg-[#EAE5DB]/60 transition-colors text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-16 bg-white/70 border border-[#111111]/10 p-1 flex items-center justify-center">
                          <img
                            src={p.garmentImage}
                            alt={p.shortName}
                            className="max-h-full w-auto object-contain blend-ivory"
                          />
                        </div>
                        <div>
                          <span className="font-index text-[9px] tracking-[0.22em] uppercase text-[#7A746A]">
                            {p.category} · {p.sku}
                          </span>
                          <h4 className="font-editorial text-xl text-[#111111]">{p.name}</h4>
                        </div>
                      </div>
                      <span className="font-grotesk text-sm font-medium text-[#111111]">
                        {formatINR(p.priceINR)}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. WISHLIST DRAWER */}
      <AnimatePresence>
        {isWishlistOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsWishlistOpen(false)}
            className="fixed inset-0 z-[80] bg-[#111111]/45 backdrop-blur-sm flex justify-end"
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md h-full bg-[#F4F1EA] border-l border-[#111111]/12 flex flex-col"
            >
              <div className="px-6 py-5 border-b border-[#111111]/12 flex items-center justify-between">
                <div>
                  <p className="font-index text-[9px] tracking-[0.28em] uppercase text-[#7A746A]">
                    SAVED CURATION
                  </p>
                  <h2 className="font-editorial text-2xl tracking-[0.08em] uppercase">
                    WISHLIST ({wishlistProducts.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsWishlistOpen(false)}
                  aria-label="Close wishlist"
                  className="p-2 border border-[#111111]/15 hover:bg-[#111111] hover:text-[#F4F1EA] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {wishlistProducts.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <Heart className="w-8 h-8 text-[#7A746A] mb-3" strokeWidth={1.3} />
                    <p className="font-editorial text-2xl">No Saved Pieces Yet</p>
                    <p className="font-grotesk text-xs text-[#7A746A] mt-2">
                      Tap the heart icon on any garment to archive it here.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#111111]/10">
                    {wishlistProducts.map((item) => (
                      <div key={item.id} className="py-4 flex gap-4 items-center">
                        <div className="w-16 h-20 bg-[#EAE5DB]/60 border border-[#111111]/10 p-1 flex items-center justify-center shrink-0">
                          <img
                            src={item.garmentImage}
                            alt={item.name}
                            className="max-h-full w-auto object-contain blend-ivory"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-editorial text-lg truncate">{item.name}</h4>
                          <p className="font-grotesk text-xs font-medium mt-0.5">
                            {formatINR(item.priceINR)}
                          </p>
                          <div className="mt-2.5 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                addToBag(item, item.colors[0], 'M', 1);
                                setIsWishlistOpen(false);
                              }}
                              className="px-3 py-1.5 bg-[#111111] text-[#F4F1EA] font-index text-[9px] tracking-[0.18em] uppercase inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <ShoppingBag className="w-3 h-3" /> MOVE TO BAG
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleWishlist(item.id)}
                              className="px-2.5 py-1.5 border border-[#111111]/20 font-index text-[9px] tracking-[0.16em] uppercase hover:border-[#111111] cursor-pointer"
                            >
                              REMOVE
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. ACCOUNT / SECURE AUTHENTICATION MODAL */}
      <AnimatePresence>
        {isAccountOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsAccountOpen(false)}
            className="fixed inset-0 z-[85] bg-[#111111]/45 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#F4F1EA] border border-[#111111]/15 p-7 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#111111]/10">
                <div className="flex items-center gap-2.5">
                  <User className="w-4 h-4" />
                  <span className="font-index text-[10px] tracking-[0.26em] uppercase">
                    CLIENT ATELIER PASS
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAccountOpen(false)}
                  aria-label="Close account"
                  className="p-1.5 hover:bg-[#111111] hover:text-[#F4F1EA] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {authUser ? (
                <div className="mt-5">
                  <h3 className="font-editorial text-3xl text-[#111111]">{authUser.fullName}</h3>
                  <p className="font-index text-[10px] tracking-[0.2em] uppercase text-[#7A746A] mt-1">
                    {authUser.email} · {authUser.tier}
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-3 text-center">
                    <div className="p-4 border border-[#111111]/12 bg-[#FAF8F3]">
                      <p className="font-editorial text-3xl">{wishlistIds.length}</p>
                      <p className="font-index text-[9px] tracking-[0.22em] uppercase text-[#7A746A] mt-1">
                        SAVED LOOKS
                      </p>
                    </div>
                    <div className="p-4 border border-[#111111]/12 bg-[#FAF8F3]">
                      <p className="font-editorial text-3xl">M / 38</p>
                      <p className="font-index text-[9px] tracking-[0.22em] uppercase text-[#7A746A] mt-1">
                        TAILORED PROFILE
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAccountOpen(false);
                        setIsWishlistOpen(true);
                      }}
                      className="py-3 bg-[#111111] text-[#F4F1EA] font-index text-[10px] tracking-[0.2em] uppercase cursor-pointer"
                    >
                      SAVED ARCHIVE
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="py-3 border border-[#111111]/25 font-index text-[10px] tracking-[0.2em] uppercase flex items-center justify-center gap-1.5 hover:bg-[#111111] hover:text-[#F4F1EA] cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" /> SIGN OUT
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-5">
                  <div className="grid grid-cols-2 border border-[#111111]/15 mb-5">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setAuthError('');
                      }}
                      className={`py-2.5 font-index text-[10px] tracking-[0.22em] uppercase cursor-pointer ${
                        authMode === 'login'
                          ? 'bg-[#111111] text-[#F4F1EA]'
                          : 'bg-transparent text-[#57524A]'
                      }`}
                    >
                      SIGN IN
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('signup');
                        setAuthError('');
                      }}
                      className={`py-2.5 font-index text-[10px] tracking-[0.22em] uppercase cursor-pointer ${
                        authMode === 'signup'
                          ? 'bg-[#111111] text-[#F4F1EA]'
                          : 'bg-transparent text-[#57524A]'
                      }`}
                    >
                      CREATE ACCOUNT
                    </button>
                  </div>

                  <form onSubmit={handleAuthSubmit} noValidate className="space-y-3">
                    {authMode === 'signup' && (
                      <input
                        type="text"
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        placeholder="FULL NAME"
                        maxLength={80}
                        className="w-full px-4 py-3 bg-[#FAF8F3] border border-[#111111]/20 font-index text-xs tracking-[0.14em] focus:outline-none focus:border-[#111111]"
                      />
                    )}
                    <input
                      type="email"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="EMAIL ADDRESS"
                      maxLength={120}
                      className="w-full px-4 py-3 bg-[#FAF8F3] border border-[#111111]/20 font-index text-xs tracking-[0.14em] focus:outline-none focus:border-[#111111]"
                    />
                    <input
                      type="password"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder={
                        authMode === 'signup'
                          ? 'PASSWORD (8+ CHARS, A-Z, 0-9, SYMBOL)'
                          : 'PASSWORD'
                      }
                      maxLength={72}
                      className="w-full px-4 py-3 bg-[#FAF8F3] border border-[#111111]/20 font-index text-xs tracking-[0.14em] focus:outline-none focus:border-[#111111]"
                    />

                    {authError && (
                      <p className="font-index text-[10px] tracking-[0.12em] text-[#7A1B24]">
                        {authError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={authBusy}
                      className="w-full py-3.5 bg-[#111111] text-[#F4F1EA] font-index text-[10px] tracking-[0.24em] uppercase hover:bg-[#7A1B24] transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {authBusy
                        ? 'AUTHENTICATING...'
                        : authMode === 'signup'
                        ? 'REGISTER CLIENT PASS'
                        : 'ACCESS SHOWROOM'}
                    </button>
                  </form>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. EXPRESS BUY NOW MODAL */}
      <AnimatePresence>
        {buyNowTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={resetBuyNow}
            className="fixed inset-0 z-[90] bg-[#111111]/55 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-[#F4F1EA] border border-[#111111]/15 p-7 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#111111]/12">
                <span className="font-index text-[10px] tracking-[0.28em] uppercase text-[#7A746A]">
                  EXPRESS ATELIER RESERVATION
                </span>
                <button
                  type="button"
                  onClick={resetBuyNow}
                  aria-label="Close express checkout"
                  className="p-1.5 hover:bg-[#111111] hover:text-[#F4F1EA] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {expressOrderRef ? (
                <div className="py-8 text-center">
                  <CheckCircle2
                    className="w-10 h-10 mx-auto text-[#7A1B24] mb-3"
                    strokeWidth={1.3}
                  />
                  <p className="font-index text-[10px] tracking-[0.25em] uppercase text-[#7A746A]">
                    VERIFIED REFERENCE · {expressOrderRef}
                  </p>
                  <h3 className="font-editorial text-3xl mt-2">
                    Piece Reserved for {sanitizeInput(customerName)}
                  </h3>
                  {expressTotal !== null && (
                    <p className="font-grotesk text-xs text-[#111111] mt-1 font-medium">
                      Authorized Total: {formatINR(expressTotal)}
                    </p>
                  )}
                  <p className="font-grotesk text-xs text-[#57524A] mt-2 leading-relaxed">
                    Dispatch scheduled to {sanitizeInput(customerCity)}. Zero raw card or CVV credentials collected.
                  </p>
                  <button
                    type="button"
                    onClick={resetBuyNow}
                    className="mt-6 px-7 py-3 bg-[#111111] text-[#F4F1EA] font-index text-[10px] tracking-[0.24em] uppercase cursor-pointer"
                  >
                    RETURN TO SHOWROOM
                  </button>
                </div>
              ) : (
                <form onSubmit={handleExpressCheckout} noValidate className="mt-5 space-y-4">
                  <div className="flex gap-4 items-center p-3.5 bg-[#FAF8F3] border border-[#111111]/10">
                    <img
                      src={buyNowTarget.product.garmentImage}
                      alt={buyNowTarget.product.name}
                      className="w-16 h-20 object-contain blend-ivory"
                    />
                    <div className="flex-1">
                      <h4 className="font-editorial text-xl">{buyNowTarget.product.name}</h4>
                      <p className="font-index text-[10px] tracking-[0.16em] uppercase text-[#7A746A] mt-0.5">
                        {buyNowTarget.color.name} · SIZE {buyNowTarget.size} · QTY{' '}
                        {buyNowTarget.quantity}
                      </p>
                      <p className="font-grotesk text-sm font-medium mt-1">
                        {formatINR(buyNowTarget.product.priceINR * buyNowTarget.quantity)}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="FULL NAME"
                      maxLength={80}
                      className="w-full px-4 py-3 bg-[#FAF8F3] border border-[#111111]/20 font-index text-xs tracking-[0.14em] focus:outline-none focus:border-[#111111]"
                    />
                    <input
                      type="text"
                      value={customerCity}
                      onChange={(e) => setCustomerCity(e.target.value)}
                      placeholder="DELIVERY CITY (E.G. MUMBAI, DELHI, BENGALURU)"
                      maxLength={80}
                      className="w-full px-4 py-3 bg-[#FAF8F3] border border-[#111111]/20 font-index text-xs tracking-[0.14em] focus:outline-none focus:border-[#111111]"
                    />
                    <select
                      value={paymentMethod}
                      onChange={(e) =>
                        setPaymentMethod(
                          e.target.value as 'atelier_invoice' | 'upi_collect' | 'tokenized_gateway'
                        )
                      }
                      aria-label="Reservation settlement option"
                      className="w-full px-4 py-3 bg-[#FAF8F3] border border-[#111111]/20 font-index text-xs tracking-[0.14em] focus:outline-none focus:border-[#111111]"
                    >
                      <option value="atelier_invoice">ATELIER INVOICE (PAY ON CONCIERGE)</option>
                      <option value="upi_collect">UPI COLLECT REQUEST</option>
                      <option value="tokenized_gateway">TOKENIZED HOSTED CHECKOUT</option>
                    </select>
                  </div>

                  {buyNowError && (
                    <p className="font-index text-[10px] text-[#7A1B24] tracking-[0.14em]">
                      {buyNowError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={expressSubmitting}
                    className="w-full py-4 bg-[#111111] text-[#F4F1EA] font-grotesk text-xs tracking-[0.22em] uppercase flex items-center justify-center gap-2 hover:bg-[#7A1B24] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <span>
                      {expressSubmitting
                        ? 'AUTHORIZING...'
                        : `CONFIRM ORDER · ${formatINR(
                            buyNowTarget.product.priceINR * buyNowTarget.quantity
                          )}`}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
