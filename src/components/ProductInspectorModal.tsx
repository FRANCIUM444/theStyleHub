import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, ShoppingBag, ArrowUpRight, Minus, Plus, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/products';
import type { ColorVariant, Product, SizeOption } from '../types/fashion';

const InspectorContent: React.FC<{
  product: Product;
  onClose: () => void;
}> = ({ product, onClose }) => {
  const { selectProduct, addToBag, triggerBuyNow, toggleWishlist, isWishlisted } = useStore();

  const [color, setColor] = useState<ColorVariant>(product.colors[0]);
  const [size, setSize] = useState<SizeOption>('M');
  const [qty, setQty] = useState(1);
  const [viewMode, setViewMode] = useState<'model' | 'garment'>('garment');

  const wishlisted = isWishlisted(product.id);

  const handleOpenInShowroom = () => {
    selectProduct(product.id);
    onClose();
    document.querySelector('#showroom')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 18 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 18 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      onClick={(e) => e.stopPropagation()}
      className="relative w-full max-w-4xl bg-[#F4F1EA] text-[#111111] border border-[#111111]/15 grid grid-cols-1 md:grid-cols-12 overflow-hidden shadow-2xl my-auto"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close product details"
        className="absolute top-4 right-4 z-20 w-9 h-9 bg-[#F4F1EA]/90 border border-[#111111]/15 flex items-center justify-center hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>

      {/* Left Visual Stage */}
      <div className="md:col-span-6 bg-[#ECE8DF] p-6 sm:p-8 flex flex-col justify-between min-h-[340px] sm:min-h-[480px]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('garment')}
            className={`px-3 py-1 font-index text-[9px] tracking-[0.2em] uppercase border cursor-pointer ${
              viewMode === 'garment'
                ? 'bg-[#111111] text-[#F4F1EA] border-[#111111]'
                : 'border-[#111111]/20 text-[#57524A]'
            }`}
          >
            GARMENT
          </button>
          <button
            type="button"
            onClick={() => setViewMode('model')}
            className={`px-3 py-1 font-index text-[9px] tracking-[0.2em] uppercase border cursor-pointer ${
              viewMode === 'model'
                ? 'bg-[#111111] text-[#F4F1EA] border-[#111111]'
                : 'border-[#111111]/20 text-[#57524A]'
            }`}
          >
            ON MODEL
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center py-6">
          <img
            src={viewMode === 'garment' ? product.garmentImage : product.modelImage}
            alt={product.name}
            className="max-h-[340px] sm:max-h-[400px] w-auto object-contain blend-ivory"
          />
        </div>

        <button
          type="button"
          onClick={handleOpenInShowroom}
          className="w-full py-2.5 border border-[#111111]/20 font-index text-[10px] tracking-[0.22em] uppercase flex items-center justify-center gap-1.5 hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>LAUNCH IN 3D SHOWROOM</span>
        </button>
      </div>

      {/* Right Specifications & Purchase Panel */}
      <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
        <div>
          <span className="font-index text-[10px] tracking-[0.25em] uppercase text-[#7A746A]">
            {product.sku} · {product.category}
          </span>
          <h2 className="font-editorial text-3xl text-[#111111] mt-1 leading-tight">
            {product.name}
          </h2>
          <p className="font-grotesk text-xl font-medium text-[#111111] mt-2">
            {formatINR(product.priceINR)}
          </p>
          <p className="font-grotesk text-xs sm:text-sm text-[#4D4840] leading-relaxed mt-4">
            {product.description}
          </p>
          <p className="font-index text-[10px] tracking-[0.14em] uppercase text-[#7A746A] mt-3">
            {product.fabric}
          </p>

          {/* Colors */}
          <div className="mt-5 pt-4 border-t border-[#111111]/10">
            <div className="flex justify-between mb-2">
              <span className="font-index text-[10px] tracking-[0.22em] uppercase text-[#7A746A]">
                COLOR
              </span>
              <span className="font-grotesk text-xs font-medium">{color.name}</span>
            </div>
            <div className="flex gap-2.5">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={`Select color ${c.name}`}
                  className={`w-7 h-7 rounded-full cursor-pointer ${
                    color.name === c.name
                      ? 'ring-2 ring-[#111111] ring-offset-2 ring-offset-[#F4F1EA]'
                      : 'ring-1 ring-[#111111]/20'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          {/* Sizes */}
          <div className="mt-4">
            <span className="font-index text-[10px] tracking-[0.22em] uppercase text-[#7A746A] block mb-2">
              SIZE
            </span>
            <div className="grid grid-cols-5 gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={`py-2 font-index text-xs border cursor-pointer ${
                    size === s
                      ? 'bg-[#111111] text-[#F4F1EA] border-[#111111]'
                      : 'border-[#111111]/20 hover:border-[#111111]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 space-y-2.5">
          <div className="flex gap-2.5">
            <div className="flex items-center border border-[#111111]/20">
              <button
                type="button"
                onClick={() => setQty(Math.max(1, qty - 1))}
                className="px-3 py-3 cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-index text-xs w-7 text-center">{qty}</span>
              <button
                type="button"
                onClick={() => setQty(Math.min(10, qty + 1))}
                className="px-3 py-3 cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                addToBag(product, color, size, qty);
                onClose();
              }}
              className="flex-1 py-3 bg-[#111111] text-[#F4F1EA] font-grotesk text-xs tracking-[0.22em] uppercase flex items-center justify-center gap-2 hover:bg-[#2B2A27] cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>ADD TO BAG</span>
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle wishlist"
              className={`px-3.5 border cursor-pointer ${
                wishlisted
                  ? 'bg-[#111111] text-[#F4F1EA] border-[#111111]'
                  : 'border-[#111111]/20 hover:border-[#111111]'
              }`}
            >
              <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              triggerBuyNow(product, color, size, qty);
            }}
            className="w-full py-3 border border-[#111111] font-grotesk text-xs tracking-[0.2em] uppercase flex items-center justify-center gap-1.5 hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors cursor-pointer"
          >
            <span>BUY NOW</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export const ProductInspectorModal: React.FC = () => {
  const { inspectedProduct, setInspectedProduct } = useStore();

  return (
    <AnimatePresence>
      {inspectedProduct && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setInspectedProduct(null)}
          className="fixed inset-0 z-[85] bg-[#111111]/55 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <InspectorContent
            key={inspectedProduct.id}
            product={inspectedProduct}
            onClose={() => setInspectedProduct(null)}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
