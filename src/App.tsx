import React, { useCallback, useEffect, useState } from 'react';
import {
  ARTWORKS,
  Artwork,
  CATALOG_CATEGORIES,
  CatalogCategory,
  FRAME_OPTIONS,
  FrameOptionId,
  GLASS_OPTIONS,
  GlassOptionId,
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
import { trackEvent } from './lib/tracking';

const CART_STORAGE_KEY = 'henris_gallery_cart_v2';

function readInitialCart(): CartEntry[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function parseUrlState(): {
  category: CatalogCategory;
  artwork: Artwork | null;
  initialConfig?: {
    sizeId?: string;
    frameId?: FrameOptionId;
    glassId?: GlassOptionId;
  };
} {
  const params = new URLSearchParams(window.location.search);
  const catParam = params.get('categoria') as CatalogCategory | null;
  const category =
    catParam && CATALOG_CATEGORIES.includes(catParam) ? catParam : 'Todas';

  const obraId = params.get('obra');
  const artwork = obraId
    ? ARTWORKS.find((item) => item.id === obraId) ?? null
    : null;

  const sizeId = params.get('medida') ?? undefined;
  const frameId = (params.get('marco') as FrameOptionId | null) ?? undefined;
  const glassId = (params.get('vidrio') as GlassOptionId | null) ?? undefined;

  return {
    category,
    artwork,
    initialConfig: artwork ? { sizeId, frameId, glassId } : undefined,
  };
}

export const App: React.FC = () => {
  const initialUrl = parseUrlState();

  const [activeCategory, setActiveCategory] = useState<CatalogCategory>(
    initialUrl.category
  );
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(
    initialUrl.artwork
  );
  const [modalInitialConfig, setModalInitialConfig] = useState<
    | {
        sizeId?: string;
        frameId?: FrameOptionId;
        glassId?: GlassOptionId;
      }
    | undefined
  >(initialUrl.initialConfig);
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [cartItems, setCartItems] = useState<CartEntry[]>(readInitialCart);
  const [wallPreset, setWallPreset] = useState<{
    artworkId: string;
    sizeId: string;
    frameId: FrameOptionId;
    glassId: GlassOptionId;
  } | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    const handlePopState = () => {
      const next = parseUrlState();
      setActiveCategory(next.category);
      setSelectedArtwork(next.artwork);
      setModalInitialConfig(next.initialConfig);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const writeUrl = useCallback(
    (
      nextCategory: CatalogCategory,
      obra: {
        id: string;
        sizeId?: string;
        frameId?: FrameOptionId;
        glassId?: GlassOptionId;
      } | null,
      mode: 'push' | 'replace'
    ) => {
      const params = new URLSearchParams();
      if (nextCategory !== 'Todas') {
        params.set('categoria', nextCategory);
      }
      if (obra) {
        params.set('obra', obra.id);
        if (obra.sizeId) params.set('medida', obra.sizeId);
        if (obra.frameId) params.set('marco', obra.frameId);
        if (obra.glassId) params.set('vidrio', obra.glassId);
      }
      const query = params.toString();
      const nextUrl = `${window.location.pathname}${
        query ? `?${query}` : ''
      }${window.location.hash}`;

      if (mode === 'push') {
        window.history.pushState(null, '', nextUrl);
      } else {
        window.history.replaceState(null, '', nextUrl);
      }
    },
    []
  );

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      const reduce = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      el.scrollIntoView({
        behavior: reduce ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const handleSelectCategory = (category: CatalogCategory) => {
    setActiveCategory(category);
    writeUrl(category, null, 'replace');
    trackEvent('FilterCategory', { category });
  };

  const handleNavigateCatalog = (category: CatalogCategory) => {
    setActiveCategory(category);
    writeUrl(category, null, 'replace');
    trackEvent('FilterCategory', { category });
    scrollToSection('colecciones');
  };

  const handleOpenArtwork = (artwork: Artwork) => {
    setModalInitialConfig(undefined);
    setSelectedArtwork(artwork);
    writeUrl(
      activeCategory,
      {
        id: artwork.id,
        sizeId: artwork.defaultSizeId,
        frameId: artwork.defaultFrameId,
        glassId: artwork.defaultGlassId,
      },
      'push'
    );
  };

  const handleCloseArtwork = () => {
    if (!selectedArtwork) return;
    setSelectedArtwork(null);
    writeUrl(activeCategory, null, 'push');
  };

  const handleModalConfigChange = useCallback(
    (
      artworkId: string,
      sizeId: string,
      frameId: FrameOptionId,
      glassId: GlassOptionId
    ) => {
      writeUrl(
        activeCategory,
        { id: artworkId, sizeId, frameId, glassId },
        'replace'
      );
    },
    [activeCategory, writeUrl]
  );

  const handleAddArtworkToCart = (configured: ConfiguredCartItem) => {
    const frameObj =
      FRAME_OPTIONS.find((f) => f.id === configured.frameId) ??
      FRAME_OPTIONS[0];
    const glassObj =
      GLASS_OPTIONS.find((g) => g.id === configured.glassId) ??
      GLASS_OPTIONS[0];
    const matVal =
      configured.passepartoutCm !== undefined
        ? configured.passepartoutCm
        : configured.size.passepartoutCm;
    const key = `${configured.artwork.id}__${configured.size.id}__${configured.frameId}__${configured.glassId}__${matVal}`;
    const specSummary = `${configured.size.label} · ${frameObj.shortLabel} · ${glassObj.shortLabel} · Passepartout ${matVal} cm`;

    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(99, item.quantity + 1) }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          title: configured.artwork.title,
          code: configured.artwork.code,
          specSummary,
          unitPriceArs: configured.unitPriceArs,
          quantity: 1,
          artworkConfig: {
            artworkId: configured.artwork.id,
            sizeId: configured.size.id,
            frameId: configured.frameId,
            passepartoutCm: matVal,
          },
        },
      ];
    });

    trackEvent('AddToCart', {
      content_id: configured.artwork.id,
      value: configured.unitPriceArs,
      currency: 'ARS',
    });

    if (selectedArtwork) {
      setSelectedArtwork(null);
      writeUrl(activeCategory, null, 'replace');
    }
    setCartOpen(true);
  };

  const handleAddCustomFrameToCart = (payload: CustomFrameCartPayload) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === payload.id);
      if (existing) {
        return prev.map((item) =>
          item.key === payload.id
            ? { ...item, quantity: Math.min(99, item.quantity + 1) }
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
          unitPriceArs: payload.unitPriceArs,
          quantity: 1,
          customPreview: payload.customPreview,
        },
      ];
    });
    trackEvent('AddToCart', {
      content_id: payload.id,
      value: payload.unitPriceArs,
      currency: 'ARS',
    });
    setCartOpen(true);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.key === key
          ? { ...item, quantity: Math.min(99, Math.max(1, item.quantity + delta)) }
          : item
      )
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleRestoreItem = (entry: CartEntry) => {
    setCartItems((prev) => {
      if (prev.some((i) => i.key === entry.key)) return prev;
      return [entry, ...prev];
    });
  };

  const handleLoadInWallTester = (
    artwork: Artwork,
    sizeId: string,
    frameId: FrameOptionId,
    glassId: GlassOptionId
  ) => {
    setWallPreset({
      artworkId: artwork.id,
      sizeId,
      frameId,
      glassId,
    });
    setSelectedArtwork(null);
    writeUrl(activeCategory, null, 'replace');
    setTimeout(() => {
      scrollToSection('probalo-en-tu-pared');
    }, 60);
  };

  const totalCartCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );
  const isOverlayOpen = Boolean(selectedArtwork || cartOpen);

  return (
    <div>
      <div inert={isOverlayOpen ? true : undefined}>
        <Header
          cartCount={totalCartCount}
          activeCategory={activeCategory}
          onOpenCart={() => setCartOpen(true)}
          onNavigateCatalog={handleNavigateCatalog}
          onScrollToSection={scrollToSection}
        />

        <main>
          <Hero
            featuredDiptych={ARTWORKS[0]}
            onExploreCollections={() => handleNavigateCatalog('Todas')}
            onGoCustomFraming={() => scrollToSection('enmarcado-a-medida')}
            onOpenFeaturedArtwork={handleOpenArtwork}
          />

          <IntentStrip
            onSelectCategory={handleNavigateCatalog}
            onScrollToCustomFraming={() => scrollToSection('enmarcado-a-medida')}
          />

          <CatalogSection
            artworks={ARTWORKS}
            activeCategory={activeCategory}
            onSelectCategory={handleSelectCategory}
            onOpenArtwork={handleOpenArtwork}
          />

          <CraftSection />

          <CustomFramingQuoter onAddCustomToCart={handleAddCustomFrameToCart} />

          <WallTesterSection
            presetSelection={wallPreset}
            onAddToCart={handleAddArtworkToCart}
            onOpenArtworkDetail={handleOpenArtwork}
          />
        </main>

        <Footer />
      </div>

      <ArtworkDetailModal
        artwork={selectedArtwork}
        initialConfig={modalInitialConfig}
        onClose={handleCloseArtwork}
        onConfigChange={handleModalConfigChange}
        onAddToCart={handleAddArtworkToCart}
        onLoadInWallTester={handleLoadInWallTester}
      />

      <CartDrawer
        isOpen={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onRestoreItem={handleRestoreItem}
      />
    </div>
  );
};
