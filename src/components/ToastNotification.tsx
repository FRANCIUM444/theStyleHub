import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ToastNotification: React.FC = () => {
  const { toast, setIsBagOpen } = useStore();

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.96 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-5 right-5 z-[95] bg-[#111111] text-[#F4F1EA] px-5 py-3.5 shadow-2xl border border-white/10 flex items-center gap-4 max-w-sm"
        >
          <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0">
            <Check className="w-3.5 h-3.5 text-[#D8D1C5]" />
          </div>
          <div className="min-w-0">
            <p className="font-grotesk text-xs font-medium tracking-wide truncate">
              {toast.message}
            </p>
            {toast.subtext && (
              <p className="font-index text-[9px] tracking-[0.16em] uppercase text-[#B5ACA0] mt-0.5 truncate">
                {toast.subtext}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setIsBagOpen(true)}
            className="ml-2 pl-3 border-l border-white/15 font-index text-[9px] tracking-[0.2em] uppercase text-[#D8D1C5] hover:text-white flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3 h-3" /> BAG
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
