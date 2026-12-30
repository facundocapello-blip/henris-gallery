import React, { useState } from 'react';
import {
  ARTWORKS,
  Artwork,
  CatalogCategory,
  FRAME_OPTIONS,
  FrameOptionId,
  GLASS_OPTIONS,
} from './data/artworks';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { IntentStrip } from './components/IntentStrip';
import { CatalogSection } from './components/CatalogSection';
import { CraftSection } from './components/CraftSection';
import {
  CustomFrameCartPayload,
  CustomFramingQuoter,
} from './components/CustomFramingQuoter';
import { WallTesterSection } from './components/WallTesterSection';
import {
  ArtworkDetailModal,
  ConfiguredCartItem,
} from './components/ArtworkDetailModal';
import { CartDrawer, CartEntry } from './components/CartDrawer';
import { Footer } from './components/Footer';

export const App: React.FC = () => {
  const [activeCategory, setActiveCategory] =
    useState<CatalogCategory>('Todas');
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [cartItems, setCartItems] = useState<CartEntry[]>([]);
  const [wallPreset, setWallPreset] = useState<{
    artworkId: string;
    sizeId: string;
    frameId: FrameOptionId;
  } | null>(null);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavigateCatalog = (category: CatalogCategory) => {
    setActiveCategory(category);
    scrollToSection('colecciones');
  };

  const handleAddArtworkToCart = (configured: ConfiguredCartItem) => {
    const frameObj =
      FRAME_OPTIONS.find((f) => f.id === configured.frameId) ??
      FRAME_OPTIONS[0];
    const glassObj =
      GLASS_OPTIONS.find((g) => g.id === configured.glassId) ??
      GLASS_OPTIONS[0];
    const key = `${configured.artwork.id}__${configured.size.id}__${configured.frameId}__${configured.glassId}`;
    const specSummary = `${configured.size.label} · ${frameObj.shortLabel} · ${glassObj.label}`;

    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key,
          title: configured.artwork.title,
          code: configured.artwork.code,
          specSummary,
          thumbSrc: configured.artwork.images.ambiente,
          unitPriceArs: configured.unitPriceArs,
          quantity: 1,
        },
      ];
    });

    setSelectedArtwork(null);
    setCartOpen(true);
  };

  const handleAddCustomFrameToCart = (payload: CustomFrameCartPayload) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === payload.id);
      if (existing) {
        return prev.map((item) =>
          item.key === payload.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          key: payload.id,
          title: payload.title,
          code: 'TALLER-MEDIDA',
          specSummary: payload.specSummary,
          thumbSrc: './images/detalle-esquina-roble.jpg',
          unitPriceArs: payload.unitPriceArs,
          quantity: 1,
        },
      ];
    });
    setCartOpen(true);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleLoadInWallTester = (
    artwork: Artwork,
    sizeId: string,
    frameId: FrameOptionId
  ) => {
    setWallPreset({
      artworkId: artwork.id,
      sizeId,
      frameId,
    });
    setSelectedArtwork(null);
    setTimeout(() => {
      scrollToSection('probalo-en-tu-pared');
    }, 60);
  };

  const totalCartCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <div>
      <Header
        cartCount={totalCartCount}
        onOpenCart={() => setCartOpen(true)}
        onNavigateCatalog={handleNavigateCatalog}
        onScrollToSection={scrollToSection}
      />

      <main>
        <Hero
          featuredDiptych={ARTWORKS[0]}
          onExploreCollections={() => handleNavigateCatalog('Todas')}
          onGoCustomFraming={() => scrollToSection('enmarcado-a-medida')}
          onOpenFeaturedArtwork={(art) => setSelectedArtwork(art)}
        />

        <IntentStrip
          onSelectCategory={handleNavigateCatalog}
          onScrollToCustomFraming={() => scrollToSection('enmarcado-a-medida')}
        />

        <CatalogSection
          artworks={ARTWORKS}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          onOpenArtwork={(art) => setSelectedArtwork(art)}
        />

        <CraftSection />

        <CustomFramingQuoter onAddCustomToCart={handleAddCustomFrameToCart} />

        <WallTesterSection presetSelection={wallPreset} />
      </main>

      <Footer />

      <ArtworkDetailModal
        artwork={selectedArtwork}
        onClose={() => setSelectedArtwork(null)}
        onAddToCart={handleAddArtworkToCart}
        onLoadInWallTester={handleLoadInWallTester}
      />

      <CartDrawer
        isOpen={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
      />
    </div>
  );
};
