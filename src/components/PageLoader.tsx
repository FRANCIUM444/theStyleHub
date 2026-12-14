import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const PageLoader: React.FC = () => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 1250);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ y: '-100%', transition: { duration: 0.75, ease: [0.76, 0, 0.24, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#111111] text-[#F4F1EA]"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="text-center px-6"
          >
            <p className="font-index text-[10px] tracking-[0.45em] uppercase text-[#B5ACA0] mb-3">
              DIGITAL SHOWROOM · AW 26
            </p>
            <h1 className="font-editorial text-4xl sm:text-6xl tracking-[0.22em] font-light uppercase">
              THE STYLE HUB
            </h1>
            <p className="font-editorial italic text-base sm:text-lg text-[#D8D1C5] mt-2 tracking-wide">
              Wear Your Identity.
            </p>
            <div className="w-44 h-[1px] bg-white/15 mx-auto mt-7 overflow-hidden">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full bg-[#F4F1EA]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
