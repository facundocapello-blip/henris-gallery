import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { Catalog } from './components/Catalog';
import { Framing } from './components/Framing';
import { Header, SectionId } from './components/Header';
import { Hero } from './components/Hero';
import { Ideas } from './components/Ideas';
import { ProductPage } from './components/ProductPage';
import { Footer, StoreInfo, WhatsAppButton } from './components/StoreInfo';
import { WallTester } from './components/WallTester';
import {
  DEFAULT_SIZE,
  FrameId,
  PRODUCTS,
  Product,
  Size,
  THEMES,
  Theme,
  findFrame,
  findProduct,
  findSize,
  priceOf,
} from './data/catalog';
import { fly } from './lib/fly';
import { trackEvent } from './lib/tracking';
import { travel } from './lib/travel';

const CART_KEY = 'henris_carrito_v3';

const readCart = (): CartItem[] => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(CART_KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return (saved as CartItem[]).filter(
      (i) => i && findProduct(i.id) && findSize(i.size) && findFrame(i.frame) && Number.isInteger(i.qty) && i.qty > 0,
    );
  } catch {
    return [];
  }
};

const readUrl = () => {
  const q = new URLSearchParams(location.search);
  return {
    product: findProduct(q.get('cuadro')) ?? null,
    theme: THEMES.find((t) => t === q.get('tema')) ?? null,
    size: findSize(q.get('medida')),
    frame: findFrame(q.get('marco'))?.id,
  };
};

const pageUrl = (product: Product | null, theme: Theme | null, size: Size, frame: FrameId) => {
  const q = new URLSearchParams();
  if (product) {
    q.set('cuadro', product.id);
    q.set('medida', size.id);
    q.set('marco', frame);
  } else if (theme) q.set('tema', theme);
  const text = q.toString();
  return `${location.pathname}${text ? `?${text}` : ''}`;
};

export const App: React.FC = () => {
  const [initial] = useState(readUrl);
  const [product, setProduct] = useState(initial.product);
  const [theme, setTheme] = useState(initial.theme);
  const [size, setSize] = useState(initial.size ?? DEFAULT_SIZE);
  const [frame, setFrame] = useState<FrameId>(initial.frame ?? 'madera');
  const [query, setQuery] = useState('');
  const [wallProduct, setWallProduct] = useState(initial.product ?? PRODUCTS[0]);
  const [cart, setCart] = useState(readCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [target, setTarget] = useState<SectionId | null>(null);
  const listScroll = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Navegación privada: el carrito dura lo que dura la visita
    }
  }, [cart]);

  // La dirección refleja lo que se ve, para poder compartir un cuadro
  useEffect(() => {
    history.replaceState(null, '', pageUrl(product, theme, size, frame));
    document.title = product ? `${product.title} | Henris Gallery` : 'Henris Gallery | Cuadros y marcos';
  }, [product, theme, size, frame]);

  useEffect(() => {
    const onPop = () => {
      const url = readUrl();
      setProduct(url.product);
      setTheme(url.theme);
      if (url.size) setSize(url.size);
      if (url.frame) setFrame(url.frame);
      const y = url.product ? 0 : listScroll.current;
      requestAnimationFrame(() => scrollTo({ top: y, behavior: 'instant' }));
    };
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (!target || product) return;
    // Directo: un recorrido animado de miles de píxeles cargaba el simulador al pasar y llegaba tarde o corrido
    document.getElementById(target)?.scrollIntoView({ behavior: 'instant' });
    setTarget(null);
  }, [target, product]);

  const open = useCallback(
    (p: Product, from?: Element | null, s = size, f = frame) => {
      if (!product) listScroll.current = scrollY;
      travel(from, () => {
        history.pushState(null, '', pageUrl(p, null, s, f));
        setSize(s);
        setFrame(f);
        setProduct(p);
        setWallProduct(p);
        scrollTo({ top: 0, behavior: 'instant' });
      });
      trackEvent('ViewContent', { content_ids: p.id, content_name: p.title, value: priceOf(s, f), currency: 'ARS' });
    },
    [product, size, frame],
  );

  const leaveProduct = () => {
    if (!product) return;
    history.pushState(null, '', pageUrl(null, theme, size, frame));
    setProduct(null);
  };
  const goTo = (id: SectionId) => {
    leaveProduct();
    setTarget(id);
  };

  const add = (p: Product, from?: Element | null, s = size, f = frame) => {
    setCart((items) => {
      const same = (i: CartItem) => i.id === p.id && i.size === s.id && i.frame === f;
      return items.some(same)
        ? items.map((i) => (same(i) ? { ...i, qty: i.qty + 1 } : i))
        : [...items, { id: p.id, size: s.id, frame: f, qty: 1 }];
    });
    fly(from, () => setCartOpen(true));
    trackEvent('AddToCart', { content_ids: p.id, content_name: p.title, value: priceOf(s, f), currency: 'ARS' });
  };

  return (
    <>
      <Header
        query={query}
        cartCount={cart.reduce((n, i) => n + i.qty, 0)}
        onQuery={(value) => {
          setQuery(value);
          setTheme(null);
          leaveProduct();
        }}
        onSubmitQuery={() => goTo('cuadros')}
        onHome={() => {
          leaveProduct();
          setQuery('');
          setTheme(null);
          scrollTo({ top: 0 });
        }}
        onSection={goTo}
        onOpenCart={() => setCartOpen(true)}
      />
      <main>
        {product ? (
          <ProductPage
            product={product}
            size={size}
            frame={frame}
            onSize={setSize}
            onFrame={setFrame}
            onBack={() => {
              leaveProduct();
              const y = listScroll.current;
              requestAnimationFrame(() => scrollTo({ top: y, behavior: 'instant' }));
            }}
            onOpen={open}
            onAdd={add}
            onTryOnWall={() => goTo('pared')}
          />
        ) : (
          <>
            {!query.trim() && <Hero onOpen={open} onAdd={add} />}
            <Catalog
              theme={theme}
              query={query}
              size={size}
              frame={frame}
              onTheme={(t) => {
                setTheme(t);
                setQuery('');
                if (t) {
                  setTarget('cuadros');
                  trackEvent('FilterCategory', { category: t });
                }
              }}
              onSize={setSize}
              onFrame={setFrame}
              onClear={() => {
                setTheme(null);
                setQuery('');
              }}
              onOpen={open}
              onAdd={add}
            />
            <Ideas onOpen={open} />
            <WallTester
              product={wallProduct}
              size={size}
              frame={frame}
              onProduct={setWallProduct}
              onSize={setSize}
              onFrame={setFrame}
              onAdd={add}
            />
            <Framing />
            <StoreInfo />
          </>
        )}
      </main>
      <Footer />
      <WhatsAppButton />
      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onQty={(index, qty) =>
          setCart((items) => (qty > 0 ? items.map((i, n) => (n === index ? { ...i, qty } : i)) : items.filter((_, n) => n !== index)))
        }
      />
    </>
  );
};
