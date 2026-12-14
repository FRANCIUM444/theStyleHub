import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/products';
import type { Product } from '../types/fashion';

gsap.registerPlugin(ScrollTrigger);

const EditorialProductCard: React.FC<{
  product: Product;
  variant?: 'tall' | 'standard';
  showGarmentOnHover?: boolean;
}> = ({ product, variant = 'standard', showGarmentOnHover = true }) => {
  const { setInspectedProduct, selectProduct, addToBag, toggleWishlist, isWishlisted } =
    useStore();
  const wishlisted = isWishlisted(product.id);

  return (
    <article className="editorial-reveal group flex flex-col">
      <div
        onClick={() => {
          selectProduct(product.id);
          setInspectedProduct(product);
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectProduct(product.id);
            setInspectedProduct(product);
          }
        }}
        className={`relative overflow-hidden bg-[#ECE8DF] border border-[#111111]/10 cursor-pointer ${
          variant === 'tall' ? 'aspect-[3/4.2]' : 'aspect-[3/3.8]'
        }`}
      >
        {/* Lookbook Model Layer */}
        <img
          src={product.editorialImage ?? product.modelImage}
          alt={product.name}
          className={`w-full h-full object-cover object-top transition-all duration-700 ease-out ${
            showGarmentOnHover
              ? 'group-hover:scale-105 group-hover:opacity-0'
              : 'group-hover:scale-105'
          }`}
        />

        {/* Ghost Garment Cutout Reveal on Hover */}
        {showGarmentOnHover && (
          <div className="absolute inset-0 bg-[#F4F1EA] flex items-center justify-center p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
            <img
              src={product.garmentImage}
              alt={`${product.name} isolated`}
              className="max-h-[85%] w-auto object-contain blend-ivory transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between pointer-events-none">
          <span className="font-index text-[9px] tracking-[0.24em] uppercase bg-[#F4F1EA]/90 backdrop-blur-sm px-2.5 py-1 border border-[#111111]/10 text-[#111111]">
            {product.indexLabel} · {product.category}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label="Toggle wishlist"
            className="pointer-events-auto w-8 h-8 bg-[#F4F1EA]/90 backdrop-blur-sm border border-[#111111]/10 flex items-center justify-center hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors cursor-pointer"
          >
            <Heart
              className="w-3.5 h-3.5"
              strokeWidth={1.6}
              fill={wishlisted ? 'currentColor' : 'none'}
            />
          </button>
        </div>

        {/* Quick Add Slide-Up Bar */}
        <div className="absolute inset-x-3 bottom-3 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 flex gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              addToBag(product, product.colors[0], 'M', 1);
            }}
            className="flex-1 py-2.5 bg-[#111111] text-[#F4F1EA] font-index text-[10px] tracking-[0.22em] uppercase flex items-center justify-center gap-2 hover:bg-[#2B2A27] cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>QUICK ADD · M</span>
          </button>
        </div>
      </div>

      {/* Editorial Caption */}
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <p className="font-index text-[9px] tracking-[0.22em] uppercase text-[#7A746A]">
            {product.subtitle}
          </p>
          <h3
            onClick={() => setInspectedProduct(product)}
            className="font-editorial text-xl sm:text-2xl text-[#111111] mt-0.5 cursor-pointer hover:underline underline-offset-4 decoration-[#111111]/40"
          >
            {product.name}
          </h3>
          <div className="mt-2 flex items-center gap-1.5">
            {product.colors.map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="w-2.5 h-2.5 rounded-full border border-[#111111]/20"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>
        <span className="font-grotesk text-sm sm:text-base font-medium text-[#111111] shrink-0 pt-1">
          {formatINR(product.priceINR)}
        </span>
      </div>
    </article>
  );
};

export const NewArrivalsSection: React.FC = () => {
  const { products } = useStore();
  const containerRef = useRef<HTMLElement>(null);
  const newArrivals = products.filter((p) => p.collections.includes('New Arrivals'));

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.new-arrival-reveal').forEach((el) => {
        gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      id="new-arrivals"
      className="bg-[#F4F1EA] max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12 py-24 sm:py-32"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#111111]/12 mb-12">
        <div>
          <span className="font-index text-[10px] tracking-[0.35em] uppercase text-[#7A746A] block mb-2">
            01 / SEASON AW 26
          </span>
          <h2 className="font-editorial text-4xl sm:text-6xl font-light tracking-[0.06em] text-[#111111]">
            NEW ARRIVALS
          </h2>
        </div>
        <p className="font-grotesk text-xs sm:text-sm text-[#57524A] max-w-md leading-relaxed">
          Architectural tailoring meets fluid Italian silk and double-faced cashmere. Hover any look to isolate the raw silhouette.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="md:col-span-5 new-arrival-reveal">
          <EditorialProductCard product={newArrivals[0]} variant="tall" />
        </div>
        <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8">
          {newArrivals.slice(1, 5).map((item) => (
            <div key={item.id} className="new-arrival-reveal">
              <EditorialProductCard product={item} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const CollectionSections: React.FC = () => {
  const { products, selectProduct, setInspectedProduct, addToBag } = useStore();
  const containerRef = useRef<HTMLDivElement>(null);

  const womenCollection = products.filter((p) => p.category === 'Women');
  const menCollection = products.filter((p) => p.category === 'Men');
  const bestSellers = products.filter((p) => p.collections.includes('Best Sellers'));

  const [activeBestSeller, setActiveBestSeller] = useState<Product>(bestSellers[0]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.editorial-reveal').forEach((el) => {
        gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="bg-[#F4F1EA]">
      {/* MEN COLLECTION */}
      <section
        id="men"
        className="border-t border-[#111111]/10 bg-[#F4F1EA] py-24 sm:py-32"
      >
        <div className="max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#111111]/12 mb-12">
            <div>
              <span className="font-index text-[10px] tracking-[0.35em] uppercase text-[#7A746A] block mb-2">
                03 / MENSWEAR
              </span>
              <h2 className="font-editorial text-4xl sm:text-6xl font-light tracking-[0.05em] text-[#111111]">
                MEN COLLECTION
              </h2>
            </div>
            <p className="font-grotesk text-xs sm:text-sm text-[#57524A] max-w-md leading-relaxed">
              Precision shirting, fluid wide-leg merino tailoring, and hand-split Mongolian cashmere outerwear built for timeless proportion.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {menCollection.map((item) => (
              <EditorialProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      </section>

      {/* WOMEN COLLECTION */}
      <section
        id="women"
        className="border-t border-[#111111]/10 bg-[#F8F6F0] py-24 sm:py-32"
      >
        <div className="max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Editorial Manifesto Column */}
            <div className="lg:col-span-4 lg:sticky lg:top-28 editorial-reveal">
              <span className="font-index text-[10px] tracking-[0.35em] uppercase text-[#7A746A] block mb-2">
                04 / WOMENSWEAR
              </span>
              <h2 className="font-editorial text-4xl sm:text-6xl font-light tracking-[0.05em] text-[#111111] leading-[1.05]">
                WOMEN
                <br />
                COLLECTION
              </h2>
              <p className="mt-5 font-grotesk text-sm text-[#4D4840] leading-relaxed">
                Defined by quiet authority and sculptural softness—from bias-cut 30-momme silk charmeuse to sharp virgin wool suiting.
              </p>

              <div className="mt-8 pt-6 border-t border-[#111111]/12 space-y-3">
                {womenCollection.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      selectProduct(w.id);
                      const showroom = document.querySelector('#showroom');
                      if (showroom) showroom.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full flex items-center justify-between py-2.5 border-b border-[#111111]/10 text-left group cursor-pointer"
                  >
                    <span className="font-editorial text-xl text-[#111111] group-hover:pl-2 transition-all">
                      {w.shortName}
                    </span>
                    <span className="font-index text-[10px] tracking-[0.2em] text-[#7A746A] group-hover:text-[#111111] flex items-center gap-1">
                      TRY IN 3D <ArrowUpRight className="w-3 h-3" />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Women Cards */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-7">
              {womenCollection.map((item) => (
                <EditorialProductCard key={item.id} product={item} variant="tall" />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BEST SELLERS — Interactive Runway Index */}
      <section
        id="best-sellers"
        className="border-t border-[#111111]/10 bg-[#141413] text-[#F4F1EA] py-24 sm:py-32"
      >
        <div className="max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-white/12 mb-12">
            <div>
              <span className="font-index text-[10px] tracking-[0.35em] uppercase text-[#A39B8F] block mb-2">
                05 / CURATED ARCHIVE
              </span>
              <h2 className="font-editorial text-4xl sm:text-6xl font-light tracking-[0.06em]">
                BEST SELLERS
              </h2>
            </div>
            <p className="font-grotesk text-xs sm:text-sm text-[#B7B0A5] max-w-sm">
              Our most sought-after silhouettes. Hover or select an entry to preview its full studio composition.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Interactive Index List */}
            <div className="lg:col-span-7 divide-y divide-white/12 border-y border-white/12">
              {bestSellers.map((item, i) => {
                const isSelected = activeBestSeller.id === item.id;
                return (
                  <div
                    key={item.id}
                    onMouseEnter={() => setActiveBestSeller(item)}
                    onClick={() => setInspectedProduct(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setInspectedProduct(item);
                      }
                    }}
                    className={`py-5 sm:py-6 px-3 flex items-center justify-between gap-4 transition-all cursor-pointer ${
                      isSelected ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-baseline gap-5">
                      <span className="font-index text-xs text-[#A39B8F]">0{i + 1}</span>
                      <div>
                        <h3 className="font-editorial text-2xl sm:text-3xl font-light tracking-wide text-[#F4F1EA]">
                          {item.name}
                        </h3>
                        <p className="font-index text-[10px] tracking-[0.2em] uppercase text-[#A39B8F] mt-1">
                          {item.category} · {item.fabric}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-5 shrink-0">
                      <span className="font-grotesk text-sm sm:text-base font-medium">
                        {formatINR(item.priceINR)}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          addToBag(item, item.colors[0], 'M', 1);
                        }}
                        className="hidden sm:inline-flex px-3.5 py-2 border border-white/25 font-index text-[10px] tracking-[0.2em] uppercase hover:bg-[#F4F1EA] hover:text-[#111111] transition-colors cursor-pointer"
                      >
                        ADD TO BAG
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Preview Frame */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div
                onClick={() => setInspectedProduct(activeBestSeller)}
                className="relative w-full max-w-md aspect-[3/3.8] bg-[#F4F1EA] p-6 flex items-center justify-center cursor-pointer group overflow-hidden"
              >
                <img
                  src={activeBestSeller.modelImage}
                  alt={activeBestSeller.name}
                  className="max-h-full w-auto object-contain blend-ivory transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between bg-[#111111]/90 text-[#F4F1EA] px-4 py-2.5">
                  <span className="font-index text-[10px] tracking-[0.22em] uppercase">
                    {activeBestSeller.shortName}
                  </span>
                  <span className="font-index text-[10px] tracking-[0.2em] uppercase flex items-center gap-1">
                    INSPECT <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
