import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  X,
  Check,
  RotateCw,
  ArrowUpRight,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/products';
import type { ColorVariant, Product, SizeOption } from '../types/fashion';
import { WoodenHangerSVG, LuxuryBagDropAnimation } from './HangerAndBag';

gsap.registerPlugin(ScrollTrigger);

export const TheRailSection: React.FC = () => {
  const {
    products,
    selectProduct,
    addToBag,
    triggerBuyNow,
    toggleWishlist,
    isWishlisted,
  } = useStore();

  const sectionRef = useRef<HTMLElement>(null);
  const railScrollRef = useRef<HTMLDivElement>(null);

  // Drag-to-scroll state
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragScrollLeftRef = useRef(0);
  const movedDuringDragRef = useRef(false);

  // Take-down piece off the rail state (matches reference video frames 008–009)
  const [takenPiece, setTakenPiece] = useState<Product | null>(null);
  const [takenColor, setTakenColor] = useState<ColorVariant>(products[0].colors[0]);
  const [takenSize, setTakenSize] = useState<SizeOption>('M');
  const [showBack, setShowBack] = useState(false);
  const [addingToBag, setAddingToBag] = useState<'idle' | 'adding' | 'added'>('idle');

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.rail-hanger-item', {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleTakeDown = (item: Product) => {
    if (movedDuringDragRef.current) return;
    selectProduct(item.id);
    setTakenPiece(item);
    setTakenColor(item.colors[0]);
    setTakenSize('M');
    setShowBack(false);
    setAddingToBag('idle');
  };

  const handleHangBack = () => {
    setTakenPiece(null);
    setAddingToBag('idle');
  };

  const handleAddTakenPiece = () => {
    if (!takenPiece) return;
    setAddingToBag('adding');
    addToBag(takenPiece, takenColor, takenSize, 1);
    window.setTimeout(() => {
      setAddingToBag('added');
    }, 650);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!railScrollRef.current || takenPiece) return;
    isDraggingRef.current = true;
    movedDuringDragRef.current = false;
    dragStartXRef.current = e.pageX - railScrollRef.current.offsetLeft;
    dragScrollLeftRef.current = railScrollRef.current.scrollLeft;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !railScrollRef.current) return;
    const x = e.pageX - railScrollRef.current.offsetLeft;
    const walk = (x - dragStartXRef.current) * 1.4;
    if (Math.abs(walk) > 6) movedDuringDragRef.current = true;
    railScrollRef.current.scrollLeft = dragScrollLeftRef.current - walk;
  };

  const onPointerUpOrLeave = () => {
    isDraggingRef.current = false;
    window.setTimeout(() => {
      movedDuringDragRef.current = false;
    }, 60);
  };

  const scrollRail = (dir: 'left' | 'right') => {
    railScrollRef.current?.scrollBy({
      left: dir === 'left' ? -380 : 380,
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="the-rail"
      ref={sectionRef}
      className="relative min-h-[700px] sm:min-h-[760px] py-16 sm:py-24 border-y border-[#111111]/10 overflow-hidden flex flex-col justify-between"
      style={{
        background: 'linear-gradient(180deg, #EAE7E0 0%, #F3F0EA 65%, #E3DFD7 100%)',
      }}
    >
      {/* Top Studio Metadata Bar */}
      <div className="max-w-[1540px] w-full mx-auto px-5 sm:px-8 lg:px-12 flex items-center justify-between text-[10px] font-index tracking-[0.26em] uppercase text-[#6D675E] relative z-20">
        <span>AUTUMN–WINTER 2026 · 02 / THE RAIL</span>
        <div className="flex items-center gap-4">
          <span className="hidden sm:inline">MUMBAI · MILAN · TOKYO</span>
          {takenPiece && (
            <button
              type="button"
              onClick={handleHangBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#111111] text-[#F4F1EA] hover:bg-[#7A1B24] transition-colors cursor-pointer"
            >
              <span>HANG IT BACK</span>
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Main Rail Stage + Take-Down Overlay */}
      <div className="relative my-auto py-8">
        {/* Continuous Brushed-Steel Garment Rail Bar */}
        <div
          className={`pointer-events-none absolute top-[44px] inset-x-0 h-[5px] bg-gradient-to-b from-[#D2CEC6] via-[#57524A] to-[#232220] shadow-sm transition-opacity duration-500 ${
            takenPiece ? 'opacity-25' : 'opacity-100'
          }`}
        />

        {/* Scrollable Hanger Track */}
        <div
          ref={railScrollRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUpOrLeave}
          onPointerLeave={onPointerUpOrLeave}
          className={`overflow-x-auto no-scrollbar px-6 sm:px-14 transition-all duration-500 ${
            takenPiece
              ? 'opacity-20 blur-[1.5px] pointer-events-none scale-[0.98]'
              : 'cursor-grab active:cursor-grabbing'
          }`}
        >
          <div className="flex items-start gap-6 sm:gap-10 lg:gap-12 w-max mx-auto pt-4 pb-8">
            {products.map((item) => (
              <div
                key={item.id}
                onClick={() => handleTakeDown(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleTakeDown(item);
                  }
                }}
                className="rail-hanger-item group relative w-[205px] sm:w-[240px] flex flex-col items-center select-none cursor-pointer"
              >
                {/* Contoured Wooden Hanger Hooked onto the Bar */}
                <WoodenHangerSVG className="w-28 h-11 z-10 transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-1" />

                {/* Hanging Garment */}
                <div className="relative w-full h-[290px] sm:h-[340px] flex items-start justify-center -mt-3 transition-transform duration-500 ease-out group-hover:-translate-y-2">
                  <img
                    src={item.garmentImage}
                    alt={item.name}
                    draggable={false}
                    className="max-h-full w-auto object-contain blend-ivory drop-shadow-[0_18px_22px_rgba(17,17,17,0.12)] transition-transform duration-500 group-hover:scale-105"
                  />

                  {/* Burgundy "VIEW" Badge on Hover */}
                  <span className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#7A1B24] text-[#F4F1EA] font-index text-[9px] tracking-[0.2em] uppercase flex items-center justify-center opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all duration-300 shadow-lg">
                    VIEW
                  </span>
                </div>

                {/* Caption Below Hanging Garment */}
                <div className="mt-2 text-center opacity-80 group-hover:opacity-100 transition-opacity">
                  <h3 className="font-editorial text-lg sm:text-xl text-[#111111]">
                    {item.shortName}
                  </h3>
                  <p className="font-grotesk text-xs font-medium text-[#57524A]">
                    {formatINR(item.priceINR)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* INLINE "TAKE IT DOWN" GARMENT INSPECTION STAGE (Matches Reference Video Frames 008–009) */}
        <AnimatePresence>
          {takenPiece && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative lg:absolute lg:inset-0 z-30 flex items-center justify-center px-4 sm:px-8 lg:px-12 mt-4 lg:mt-0"
            >
              <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#F4F1EA]/92 backdrop-blur-md border border-[#111111]/12 p-6 sm:p-10 shadow-[0_28px_70px_rgba(17,17,17,0.14)]">
                {/* Left: Hanger + Garment OR Animated Shopping Bag Drop */}
                <div className="lg:col-span-6 relative flex flex-col items-center justify-center min-h-[340px] sm:min-h-[420px]">
                  <WoodenHangerSVG className="w-32 h-12 z-10" />

                  <div className="relative flex-1 flex items-center justify-center -mt-3">
                    {addingToBag === 'idle' ? (
                      <motion.img
                        key={takenPiece.id + (showBack ? '-back' : '-front')}
                        src={showBack ? takenPiece.modelImage : takenPiece.garmentImage}
                        alt={takenPiece.name}
                        initial={{ opacity: 0, rotateY: showBack ? -90 : 90 }}
                        animate={{ opacity: 1, rotateY: 0 }}
                        transition={{ duration: 0.45 }}
                        className="max-h-[310px] sm:max-h-[370px] w-auto object-contain blend-ivory drop-shadow-[0_20px_28px_rgba(17,17,17,0.14)]"
                      />
                    ) : (
                      <div className="pt-8">
                        <LuxuryBagDropAnimation
                          garmentImage={addingToBag === 'adding' ? takenPiece.garmentImage : null}
                          garmentName={takenPiece.shortName}
                        />
                        {addingToBag === 'added' && (
                          <div className="mt-4 flex flex-col items-center">
                            <LuxuryBagDropAnimation
                              garmentImage={takenPiece.garmentImage}
                              garmentName={takenPiece.shortName}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Product Dossier & Actions */}
                <div className="lg:col-span-6">
                  <div className="flex items-center justify-between">
                    <span className="font-index text-[10px] tracking-[0.26em] uppercase text-[#7A746A]">
                      {takenPiece.category} · {takenPiece.sku}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(takenPiece.id)}
                      aria-label="Toggle wishlist"
                      className={`p-2 border cursor-pointer ${
                        isWishlisted(takenPiece.id)
                          ? 'bg-[#7A1B24] text-[#F4F1EA] border-[#7A1B24]'
                          : 'border-[#111111]/20 hover:border-[#111111]'
                      }`}
                    >
                      <Heart
                        className="w-4 h-4"
                        fill={isWishlisted(takenPiece.id) ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>

                  <h3 className="font-editorial text-3xl sm:text-4xl text-[#111111] mt-2 leading-tight">
                    {takenPiece.name}
                  </h3>
                  <p className="font-index text-[10px] tracking-[0.18em] uppercase text-[#7A746A] mt-1">
                    {takenPiece.subtitle}
                  </p>
                  <p className="font-grotesk text-2xl font-medium text-[#111111] mt-3">
                    {formatINR(takenPiece.priceINR)}
                  </p>

                  <p className="font-grotesk text-xs sm:text-sm text-[#4D4840] leading-relaxed mt-4">
                    {takenPiece.description}
                  </p>

                  {/* Color Swatches */}
                  <div className="mt-5 pt-4 border-t border-[#111111]/10">
                    <div className="flex justify-between mb-2">
                      <span className="font-index text-[10px] tracking-[0.2em] uppercase text-[#7A746A]">
                        COLOR
                      </span>
                      <span className="font-grotesk text-xs font-medium">{takenColor.name}</span>
                    </div>
                    <div className="flex gap-2.5">
                      {takenPiece.colors.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setTakenColor(c)}
                          aria-label={`Select ${c.name}`}
                          className={`w-7 h-7 rounded-full cursor-pointer ${
                            takenColor.name === c.name
                              ? 'ring-2 ring-[#111111] ring-offset-2 ring-offset-[#F4F1EA]'
                              : 'ring-1 ring-[#111111]/20'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Size Selector */}
                  <div className="mt-4">
                    <span className="font-index text-[10px] tracking-[0.2em] uppercase text-[#7A746A] block mb-2">
                      SIZE
                    </span>
                    <div className="grid grid-cols-5 gap-2">
                      {takenPiece.sizes.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setTakenSize(s)}
                          className={`py-2 font-index text-xs border cursor-pointer ${
                            takenSize === s
                              ? 'bg-[#111111] text-[#F4F1EA] border-[#111111]'
                              : 'border-[#111111]/20 hover:border-[#111111]'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Primary Buttons: ADD TO BAG + SEE ON MODEL / BACK */}
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={handleAddTakenPiece}
                      className={`py-3.5 px-4 font-index text-[10px] tracking-[0.22em] uppercase flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        addingToBag !== 'idle'
                          ? 'bg-[#7A1B24] text-[#F4F1EA]'
                          : 'bg-[#111111] text-[#F4F1EA] hover:bg-[#2B2A27]'
                      }`}
                    >
                      {addingToBag === 'adding' ? (
                        <span>ADDING...</span>
                      ) : addingToBag === 'added' ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>ADDED TO BAG</span>
                        </>
                      ) : (
                        <span>ADD TO BAG</span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowBack((b) => !b)}
                      className="py-3.5 px-4 border border-[#111111] font-index text-[10px] tracking-[0.2em] uppercase flex items-center justify-center gap-1.5 hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>{showBack ? 'SEE GARMENT' : 'SEE ON MODEL'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => triggerBuyNow(takenPiece, takenColor, takenSize, 1)}
                    className="mt-2.5 w-full py-2.5 border border-[#111111]/20 font-index text-[10px] tracking-[0.2em] uppercase flex items-center justify-center gap-1.5 hover:border-[#111111] cursor-pointer"
                  >
                    <span>EXPRESS BUY NOW</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Editorial Title & Drag Instructions (Matches Frame 007) */}
      <div className="max-w-[1540px] w-full mx-auto px-5 sm:px-8 lg:px-12 flex flex-col md:flex-row md:items-end justify-between gap-6 relative z-20">
        <div>
          <h2 className="font-grotesk text-5xl sm:text-7xl lg:text-[84px] font-semibold tracking-tight text-[#111111] leading-[0.9]">
            The Rail
          </h2>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-6">
          <p className="font-index text-[10px] tracking-[0.22em] uppercase text-[#57524A] text-left md:text-right leading-relaxed max-w-xs">
            CLICK A PIECE TO TAKE IT DOWN.
            <br />
            DRAG THE RAIL TO LOOK ALONG IT.
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollRail('left')}
              aria-label="Scroll rail left"
              className="w-10 h-10 border border-[#111111]/20 bg-[#F4F1EA]/70 flex items-center justify-center hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => scrollRail('right')}
              aria-label="Scroll rail right"
              className="w-10 h-10 border border-[#111111]/20 bg-[#F4F1EA]/70 flex items-center justify-center hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
