import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  FRAMES,
  FrameId,
  PRODUCTS,
  Product,
  SIZES,
  Size,
  dimensions,
  findFrame,
  money,
  photoSrc,
  priceOf,
  whatsappUrl,
} from '../data/catalog';
import { trackEvent } from '../lib/tracking';
import type { LightId, Wall3D } from '../lib/wall3d';
import { pieceLayout, renderMontage, withCaption } from '../lib/wallExport';
import { boardSrc, frameSrc } from '../lib/wood';
import { Cover } from './Photo';

const SAMPLE = { src: './images/pared-vacia-consola.webp', wallCm: 305, y: 34, aspect: 1.5 };
const MIN_WALL = 100;
const MAX_WALL = 800;
const REFERENCES = [
  { label: 'Consola de 140', cm: 140 },
  { label: 'Cama de 160', cm: 160 },
  { label: 'Sillón de 220', cm: 220 },
];
const LIGHTS: { id: LightId; label: string; turn: number }[] = [
  { id: 'izquierda', label: 'Izquierda', turn: -90 },
  { id: 'arriba', label: 'Arriba', turn: 0 },
  { id: 'derecha', label: 'Derecha', turn: 90 },
];
type Point = { x: number; y: number };
type Handle = 'piece' | 'a' | 'b';
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

const Icon: React.FC<{ d: string; turn?: number }> = ({ d, turn }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" style={turn ? { transform: `rotate(${turn}deg)` } : undefined}>
    <path d={d} />
  </svg>
);
const SUN = 'M3 19h18M5.5 19a6.5 6.5 0 0 1 13 0M12 4v4M4 8l2 2.5M20 8l-2 2.5M2 13l1.4.6M22 13l-1.4.6';
const Tick = () => (
  <span className="wall-tick">
    <Icon d="m5 12 4.5 4.5L19 7" />
  </span>
);

interface Props {
  product: Product;
  size: Size;
  frame: FrameId;
  onProduct: (p: Product) => void;
  onSize: (s: Size) => void;
  onFrame: (f: FrameId) => void;
  onAdd: (p: Product) => void;
}

export const WallTester: React.FC<Props> = ({ product, size, frame, onProduct, onSize, onFrame, onAdd }) => {
  const [photo, setPhoto] = useState<string | null>(null);
  const [wallCm, setWallCm] = useState(SAMPLE.wallCm);
  const [points, setPoints] = useState<Record<Handle, Point>>({
    piece: { x: 50, y: SAMPLE.y },
    a: { x: 22, y: 66 },
    b: { x: 78, y: 66 },
  });
  const [measuring, setMeasuring] = useState(false);
  const [reference, setReference] = useState('220');
  const [notice, setNotice] = useState('');
  const [exporting, setExporting] = useState(false);
  const [stageW, setStageW] = useState(760);
  const [aspect, setAspect] = useState(SAMPLE.aspect);
  const [near, setNear] = useState(false);
  const [engine, setEngine] = useState<Wall3D | null>(null);
  // Hasta que el 3D está listo, o si el equipo no puede, el cuadro se ve plano
  const [view, setView] = useState<'espera' | '3d' | 'plano'>('espera');
  const [light, setLight] = useState<LightId>('izquierda');
  const [tilt, setTilt] = useState(0);
  const [toned, setToned] = useState(true);
  const room = useRef<HTMLImageElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const piece = useRef<HTMLDivElement>(null);
  const picks = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const drag = useRef<{ handle: Handle; dx: number; dy: number } | null>(null);

  useEffect(() => {
    if (!stage.current) return;
    const observer = new ResizeObserver(([entry]) => setStageW(entry.contentRect.width));
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);
  // Mientras se usa el simulador se esconde el WhatsApp flotante: acá está «Pedir ayuda»
  useEffect(() => {
    if (!stage.current) return;
    const root = document.documentElement;
    const observer = new IntersectionObserver(([entry]) => root.toggleAttribute('data-simulador', entry.isIntersecting), { rootMargin: '-25% 0px' });
    observer.observe(stage.current);
    return () => {
      observer.disconnect();
      root.removeAttribute('data-simulador');
    };
  }, []);
  useEffect(() => () => void (photo && URL.revokeObjectURL(photo)), [photo]);

  // El 3D se baja recién cuando la persona se acerca a esta parte de la página
  useEffect(() => {
    if (!stage.current) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: '700px' });
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    let made: Wall3D | null = null;
    const giveUp = () => {
      if (cancelled) return;
      if (made) setPoints((p) => ({ ...p, piece: made!.position() }));
      setEngine(null);
      setView('plano');
    };
    import('../lib/wall3d')
      .then(({ createWall3D }) => {
        if (cancelled || !host.current) return;
        made = createWall3D({
          host: host.current,
          reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
          onBounds: (b) => {
            if (!piece.current?.classList.contains('is-3d')) return;
            const s = piece.current.style;
            s.left = `${b.left}%`;
            s.top = `${b.top}%`;
            s.width = `${b.width}%`;
            s.height = `${b.height}%`;
          },
          onLost: giveUp,
        });
        setEngine(made);
      })
      .catch(giveUp);
    return () => {
      cancelled = true;
      made?.dispose();
      setEngine(null);
      setView('espera');
    };
  }, [near]);

  const layout = pieceLayout(product, size, frame);
  useEffect(() => engine?.setScale(wallCm, aspect), [engine, wallCm, aspect]);
  useEffect(() => engine?.setLight(light), [engine, light]);
  useEffect(() => engine?.setTilt(tilt), [engine, tilt]);
  useEffect(() => engine?.setTone(toned), [engine, toned]);
  useEffect(() => engine?.setHidden(measuring), [engine, measuring]);
  useEffect(() => {
    engine?.setPosition(points.piece.x, points.piece.y);
    // Solo al crear el 3D: después la posición la lleva él
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine]);
  const roomReady = useRef<Promise<void>>(Promise.resolve());
  useEffect(() => {
    if (!engine) return;
    roomReady.current = engine.setRoom(photo ?? SAMPLE.src);
    roomReady.current.catch(() => setView('plano'));
  }, [engine, photo]);
  useEffect(() => {
    if (!engine) return;
    let current = true;
    const [l, t, r, b] = product.box;
    engine
      .setPiece({
        key: product.id,
        src: photoSrc(product, 768),
        crop: [(l + 2) / 300, (t + 2) / 300, (r - l - 8) / 300, (b - t - 8) / 300],
        w: layout.w,
        h: layout.h,
        border: layout.border,
        mat: layout.mat,
        frame,
      })
      .then(() => roomReady.current)
      .then(() => current && setView('3d'))
      .catch(() => current && setView('plano'));
    return () => void (current = false);
    // layout sale de estos tres datos
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, product, size, frame]);
  const is3d = view === '3d' && !!engine;
  useLayoutEffect(() => {
    if (is3d) engine?.refresh();
  }, [is3d, engine]);
  useEffect(() => {
    const list = picks.current;
    const chosen = list?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (list && chosen) list.scrollTo({ left: chosen.offsetLeft - (list.clientWidth - chosen.offsetWidth) / 2 });
  }, [product]);

  const move = (handle: Handle, x: number, y: number) =>
    handle === 'piece' && is3d ? engine!.moveTo(x, y) : setPoints((p) => ({ ...p, [handle]: { x: clamp(x, 4, 96), y: clamp(y, 4, 96) } }));

  const where = (handle: Handle) => (handle === 'piece' && is3d ? engine!.position() : points[handle]);
  const centre = (y: number) => {
    setPoints((p) => ({ ...p, piece: { x: 50, y } }));
    engine?.setPosition(50, y);
  };

  const receive = (f?: File) => {
    if (!f) return;
    if (!/^image\/(jpeg|png|webp|avif)$/.test(f.type)) {
      setNotice('Ese formato no se puede abrir acá. Usá una foto JPG o PNG.');
      return;
    }
    const url = URL.createObjectURL(f);
    const probe = new Image();
    probe.onload = () => {
      setPhoto(url);
      centre(38);
      setMeasuring(true);
      setNotice('');
      trackEvent('WallSimulatorUpload', { artwork: product.id });
    };
    probe.onerror = () => {
      URL.revokeObjectURL(url);
      setNotice('No pudimos abrir esa foto. Probá con otra en JPG o PNG.');
    };
    probe.src = url;
  };

  const reset = () => {
    setPhoto(null);
    setWallCm(SAMPLE.wallCm);
    setMeasuring(false);
    setNotice('');
    centre(SAMPLE.y);
  };

  const applyMeasure = () => {
    const box = stage.current?.getBoundingClientRect();
    const cm = Number(reference);
    if (!box || !(cm >= 20 && cm <= 800)) {
      setNotice('Poné una medida entre 20 y 800 cm.');
      return;
    }
    const px = Math.hypot(((points.b.x - points.a.x) / 100) * box.width, ((points.b.y - points.a.y) / 100) * box.height);
    if (px < 24) {
      setNotice('Separá más los dos puntos.');
      return;
    }
    const measured = Math.round((cm * box.width) / px);
    if (measured < MIN_WALL || measured > MAX_WALL) {
      setNotice('La medida no coincide con la foto. Revisá los puntos y los centímetros.');
      return;
    }
    setWallCm(measured);
    setMeasuring(false);
    setNotice('Listo, el cuadro está a escala.');
    trackEvent('WallSimulatorCalibrate', { ref_cm: cm, wall_width_cm: measured });
  };

  const release = () => {
    drag.current = null;
    engine?.setMoving(false);
  };
  const handlers = (handle: Handle) => ({
    onPointerDown: (e: React.PointerEvent) => {
      const box = stage.current?.getBoundingClientRect();
      if (!e.isPrimary || e.button !== 0 || !box) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      const from = where(handle);
      drag.current = {
        handle,
        dx: from.x - ((e.clientX - box.left) / box.width) * 100,
        dy: from.y - ((e.clientY - box.top) / box.height) * 100,
      };
      if (handle === 'piece') engine?.setMoving(true);
    },
    onPointerMove: (e: React.PointerEvent) => {
      const box = stage.current?.getBoundingClientRect();
      const d = drag.current;
      if (!box || d?.handle !== handle) return;
      move(handle, ((e.clientX - box.left) / box.width) * 100 + d.dx, ((e.clientY - box.top) / box.height) * 100 + d.dy);
    },
    onPointerUp: release,
    onPointerCancel: release,
    onKeyDown: (e: React.KeyboardEvent) => {
      const step = e.shiftKey ? 5 : 1;
      const delta = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (!delta) return;
      e.preventDefault();
      const from = where(handle);
      move(handle, from.x + delta[0], from.y + delta[1]);
    },
  });

  const k = stageW / wallCm;
  const color = findFrame(frame)?.color;
  const { w, h } = dimensions(product, size);
  const message = `Hola Henris, probé este cuadro en mi pared: ${product.title}, ${size.label} cm, ${findFrame(frame)?.label.toLowerCase()}. ¿Me ayudan a elegir la medida? Les mando la foto.`;

  const download = async () => {
    setExporting(true);
    try {
      const wall = room.current;
      const px = Math.min(1600, wall?.naturalWidth || 1600);
      const flat = () => renderMontage({
        room: photo ?? SAMPLE.src,
        product,
        size,
        frame,
        wallCm,
        x: points.piece.x,
        y: points.piece.y,
      });
      const blob = is3d
        ? await withCaption(engine!.snapshot(px, Math.round(px / aspect)), product, size, frame)
        : await flat();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `henris-${product.id}.jpg`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 120000); // en iPhone hay que aceptar la descarga
      setNotice('Imagen descargada.');
      trackEvent('WallSimulatorExport', { artwork: product.id, size: size.id, frame });
    } catch {
      setNotice('No pudimos crear la imagen. Hacé una captura de pantalla.');
    } finally {
      setExporting(false);
    }
  };

  const upload = () => file.current?.click();
  return (
    <section className="section wall-section" id="pared" aria-labelledby="wall-title">
      <h2 id="wall-title">Probalo en tu pared</h2>
      <div className="wall">
        <div className="wall-view">
          <div
            ref={stage}
            className="wall-stage"
            style={{ '--ar': aspect } as React.CSSProperties}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              receive(e.dataTransfer.files[0]);
            }}
            onPointerMove={(e) => {
              if (e.pointerType !== 'mouse') return;
              const box = e.currentTarget.getBoundingClientRect();
              engine?.hover((e.clientX - box.left) / box.width - 0.5, (e.clientY - box.top) / box.height - 0.5);
            }}
            onPointerLeave={() => engine?.hover(0, 0)}
          >
            <img
              ref={room}
              src={photo ?? SAMPLE.src}
              alt={photo ? 'Tu pared' : 'Pared de ejemplo sobre una consola de madera'}
              draggable={false}
              onLoad={(e) => setAspect(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)}
            />
            <div ref={host} className={`wall-3d${is3d ? ' is-on' : ''}`} />
            <div
              key={is3d ? '3d' : 'plano'}
              ref={piece}
              className={`wall-piece${is3d ? ' is-3d' : ''}`}
              role="group"
              tabIndex={0}
              aria-label={`${product.title}, ${w} por ${h} cm. Movelo con las flechas.`}
              {...handlers('piece')}
              style={
                is3d
                  ? { pointerEvents: measuring ? 'none' : undefined }
                  : {
                      left: `${points.piece.x}%`,
                      top: `${points.piece.y}%`,
                      width: w * k,
                      height: h * k,
                      background: layout.mat ? '#fff' : (color ?? undefined),
                      borderWidth: color ? Math.max(1.5, layout.border * k) : 0,
                      borderStyle: 'solid',
                      borderColor: color ?? undefined,
                      borderImage: frame === 'lamina' ? undefined : `url(${frameSrc(frame)}) 80 stretch`,
                      padding: layout.mat * k,
                      boxShadow: `${1.4 * k}px ${2 * k}px ${4 * k}px rgba(20,18,15,.34)`,
                      opacity: measuring ? 0.45 : 1,
                      pointerEvents: measuring ? 'none' : undefined,
                    }
              }
            >
              {!is3d && <Cover product={product} ratio={layout.photoW / layout.photoH} px={768} />}
            </div>
            {measuring && (
              <>
                <svg className="ruler" aria-hidden="true">
                  <line x1={`${points.a.x}%`} y1={`${points.a.y}%`} x2={`${points.b.x}%`} y2={`${points.b.y}%`} />
                </svg>
                {(['a', 'b'] as const).map((id) => (
                  <button
                    key={id}
                    type="button"
                    className="ruler-dot"
                    aria-label={id === 'a' ? 'Primer punto. Movelo con las flechas.' : 'Segundo punto. Movelo con las flechas.'}
                    style={{ left: `${points[id].x}%`, top: `${points[id].y}%` }}
                    {...handlers(id)}
                  />
                ))}
              </>
            )}
          </div>
          {measuring ? (
            <div className="measure">
              <p>Poné los dos puntos en las puntas de un mueble y decinos cuánto mide.</p>
              <div className="wall-row">
                {REFERENCES.map((r) => (
                  <button key={r.cm} type="button" aria-pressed={Number(reference) === r.cm} onClick={() => setReference(String(r.cm))}>
                    {r.label}
                  </button>
                ))}
              </div>
              <div className="fields">
                <label className="field">
                  Mide, en cm
                  <input type="number" inputMode="numeric" value={reference} onChange={(e) => setReference(e.target.value)} />
                </label>
                <button type="button" className="wall-main" onClick={applyMeasure}>
                  Poner a escala
                </button>
                <button type="button" onClick={() => setMeasuring(false)}>
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="wall-facts">
                <span>
                  <Icon d="M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3" />
                  Arrastrá el cuadro
                </span>
                <span>
                  <Icon d="m2 16 14-14 6 6-14 14zM6 12l2 2M9 9l3 3M12 6l2 2" />
                  {w} × {h} cm
                </span>
              </div>
              {view !== 'plano' && (
                <div className="wall-tools">
                  <div className="wall-light">
                    <span>Luz</span>
                    <div role="group" aria-label="De dónde viene la luz">
                      {LIGHTS.map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          aria-label={l.label}
                          title={`Luz: ${l.label.toLowerCase()}`}
                          aria-pressed={light === l.id}
                          disabled={!is3d}
                          onClick={() => setLight(l.id)}
                        >
                          <Icon d={SUN} turn={l.turn} />
                          <span>{l.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="wall-tilt">
                    <label htmlFor="wall-tilt">Inclinar</label>
                    <input
                      id="wall-tilt"
                      type="range"
                      min={-35}
                      max={35}
                      value={tilt}
                      disabled={!is3d}
                      aria-valuetext={tilt ? `${tilt} grados` : 'De frente'}
                      onChange={(e) => setTilt(Number(e.target.value))}
                    />
                    <button type="button" aria-label="De frente" title="De frente" disabled={!is3d} onClick={() => setTilt(0)}>
                      <Icon d="M4 4v6h6M4.5 10A8 8 0 1 1 5 16" />
                      <span>De frente</span>
                    </button>
                  </div>
                </div>
              )}
              <div className="wall-room">
                <div className="wall-row">
                  <button type="button" onClick={upload}>
                    <Icon d="M4 8h4l2-3h4l2 3h4v12H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7" />
                    {photo ? 'Cambiar la foto' : 'Subir foto de mi pared'}
                  </button>
                  {photo && (
                    <>
                      <button type="button" onClick={() => setMeasuring(true)}>
                        Medir con un mueble
                      </button>
                      {is3d && (
                        <button type="button" aria-pressed={toned} onClick={() => setToned(!toned)}>
                          Igualar con la luz de mi foto
                        </button>
                      )}
                      <button type="button" onClick={reset}>
                        Quitar
                      </button>
                    </>
                  )}
                </div>
                {photo ? (
                  <label className="range">
                    <span>
                      Ancho de pared que se ve <b>{wallCm} cm</b>
                    </span>
                    <input type="range" min={MIN_WALL} max={MAX_WALL} step={5} value={wallCm} onChange={(e) => setWallCm(Number(e.target.value))} />
                  </label>
                ) : (
                  <p className="note">La foto queda en tu dispositivo, no se sube a ningún lado.</p>
                )}
              </div>
            </>
          )}
          <p className="note" role="status">
            {notice}
          </p>
          <input
            ref={file}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            hidden
            onChange={(e) => {
              receive(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>

        <div className="wall-panel">
          <div>
            <h3>
              Cuadro <span>{product.title}</span>
            </h3>
            <div className="wall-picks" role="group" aria-label="Cuadro" ref={picks}>
              {PRODUCTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="wall-thumb"
                  aria-pressed={p.id === product.id}
                  aria-label={p.title}
                  title={p.title}
                  onClick={() => onProduct(p)}
                >
                  <Cover product={p} />
                  <Tick />
                </button>
              ))}
            </div>
          </div>
          <div>
            <h3>Marco</h3>
            <div className="wall-frames" role="group" aria-label="Marco">
              {FRAMES.map((f) => (
                <button key={f.id} type="button" aria-pressed={f.id === frame} onClick={() => onFrame(f.id)}>
                  <span className="wall-thumb">
                    {f.id === 'lamina' ? <Cover product={product} ratio={1.6} /> : <span className="board" style={near ? { backgroundImage: `url(${boardSrc(f.id)})` } : undefined} />}
                    <Tick />
                  </span>
                  {f.label.replace('Marco ', '').replace(/^./, (c) => c.toUpperCase())}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h3>
              Medida <span>(cm)</span>
            </h3>
            <div className="wall-sizes" role="group" aria-label="Medida en centímetros">
              {SIZES.map((s) => (
                <button key={s.id} type="button" aria-pressed={s.id === size.id} onClick={() => onSize(s)}>
                  {s.label}
                </button>
              ))}
            </div>
            <p className="note">
              {frame === 'lamina' ? 'Lámina sola, sin marco ni vidrio.' : layout.mat ? 'Incluye marco, vidrio y paspartú blanco.' : 'Incluye marco y vidrio.'}
            </p>
          </div>
          <div className="wall-buy">
            <p>
              Total <strong aria-live="polite">{money(priceOf(size, frame))}</strong>
            </p>
            <button type="button" className="wall-main" onClick={() => onAdd(product)}>
              Agregar al carrito
            </button>
          </div>
          <div className="wall-more">
            <button type="button" onClick={download} disabled={exporting}>
              {exporting ? 'Creando imagen' : 'Descargar imagen'}
            </button>
            <a
              href={whatsappUrl(message)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('ContactWhatsApp', { source: 'simulador', artwork: product.id })}
            >
              Pedir ayuda
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
