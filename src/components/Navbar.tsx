import React, { useState, useEffect } from 'react';
import { Search, User, ShoppingBag, Heart, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../context/StoreContext';

const NAV_LINKS = [
  { label: 'NEW ARRIVALS', href: '#new-arrivals' },
  { label: 'WOMEN', href: '#women' },
  { label: 'MEN', href: '#men' },
  { label: 'COLLECTION', href: '#the-rail' },
  { label: 'ABOUT', href: '#about' },
];

export const Navbar: React.FC = () => {
  const {
    cartCount,
    wishlistIds,
    setIsBagOpen,
    setIsSearchOpen,
    setIsAccountOpen,
    setIsWishlistOpen,
  } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-[#F4F1EA]/90 backdrop-blur-md border-b border-[#111111]/10 py-3.5'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12 flex items-center justify-between">
          {/* Left: Brand Logo */}
          <a
            href="#showroom"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('#showroom');
            }}
            className="group flex flex-col"
          >
            <span className="font-editorial text-xl sm:text-2xl tracking-[0.22em] font-medium text-[#111111] leading-none">
              THE STYLE HUB
            </span>
            <span className="font-index text-[9px] tracking-[0.32em] text-[#7A746A] uppercase mt-1 hidden sm:block group-hover:text-[#111111] transition-colors">
              Wear Your Identity.
            </span>
          </a>

          {/* Center: Editorial Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8 xl:gap-10" aria-label="Primary">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.href);
                }}
                className="relative font-grotesk text-[11px] tracking-[0.24em] font-medium text-[#111111]/80 hover:text-[#111111] transition-colors py-1 group"
              >
                {item.label}
                <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#111111] transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </nav>

          {/* Right: Utility Icons */}
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search collection"
              className="p-1.5 text-[#111111]/85 hover:text-[#111111] transition-transform hover:scale-105 cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              aria-label="Saved wishlist"
              className="relative p-1.5 text-[#111111]/85 hover:text-[#111111] transition-transform hover:scale-105 cursor-pointer hidden sm:inline-flex"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.5} />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#111111] text-[#F4F1EA] text-[9px] flex items-center justify-center font-index">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsAccountOpen(true)}
              aria-label="Member account"
              className="p-1.5 text-[#111111]/85 hover:text-[#111111] transition-transform hover:scale-105 cursor-pointer hidden sm:inline-flex"
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              aria-label="Shopping bag"
              className="relative flex items-center gap-2 p-1.5 text-[#111111] hover:opacity-80 transition-opacity cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.5} />
              <span className="hidden sm:inline font-index text-[10px] tracking-[0.2em] uppercase">
                BAG
              </span>
              <span className="font-index text-[10px] tracking-wider bg-[#7A1B24] text-[#F4F1EA] min-w-[18px] h-[18px] px-1 flex items-center justify-center">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-1.5 text-[#111111] cursor-pointer"
            >
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-[#111111]/40 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto h-full w-full max-w-xs bg-[#F4F1EA] text-[#111111] p-7 flex flex-col justify-between border-l border-[#111111]/10"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-[#111111]/10">
                  <span className="font-editorial text-lg tracking-[0.2em]">THE STYLE HUB</span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close menu"
                    className="p-1 cursor-pointer"
                  >
                    <X className="w-5 h-5" strokeWidth={1.5} />
                  </button>
                </div>

                <div className="mt-8 flex flex-col gap-5">
                  {NAV_LINKS.map((item, idx) => (
                    <a
                      key={item.label}
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleLinkClick(item.href);
                      }}
                      className="flex items-baseline justify-between font-editorial text-2xl tracking-[0.12em] text-[#111111] hover:pl-2 transition-all"
                    >
                      <span>{item.label}</span>
                      <span className="font-index text-[10px] text-[#7A746A]">0{idx + 1}</span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-[#111111]/10 space-y-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      setIsWishlistOpen(true);
                    }}
                    className="flex-1 py-2.5 border border-[#111111]/20 text-[11px] tracking-[0.18em] uppercase flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Heart className="w-3.5 h-3.5" /> Saved ({wishlistIds.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      setIsAccountOpen(true);
                    }}
                    className="flex-1 py-2.5 border border-[#111111]/20 text-[11px] tracking-[0.18em] uppercase flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5" /> Atelier
                  </button>
                </div>
                <p className="font-editorial italic text-sm text-[#7A746A]">
                  Wear Your Identity.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
