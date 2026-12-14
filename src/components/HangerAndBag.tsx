import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const WoodenHangerSVG: React.FC<{ className?: string }> = ({ className = 'w-24 h-10' }) => (
  <svg
    viewBox="0 0 180 68"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Brushed steel hook */}
    <path
      d="M90 25V17.5C90 11.5 96.5 8 100.5 11.5C103.5 14 102 18.5 98 20.5"
      stroke="#2B2A27"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    {/* Contoured walnut/oak hanger shoulders */}
    <path
      d="M90 25C74 25.5 46 39 14 55C9.5 57.2 8.5 62 12.5 63.5C17 65 25 60 36 55C55 46.5 74 41.5 90 41.5C106 41.5 125 46.5 144 55C155 60 163 65 167.5 63.5C171.5 62 170.5 57.2 166 55C134 39 106 25.5 90 25Z"
      fill="url(#woodGrad)"
      stroke="#6C4E34"
      strokeWidth="1"
    />
    <defs>
      <linearGradient id="woodGrad" x1="14" y1="25" x2="166" y2="63" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#B88E63" />
        <stop offset="50%" stopColor="#9E7349" />
        <stop offset="100%" stopColor="#B3875B" />
      </linearGradient>
    </defs>
  </svg>
);

export const LuxuryBagDropAnimation: React.FC<{
  garmentImage: string | null;
  garmentName?: string;
}> = ({ garmentImage, garmentName }) => {
  return (
    <AnimatePresence>
      {garmentImage && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.92 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none relative flex flex-col items-center justify-end"
        >
          {/* Dropping Garment into the bag */}
          <motion.div
            initial={{ y: -115, scale: 0.85, opacity: 1 }}
            animate={{ y: 28, scale: 0.52, opacity: 0.95 }}
            transition={{ duration: 0.72, ease: [0.34, 1.12, 0.64, 1] }}
            className="relative z-10 -mb-20"
          >
            <img
              src={garmentImage}
              alt={garmentName || 'Garment'}
              className="h-36 w-auto object-contain blend-ivory drop-shadow-md"
            />
          </motion.div>

          {/* Luxury White Paper Bag with Twisted Handles */}
          <div className="relative z-20 w-40 sm:w-44 h-44 sm:h-48 flex flex-col items-center">
            {/* Bag Handles */}
            <svg viewBox="0 0 160 44" className="w-28 h-9 -mb-2 z-10" fill="none">
              <path
                d="M42 42C42 18 55 6 80 6C105 6 118 18 118 42"
                stroke="#1A1918"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M54 42C54 24 64 14 80 14C96 14 106 24 106 42"
                stroke="#3A3835"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>

            {/* Structured Bag Body */}
            <div className="relative w-full flex-1 bg-gradient-to-b from-[#FAF8F4] via-[#F2EFE8] to-[#E6E2D9] border border-[#111111]/15 shadow-[0_24px_45px_rgba(17,17,17,0.22)] flex flex-col items-center justify-center px-3 overflow-hidden">
              {/* Top gusset shadow */}
              <div className="absolute top-0 inset-x-0 h-3 bg-gradient-to-b from-[#111111]/12 to-transparent" />
              {/* Side fold crease */}
              <div className="absolute inset-y-0 right-0 w-3 bg-gradient-to-l from-[#111111]/10 to-transparent" />
              {/* Rivets */}
              <div className="absolute top-3 left-10 w-1.5 h-1.5 rounded-full bg-[#2B2A27]" />
              <div className="absolute top-3 right-10 w-1.5 h-1.5 rounded-full bg-[#2B2A27]" />

              <span className="font-editorial text-lg sm:text-xl tracking-[0.2em] font-semibold text-[#111111]">
                THE STYLE HUB
              </span>
              <span className="font-index text-[7px] tracking-[0.26em] uppercase text-[#7A746A] mt-0.5">
                MUMBAI · MILAN
              </span>
            </div>
          </div>

          {/* Floor shadow */}
          <div className="w-40 h-4 rounded-full bg-[#111111]/20 blur-md -mt-1" />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
