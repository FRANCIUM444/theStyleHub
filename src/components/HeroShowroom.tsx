import React, { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  ChevronLeft,
  ChevronRight,
  Check,
  Minus,
  Plus,
  ArrowUpRight,
  RotateCw,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/products';
import type { Product, SizeOption } from '../types/fashion';
import { ShowroomStage3D } from './ShowroomStage3D';
import { WoodenHangerSVG, LuxuryBagDropAnimation } from './HangerAndBag';

// Define coordinated multi-piece outfits ("IN THIS LOOK") per active look
const LOOK_OUTFITS: Record<string, string[]> = {
  'oversized-blazer': ['oversized-blazer', 'wide-leg-trousers'],
  'premium-white-shirt': ['premium-white-shirt', 'wide-leg-trousers'],
  'wide-leg-trousers': ['premium-white-shirt', 'wide-leg-trousers'],
  'luxury-coat': ['luxury-coat', 'premium-knitwear', 'wide-leg-trousers'],
  'elegant-dress': ['elegant-dress', 'oversized-blazer'],
  'casual-jacket': ['casual-jacket', 'premium-white-shirt', 'wide-leg-trousers'],
  'premium-knitwear': ['premium-knitwear', 'wide-leg-trousers'],
};

export const HeroShowroom: React.FC = () => {
  const {
    products,
    activeProduct,
    selectProduct,
    selectedColor,
    setSelectedColor,
    selectedSize,
    setSelectedSize,
    quantity,
    setQuantity,
    addToBag,
    triggerBuyNow,
    toggleWishlist,
    isWishlisted,
    setInspectedProduct,
  } = useStore();

  const stageRef = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [turned, setTurned] = useState(false);
  const [panelTab, setPanelTab] = useState<'look' | 'details'>('look');

  // Per-piece size selection inside the "IN THIS LOOK" multi-piece rack
  const [pieceSizes, setPieceSizes] = useState<Record<string, SizeOption>>({});
  // Track pieces temporarily lifted off hangers into the bag animation
  const [addingPieceIds, setAddingPieceIds] = useState<Record<string, 'adding' | 'added'>>({});
  const [bagDropItem, setBagDropItem] = useState<{ image: string; name: string } | null>(null);

  const activeIdx = products.findIndex((p) => p.id === activeProduct.id);
  const prevProduct = products[(activeIdx - 1 + products.length) % products.length];
  const nextProduct = products[(activeIdx + 1) % products.length];

  const lookPieces: Product[] = useMemo(() => {
    const ids = LOOK_OUTFITS[activeProduct.id] ?? [activeProduct.id];
    return ids
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, [activeProduct.id, products]);

  const completeLookTotal = useMemo(
    () => lookPieces.reduce((sum, p) => sum + p.priceINR, 0),
    [lookPieces]
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setPointer({ x: nx, y: ny });
  };

  const handleSelectLook = (id: string) => {
    setTurned(false);
    setAddingPieceIds({});
    selectProduct(id);
  };

  const handleAddPieceFromRack = (piece: Product) => {
    const sz = pieceSizes[piece.id] ?? 'M';
    setAddingPieceIds((prev) => ({ ...prev, [piece.id]: 'adding' }));
    setBagDropItem({ image: piece.garmentImage, name: piece.shortName });
    addToBag(piece, piece.colors[0], sz, 1);

    window.setTimeout(() => {
      setAddingPieceIds((prev) => ({ ...prev, [piece.id]: 'added' }));
    }, 550);

    window.setTimeout(() => {
      setBagDropItem((curr) => (curr?.name === piece.shortName ? null : curr));
    }, 1900);
  };

  const handleCompleteLook = () => {
    lookPieces.forEach((piece, idx) => {
      const sz = pieceSizes[piece.id] ?? 'M';
      addToBag(piece, piece.colors[0], sz, 1);
      if (idx === 0) {
        setBagDropItem({ image: piece.garmentImage, name: 'Complete Look' });
      }
      setAddingPieceIds((prev) => ({ ...prev, [piece.id]: 'added' }));
    });
    window.setTimeout(() => setBagDropItem(null), 2000);
  };

  const wishlisted = isWishlisted(activeProduct.id);
  const displayedModelImage =
    turned && activeProduct.editorialImage ? activeProduct.editorialImage : activeProduct.modelImage;

  return (
    <section
      id="showroom"
      className="relative min-h-screen pt-20 sm:pt-22 pb-8 overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #E4E1DA 0%, #F1EEE8 65%, #DFDBD2 100%)',
      }}
    >
      {/* Subtle Studio Horizon Floor Line */}
      <div className="pointer-events-none absolute bottom-[12%] inset-x-0 h-[1px] bg-[#111111]/12" />

      <div className="max-w-[1540px] mx-auto px-4 sm:px-8 lg:px-10 relative z-10">
        {/* Top Editorial Strip */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-4 border-b border-[#111111]/10">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="font-index text-[10px] tracking-[0.35em] uppercase text-[#7A746A]">
                00 / DIGITAL SHOWROOM
              </span>
              <span className="w-6 h-[1px] bg-[#111111]/25" />
              <span className="font-index text-[10px] tracking-[0.26em] uppercase text-[#7A1B24]">
                INTERACTIVE 3D STUDIO
              </span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-5xl xl:text-[52px] font-light tracking-[0.06em] text-[#111111] leading-none">
              THE NEW ERA OF STYLE
            </h1>
          </div>

          <div className="flex items-center justify-between md:justify-end gap-5">
            <p className="font-grotesk text-xs text-[#57524A] max-w-[260px]">
              Discover fashion beyond the ordinary. Click any silhouette or hanging piece to style.
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleSelectLook(prevProduct.id)}
                aria-label="Previous look"
                className="w-9 h-9 border border-[#111111]/20 bg-[#F4F1EA]/70 flex items-center justify-center hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <span className="font-index text-[11px] tracking-[0.2em] px-1.5">
                {activeProduct.indexLabel} / 0{products.length}
              </span>
              <button
                type="button"
                onClick={() => handleSelectLook(nextProduct.id)}
                aria-label="Next look"
                className="w-9 h-9 border border-[#111111]/20 bg-[#F4F1EA]/70 flex items-center justify-center hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>

        {/* MAIN SPLIT SHOWROOM: 3-Model Cyclorama (Left) + Hanger Rack / Details (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-center pt-3 lg:pt-4">
          {/* LEFT: 3-Model Studio Stage */}
          <div
            ref={stageRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setPointer({ x: 0, y: 0 })}
            className="lg:col-span-6 xl:col-span-7 relative min-h-[470px] sm:min-h-[580px] lg:min-h-[630px] flex items-end justify-center pb-6 perspective-1400 select-none"
          >
            {/* Three.js Architectural Spatial Rings */}
            <ShowroomStage3D pointerX={pointer.x} pointerY={pointer.y} activeIndex={activeIdx} />

            {/* Left Flanking Model */}
            <motion.button
              type="button"
              onClick={() => handleSelectLook(prevProduct.id)}
              aria-label={`Select ${prevProduct.shortName}`}
              animate={{
                x: pointer.x * -10,
                y: pointer.y * -6,
                rotateY: 10 + pointer.x * 4,
              }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              className="hidden sm:flex flex-col items-center absolute left-[4%] xl:left-[7%] bottom-7 z-10 w-[135px] xl:w-[165px] opacity-75 hover:opacity-100 hover:scale-105 transition-opacity cursor-pointer group"
            >
              <img
                src={prevProduct.modelImage}
                alt={prevProduct.name}
                className="h-[260px] xl:h-[310px] w-auto object-contain blend-ivory drop-shadow-[0_18px_20px_rgba(0,0,0,0.08)]"
              />
              <span className="mt-1.5 font-index text-[9px] tracking-[0.2em] uppercase text-[#6D675E] group-hover:text-[#111111]">
                {prevProduct.shortName}
              </span>
            </motion.button>

            {/* Right Flanking Model */}
            <motion.button
              type="button"
              onClick={() => handleSelectLook(nextProduct.id)}
              aria-label={`Select ${nextProduct.shortName}`}
              animate={{
                x: pointer.x * -10,
                y: pointer.y * -6,
                rotateY: -10 + pointer.x * 4,
              }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              className="hidden sm:flex flex-col items-center absolute right-[4%] xl:right-[7%] bottom-7 z-10 w-[135px] xl:w-[165px] opacity-75 hover:opacity-100 hover:scale-105 transition-opacity cursor-pointer group"
            >
              <img
                src={nextProduct.modelImage}
                alt={nextProduct.name}
                className="h-[260px] xl:h-[310px] w-auto object-contain blend-ivory drop-shadow-[0_18px_20px_rgba(0,0,0,0.08)]"
              />
              <span className="mt-1.5 font-index text-[9px] tracking-[0.2em] uppercase text-[#6D675E] group-hover:text-[#111111]">
                {nextProduct.shortName}
              </span>
            </motion.button>

            {/* CENTER HERO MODEL + INTERACTIVE "TURN" BUTTON */}
            <motion.div
              animate={{
                rotateY: (turned ? 180 : 0) + pointer.x * 6,
                rotateX: pointer.y * -3.5,
                x: pointer.x * 12,
              }}
              transition={{ type: 'spring', stiffness: 130, damping: 22 }}
              className="relative z-20 flex flex-col items-center preserve-3d"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProduct.id + (turned ? '-turn' : '-front')}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.04 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="relative flex flex-col items-center"
                  style={{ transform: turned ? 'rotateY(180deg)' : 'none' }}
                >
                  <img
                    src={displayedModelImage}
                    alt={activeProduct.name}
                    className="h-[430px] sm:h-[520px] lg:h-[565px] w-auto object-contain blend-ivory drop-shadow-[0_26px_32px_rgba(17,17,17,0.14)]"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Circular "TURN" Interactive Pill on Model */}
              <button
                type="button"
                onClick={() => setTurned((v) => !v)}
                aria-label="Turn model view"
                className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#111111]/88 text-[#F4F1EA] border border-white/25 flex flex-col items-center justify-center shadow-lg hover:scale-110 hover:bg-[#7A1B24] transition-all cursor-pointer z-30"
              >
                <RotateCw className="w-3 h-3 mb-0.5" />
                <span className="font-index text-[8px] tracking-[0.18em] uppercase">
                  {turned ? 'FRONT' : 'TURN'}
                </span>
              </button>
            </motion.div>

            {/* ANIMATED PHYSICAL SHOPPING BAG DROP ON STAGE */}
            <div className="absolute right-[6%] sm:right-[10%] bottom-5 z-40">
              <LuxuryBagDropAnimation
                garmentImage={bagDropItem?.image ?? null}
                garmentName={bagDropItem?.name}
              />
            </div>
          </div>

          {/* MOBILE LOOK CAROUSEL */}
          <div className="lg:hidden -mt-2">
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-2 snap-x">
              {products.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectLook(item.id)}
                  className={`snap-start shrink-0 px-3 py-2 border font-index text-[10px] tracking-[0.18em] uppercase cursor-pointer ${
                    item.id === activeProduct.id
                      ? 'bg-[#111111] text-[#F4F1EA] border-[#111111]'
                      : 'bg-[#FAF8F3]/80 border-[#111111]/15 text-[#111111]'
                  }`}
                >
                  {item.indexLabel} · {item.shortName}
                </button>
              ))}
            </div>
          </div>

          {/* RIGHT: "IN THIS LOOK" HANGER RACK + DETAILS PANEL */}
          <div className="lg:col-span-6 xl:col-span-5">
            <div className="bg-[#FAF8F3]/85 backdrop-blur-md border border-[#111111]/12 p-5 sm:p-6 shadow-[0_24px_60px_rgba(17,17,17,0.06)]">
              {/* Top Panel Header & View Toggle */}
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#111111]/10">
                <div>
                  <p className="font-index text-[9px] tracking-[0.26em] uppercase text-[#7A746A]">
                    IN THIS LOOK
                  </p>
                  <p className="font-index text-[11px] tracking-[0.18em] uppercase text-[#111111] mt-0.5">
                    {lookPieces.length} {lookPieces.length === 1 ? 'PIECE' : 'PIECES'} · WORN IN
                    STUDIO
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPanelTab('look')}
                    className={`px-2.5 py-1.5 font-index text-[9px] tracking-[0.2em] uppercase border cursor-pointer ${
                      panelTab === 'look'
                        ? 'bg-[#111111] text-[#F4F1EA] border-[#111111]'
                        : 'border-[#111111]/20 text-[#57524A]'
                    }`}
                  >
                    LOOK RACK
                  </button>
                  <button
                    type="button"
                    onClick={() => setPanelTab('details')}
                    className={`px-2.5 py-1.5 font-index text-[9px] tracking-[0.2em] uppercase border cursor-pointer ${
                      panelTab === 'details'
                        ? 'bg-[#111111] text-[#F4F1EA] border-[#111111]'
                        : 'border-[#111111]/20 text-[#57524A]'
                    }`}
                  >
                    PIECE SPECS
                  </button>
                </div>
              </div>

              {panelTab === 'look' ? (
                <div className="mt-4">
                  {/* Horizontal Hanger Rail Bar */}
                  <div className="relative pt-2 pb-3">
                    <div className="h-[2px] w-full bg-gradient-to-r from-[#8A847B] via-[#2B2A27] to-[#8A847B] rounded-full" />

                    <div
                      className={`grid gap-3 pt-0.5 ${
                        lookPieces.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
                      }`}
                    >
                      {lookPieces.map((piece) => {
                        const status = addingPieceIds[piece.id];
                        const isAdding = status === 'adding';
                        const isAdded = status === 'added';
                        const sz = pieceSizes[piece.id] ?? 'M';

                        return (
                          <div key={piece.id} className="flex flex-col justify-between group">
                            {/* Hanger + Hanging Garment */}
                            <div
                              onClick={() => setInspectedProduct(piece)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setInspectedProduct(piece);
                                }
                              }}
                              className="relative flex flex-col items-center cursor-pointer pt-0.5 pb-2"
                            >
                              <WoodenHangerSVG className="w-20 h-8 -mt-1.5 z-10 transition-transform duration-300 group-hover:rotate-1" />

                              <div className="relative h-36 sm:h-44 w-full flex items-start justify-center -mt-2">
                                <motion.img
                                  src={piece.garmentImage}
                                  alt={piece.shortName}
                                  animate={{
                                    opacity: isAdding ? 0.1 : 1,
                                    y: isAdding ? 36 : 0,
                                    scale: isAdding ? 0.8 : 1,
                                  }}
                                  transition={{ duration: 0.4 }}
                                  className="max-h-full w-auto object-contain blend-ivory group-hover:scale-105 transition-transform duration-500"
                                />

                                <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#7A1B24] text-[#F4F1EA] font-index text-[8px] tracking-[0.18em] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
                                  VIEW
                                </span>
                              </div>
                            </div>

                            {/* Piece Meta + Size + ADD */}
                            <div className="pt-2 border-t border-[#111111]/10 flex flex-col gap-2">
                              <div>
                                <h3
                                  onClick={() => setInspectedProduct(piece)}
                                  className="font-editorial text-base sm:text-lg leading-tight text-[#111111] cursor-pointer hover:underline truncate"
                                >
                                  {piece.shortName}
                                </h3>
                                <p className="font-grotesk text-[11px] text-[#6D675E] truncate mt-0.5">
                                  {piece.subtitle}
                                </p>
                                <p className="font-grotesk text-xs sm:text-sm font-semibold text-[#111111] mt-1">
                                  {formatINR(piece.priceINR)}
                                </p>
                              </div>

                              {/* Inline Size Selector */}
                              <div className="grid grid-cols-5 gap-1">
                                {piece.sizes.map((s) => (
                                  <button
                                    key={s}
                                    type="button"
                                    onClick={() =>
                                      setPieceSizes((prev) => ({ ...prev, [piece.id]: s }))
                                    }
                                    className={`py-1 font-index text-[9px] border transition-colors cursor-pointer ${
                                      sz === s
                                        ? 'bg-[#111111] text-[#F4F1EA] border-[#111111]'
                                        : 'border-[#111111]/20 text-[#111111] hover:border-[#111111]'
                                    }`}
                                  >
                                    {s}
                                  </button>
                                ))}
                              </div>

                              {/* ADD Button */}
                              <button
                                type="button"
                                onClick={() => handleAddPieceFromRack(piece)}
                                className={`w-full py-2 font-index text-[10px] tracking-[0.22em] uppercase transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                                  isAdding || isAdded
                                    ? 'bg-[#7A1B24] text-[#F4F1EA]'
                                    : 'bg-[#111111] text-[#F4F1EA] hover:bg-[#2B2A27]'
                                }`}
                              >
                                {isAdding ? (
                                  <span>ADDING...</span>
                                ) : isAdded ? (
                                  <>
                                    <Check className="w-3 h-3" />
                                    <span>ADDED</span>
                                  </>
                                ) : (
                                  <span>ADD</span>
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* COMPLETE THE LOOK Bottom Bar */}
                  <button
                    type="button"
                    onClick={handleCompleteLook}
                    className="mt-3 w-full py-3.5 px-4 bg-[#111111] text-[#F4F1EA] hover:bg-[#7A1B24] transition-colors flex items-center justify-between cursor-pointer"
                  >
                    <span className="font-index text-[10px] tracking-[0.24em] uppercase">
                      COMPLETE THE LOOK ({lookPieces.length} PIECES)
                    </span>
                    <span className="font-grotesk text-xs font-semibold">
                      {formatINR(completeLookTotal)}
                    </span>
                  </button>
                </div>
              ) : (
                /* SINGLE PIECE DETAILED VIEW (Full Color/Size/Qty/Buy Now/Wishlist) */
                <div className="mt-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-index text-[10px] tracking-[0.22em] uppercase text-[#7A746A]">
                        {activeProduct.sku} · {activeProduct.category}
                      </span>
                      <h2 className="font-editorial text-2xl sm:text-3xl text-[#111111] mt-0.5 leading-tight">
                        {activeProduct.name}
                      </h2>
                      <p className="font-grotesk text-xl font-medium mt-1.5">
                        {formatINR(activeProduct.priceINR)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(activeProduct.id)}
                      aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                      className={`p-2 border cursor-pointer ${
                        wishlisted
                          ? 'bg-[#7A1B24] text-[#F4F1EA] border-[#7A1B24]'
                          : 'border-[#111111]/15 hover:border-[#111111]'
                      }`}
                    >
                      <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <p className="mt-3 font-grotesk text-xs sm:text-[13px] text-[#4D4840] leading-relaxed">
                    {activeProduct.description}
                  </p>
                  <p className="mt-2 font-index text-[10px] tracking-[0.14em] uppercase text-[#7A746A]">
                    {activeProduct.fabric}
                  </p>

                  {/* Color Swatches */}
                  <div className="mt-4 pt-4 border-t border-[#111111]/10">
                    <div className="flex justify-between mb-2">
                      <span className="font-index text-[10px] tracking-[0.22em] uppercase text-[#7A746A]">
                        COLOR
                      </span>
                      <span className="font-grotesk text-xs font-medium">
                        {selectedColor.name}
                      </span>
                    </div>
                    <div className="flex gap-2.5">
                      {activeProduct.colors.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setSelectedColor(c)}
                          aria-label={`Select color ${c.name}`}
                          className={`w-7 h-7 rounded-full cursor-pointer ${
                            selectedColor.name === c.name
                              ? 'ring-2 ring-[#111111] ring-offset-2 ring-offset-[#FAF8F3]'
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
                      {activeProduct.sizes.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSelectedSize(s)}
                          className={`py-2 font-index text-xs border cursor-pointer ${
                            selectedSize === s
                              ? 'bg-[#111111] text-[#F4F1EA] border-[#111111]'
                              : 'border-[#111111]/20 hover:border-[#111111]'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quantity + Add + Buy Now */}
                  <div className="mt-5 space-y-2.5">
                    <div className="flex gap-2.5">
                      <div className="flex items-center border border-[#111111]/20">
                        <button
                          type="button"
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          className="px-3 py-2.5 cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-index text-xs w-7 text-center">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity(Math.min(10, quantity + 1))}
                          className="px-3 py-2.5 cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setBagDropItem({
                            image: activeProduct.garmentImage,
                            name: activeProduct.shortName,
                          });
                          addToBag(activeProduct, selectedColor, selectedSize, quantity);
                          window.setTimeout(() => setBagDropItem(null), 1900);
                        }}
                        className="flex-1 py-3 bg-[#111111] hover:bg-[#7A1B24] text-[#F4F1EA] font-index text-[10px] tracking-[0.22em] uppercase transition-colors cursor-pointer"
                      >
                        ADD TO BAG
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        triggerBuyNow(activeProduct, selectedColor, selectedSize, quantity)
                      }
                      className="w-full py-3 border border-[#111111] font-index text-[10px] tracking-[0.22em] uppercase flex items-center justify-center gap-1.5 hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                    >
                      <span>BUY NOW</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
