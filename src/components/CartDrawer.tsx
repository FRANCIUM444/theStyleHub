import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, Trash2, ShoppingBag, CheckCircle2, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/products';
import { sanitizeInput, validateSafeTextField } from '../utils/security';
import { submitSecureCheckout } from '../services/api';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isBagOpen,
    setIsBagOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  } = useStore();

  const [fullName, setFullName] = useState('');
  const [city, setCity] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<
    'atelier_invoice' | 'upi_collect' | 'tokenized_gateway'
  >('atelier_invoice');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderSummary, setOrderSummary] = useState<{
    orderRef: string;
    subtotalINR: number;
    recipient: string;
  } | null>(null);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    const nameErr = validateSafeTextField(fullName, 'Full name', 2, 80);
    if (nameErr) {
      setError(nameErr);
      return;
    }
    const cityErr = validateSafeTextField(city, 'City', 2, 80);
    if (cityErr) {
      setError(cityErr);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await submitSecureCheckout({
        items: cart.map((item) => ({
          productId: item.product.id,
          colorName: item.color.name,
          size: item.size,
          quantity: item.quantity,
        })),
        fullName: sanitizeInput(fullName),
        city: sanitizeInput(city),
        paymentMethod,
      });

      setOrderSummary({
        orderRef: res.orderRef,
        subtotalINR: res.subtotalINR,
        recipient: res.recipient,
      });
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  const closeDrawer = () => {
    setIsBagOpen(false);
    window.setTimeout(() => {
      setOrderSummary(null);
      setError('');
    }, 350);
  };

  return (
    <AnimatePresence>
      {isBagOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeDrawer}
          className="fixed inset-0 z-[80] bg-[#111111]/45 backdrop-blur-sm flex justify-end"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            aria-label="Shopping Bag"
            className="w-full max-w-md h-full bg-[#F4F1EA] text-[#111111] border-l border-[#111111]/12 flex flex-col justify-between"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#111111]/12 flex items-center justify-between">
              <div>
                <p className="font-index text-[9px] tracking-[0.28em] uppercase text-[#7A746A]">
                  ATELIER SELECTION
                </p>
                <h2 className="font-editorial text-2xl tracking-[0.08em] uppercase">
                  SHOPPING BAG ({cartCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close shopping bag"
                className="p-2 border border-[#111111]/15 hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {orderSummary ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <CheckCircle2 className="w-10 h-10 text-[#7A1B24] mb-4" strokeWidth={1.3} />
                  <span className="font-index text-[10px] tracking-[0.28em] uppercase text-[#7A746A]">
                    VERIFIED ORDER · {orderSummary.orderRef}
                  </span>
                  <h3 className="font-editorial text-3xl mt-2 text-[#111111]">
                    Thank You, {orderSummary.recipient}
                  </h3>
                  <p className="font-grotesk text-xs text-[#57524A] mt-2">
                    Confirmed Total: {formatINR(orderSummary.subtotalINR)}
                  </p>
                  <p className="font-grotesk text-xs text-[#57524A] mt-3 max-w-xs leading-relaxed">
                    Your curated garments are reserved for white-glove dispatch. No raw payment card credentials were stored.
                  </p>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    className="mt-8 px-7 py-3.5 bg-[#111111] text-[#F4F1EA] font-index text-[10px] tracking-[0.24em] uppercase cursor-pointer"
                  >
                    CONTINUE EXPLORING
                  </button>
                </div>
              ) : cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-9 h-9 text-[#7A746A] mb-3" strokeWidth={1.2} />
                  <h3 className="font-editorial text-2xl text-[#111111]">Your Bag is Empty</h3>
                  <p className="font-grotesk text-xs text-[#7A746A] mt-2 max-w-xs">
                    Explore our 3D Showroom or The Rail to select pieces for your wardrobe.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#111111]/10">
                  {cart.map((item) => (
                    <div key={item.key} className="py-5 first:pt-0 flex gap-4">
                      <div className="w-20 h-26 bg-[#EAE5DB]/60 border border-[#111111]/10 p-1.5 flex items-center justify-center shrink-0">
                        <img
                          src={item.product.garmentImage}
                          alt={item.product.name}
                          className="max-h-full w-auto object-contain blend-ivory"
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-editorial text-lg leading-tight text-[#111111]">
                              {item.product.name}
                            </h4>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.key)}
                              aria-label={`Remove ${item.product.name}`}
                              className="text-[#7A746A] hover:text-[#111111] p-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="mt-1.5 flex items-center gap-2 font-index text-[10px] tracking-[0.14em] uppercase text-[#7A746A]">
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-[#111111]/20"
                              style={{ backgroundColor: item.color.hex }}
                            />
                            <span>{item.color.name}</span>
                            <span>·</span>
                            <span>SIZE {item.size}</span>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#111111]/20">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.key, -1)}
                              aria-label="Decrease quantity"
                              className="px-2 py-1 hover:bg-[#111111]/5 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-index text-[11px] w-7 text-center">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.key, 1)}
                              aria-label="Increase quantity"
                              className="px-2 py-1 hover:bg-[#111111]/5 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="font-grotesk text-sm font-medium text-[#111111]">
                            {formatINR(item.product.priceINR * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer Checkout Form */}
            {cart.length > 0 && !orderSummary && (
              <form
                onSubmit={handleCheckout}
                noValidate
                className="p-6 border-t border-[#111111]/12 bg-[#FAF8F3] space-y-3"
              >
                <div className="space-y-2">
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="RECIPIENT FULL NAME"
                    maxLength={80}
                    className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#111111]/20 font-index text-[11px] tracking-[0.14em] focus:outline-none focus:border-[#111111]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="DELIVERY CITY"
                      maxLength={80}
                      className="w-full px-3.5 py-2.5 bg-[#F4F1EA] border border-[#111111]/20 font-index text-[11px] tracking-[0.14em] focus:outline-none focus:border-[#111111]"
                    />
                    <select
                      value={paymentMethod}
                      onChange={(e) =>
                        setPaymentMethod(
                          e.target.value as 'atelier_invoice' | 'upi_collect' | 'tokenized_gateway'
                        )
                      }
                      aria-label="Settlement method"
                      className="w-full px-2.5 py-2.5 bg-[#F4F1EA] border border-[#111111]/20 font-index text-[10px] tracking-[0.12em] focus:outline-none focus:border-[#111111]"
                    >
                      <option value="atelier_invoice">ATELIER INVOICE</option>
                      <option value="upi_collect">UPI COLLECT</option>
                      <option value="tokenized_gateway">TOKENIZED PAY</option>
                    </select>
                  </div>
                </div>

                {error && (
                  <p className="font-index text-[10px] tracking-[0.12em] text-[#7A1B24]">{error}</p>
                )}

                <div className="space-y-1 pt-1">
                  <div className="flex justify-between font-index text-[10px] tracking-[0.2em] uppercase text-[#7A746A]">
                    <span>WHITE-GLOVE SHIPPING</span>
                    <span>COMPLIMENTARY</span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="font-index text-xs tracking-[0.22em] uppercase">SUBTOTAL</span>
                    <span className="font-grotesk text-xl font-medium">
                      {formatINR(cartSubtotal)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 bg-[#111111] text-[#F4F1EA] font-grotesk text-xs tracking-[0.24em] uppercase flex items-center justify-center gap-2 hover:bg-[#7A1B24] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <span>{submitting ? 'VERIFYING...' : 'COMPLETE RESERVATION'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
