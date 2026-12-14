import { StoreProvider } from './context/StoreContext';
import { PageLoader } from './components/PageLoader';
import { Navbar } from './components/Navbar';
import { HeroShowroom } from './components/HeroShowroom';
import { NewArrivalsSection, CollectionSections } from './components/CollectionSections';
import { TheRailSection } from './components/TheRailSection';
import { BrandStorySection } from './components/BrandStorySection';
import { NewsletterFooter } from './components/NewsletterFooter';
import { CartDrawer } from './components/CartDrawer';
import { ProductInspectorModal } from './components/ProductInspectorModal';
import { OverlaysModal } from './components/OverlaysModal';
import { ToastNotification } from './components/ToastNotification';

export function App() {
  return (
    <StoreProvider>
      <div className="min-h-screen bg-[#F4F1EA] text-[#111111]">
        <PageLoader />
        <Navbar />

        <main>
          {/* Section 1: Full-Screen 3D Fashion Showroom */}
          <HeroShowroom />

          {/* Section 2: New Arrivals */}
          <NewArrivalsSection />

          {/* Section 3: Horizontal Floating Collection ("THE RAIL") */}
          <TheRailSection />

          {/* Sections 4–6: Men, Women, Best Sellers */}
          <CollectionSections />

          {/* Section 7: Brand Story */}
          <BrandStorySection />
        </main>

        {/* Sections 8–9: Newsletter & Luxury Footer */}
        <NewsletterFooter />

        {/* Interactive Drawers, Inspector, Search, Express Checkout, Toast */}
        <CartDrawer />
        <ProductInspectorModal />
        <OverlaysModal />
        <ToastNotification />
      </div>
    </StoreProvider>
  );
}

export default App;
