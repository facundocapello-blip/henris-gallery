import React, { useEffect, useRef, useState } from 'react';
import {
  FRAMES,
  FrameId,
  LOCAL_PHOTOS,
  PRODUCTS,
  Product,
  SIZES,
  Size,
  dimensions,
  findFrame,
  money,
  priceOf,
  whatsappUrl,
} from '../data/catalog';
import { trackEvent } from '../lib/tracking';
import { pieceLayout, renderMontage } from '../lib/wallExport';
import { Cover } from './Photo';

const SAMPLE = { src: './images/pared-vacia-consola.webp', wallCm: 305, y: 34 };
const MIN_WALL = 100;
const MAX_WALL = 800;
const REFERENCES = [
  { label: 'Consola de 140', cm: 140 },
  { label: 'Cama de 160', cm: 160 },
  { label: 'Sillón de 220', cm: 220 },
];
type Point = { x: number; y: number };
type Handle = 'piece' | 'a' | 'b';
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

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
  const stage = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const drag = useRef<{ handle: Handle; dx: number; dy: number } | null>(null);

  useEffect(() => {
    if (!stage.current) return;
    const observer = new ResizeObserver(([entry]) => setStageW(entry.contentRect.width));
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => () => void (photo && URL.revokeObjectURL(photo)), [photo]);

  const move = (handle: Handle, x: number, y: number) =>
    setPoints((p) => ({ ...p, [handle]: { x: clamp(x, 4, 96), y: clamp(y, 4, 96) } }));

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
      move('piece', 50, 38);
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
    move('piece', 50, SAMPLE.y);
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

  const handlers = (handle: Handle) => ({
    onPointerDown: (e: React.PointerEvent) => {
      const box = stage.current?.getBoundingClientRect();
      if (!e.isPrimary || e.button !== 0 || !box) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = {
        handle,
        dx: points[handle].x - ((e.clientX - box.left) / box.width) * 100,
        dy: points[handle].y - ((e.clientY - box.top) / box.height) * 100,
      };
    },
    onPointerMove: (e: React.PointerEvent) => {
      const box = stage.current?.getBoundingClientRect();
      const d = drag.current;
      if (!box || d?.handle !== handle) return;
      move(handle, ((e.clientX - box.left) / box.width) * 100 + d.dx, ((e.clientY - box.top) / box.height) * 100 + d.dy);
    },
    onPointerUp: () => void (drag.current = null),
    onPointerCancel: () => void (drag.current = null),
    onKeyDown: (e: React.KeyboardEvent) => {
      const step = e.shiftKey ? 5 : 1;
      const delta = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (!delta) return;
      e.preventDefault();
      move(handle, points[handle].x + delta[0], points[handle].y + delta[1]);
    },
  });

  const k = stageW / wallCm;
  const layout = pieceLayout(product, size, frame);
  const color = findFrame(frame)?.color;
  const { w, h } = dimensions(product, size);
  const message = `Hola Henris, probé este cuadro en mi pared: ${product.title}, ${size.label} cm, ${findFrame(frame)?.label.toLowerCase()}. ¿Me ayudan a elegir la medida? Les mando la foto.`;

  const download = async () => {
    setExporting(true);
    try {
      const blob = await renderMontage({
        room: photo ?? SAMPLE.src,
        product,
        size,
        frame,
        wallCm,
        x: points.piece.x,
        y: points.piece.y,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `henris-${product.id}.jpg`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setNotice('Imagen descargada.');
      trackEvent('WallSimulatorExport', { artwork: product.id, size: size.id, frame });
    } catch {
      setNotice('No pudimos crear la imagen. Hacé una captura de pantalla.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <section className="section" id="pared" aria-labelledby="wall-title">
      <h2 id="wall-title">Probalo en tu pared</h2>
      <div className="wall">
        <div>
          <div
            ref={stage}
            className="wall-stage"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              receive(e.dataTransfer.files[0]);
            }}
          >
            <img src={photo ?? SAMPLE.src} alt={photo ? 'Tu pared' : 'Pared de ejemplo sobre una consola de madera'} draggable={false} />
            <div
              className="wall-piece"
              role="group"
              tabIndex={0}
              aria-label={`${product.title}, ${w} por ${h} cm. Movelo con las flechas.`}
              {...handlers('piece')}
              style={{
                left: `${points.piece.x}%`,
                top: `${points.piece.y}%`,
                width: w * k,
                height: h * k,
                background: '#fff',
                border: color ? `${Math.max(1.5, layout.border * k)}px solid ${color}` : undefined,
                padding: layout.mat * k,
                boxShadow: `${1.4 * k}px ${2 * k}px ${4 * k}px rgba(20,18,15,.34)`,
                opacity: measuring ? 0.45 : 1,
                pointerEvents: measuring ? 'none' : undefined,
              }}
            >
              <Cover product={product} ratio={layout.photoW / layout.photoH} px={768} />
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
              <div className="chips">
                {REFERENCES.map((r) => (
                  <button
                    key={r.cm}
                    type="button"
                    className="chip"
                    aria-pressed={Number(reference) === r.cm}
                    onClick={() => setReference(String(r.cm))}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <div className="fields">
                <label className="field">
                  Mide, en cm
                  <input type="number" inputMode="numeric" value={reference} onChange={(e) => setReference(e.target.value)} />
                </label>
                <button type="button" className="btn" onClick={applyMeasure}>
                  Poner a escala
                </button>
                <button type="button" className="link" onClick={() => setMeasuring(false)}>
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <p className="note">Arrastrá el cuadro para ubicarlo.</p>
          )}
          <p className="note" role="status">
            {notice}
          </p>
        </div>

        <div className="wall-controls">
          <div>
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
            <div className="chips">
              <button type="button" className="btn" onClick={() => file.current?.click()}>
                {photo ? 'Cambiar la foto' : 'Subir foto de mi pared'}
              </button>
              {photo && (
                <button type="button" className="btn btn-line" onClick={reset}>
                  Quitar
                </button>
              )}
            </div>
            <p className="note">La foto queda en tu dispositivo, no se sube a ningún lado.</p>
          </div>
          <div>
            <h3>Cuadro</h3>
            <div className="wall-picks" role="group" aria-label="Cuadro">
              {PRODUCTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="thumb"
                  aria-pressed={p.id === product.id}
                  aria-label={p.title}
                  onClick={() => onProduct(p)}
                >
                  <Cover product={p} px={300} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <h3>Medida en centímetros</h3>
            <div className="sizes" role="group" aria-label="Medida en centímetros">
              {SIZES.map((s) => (
                <button key={s.id} type="button" className="chip" aria-pressed={s.id === size.id} onClick={() => onSize(s)}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h3>Marco</h3>
            <div className="chips" role="group" aria-label="Marco">
              {FRAMES.map((f) => (
                <button key={f.id} type="button" className="chip" aria-pressed={f.id === frame} onClick={() => onFrame(f.id)}>
                  {f.color && <i style={{ background: f.color }} />}
                  {f.label.replace('Marco ', '').replace(/^./, (c) => c.toUpperCase())}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="range">
              <span>
                Ancho de pared que se ve <b>{wallCm} cm</b>
              </span>
              <input type="range" min={MIN_WALL} max={MAX_WALL} step={5} value={wallCm} onChange={(e) => setWallCm(Number(e.target.value))} />
            </label>
            {!measuring && (
              <button type="button" className="link" onClick={() => setMeasuring(true)}>
                Medir con un mueble
              </button>
            )}
          </div>
          <div className="price">
            <p>{product.title}</p>
            <strong>{money(priceOf(size, frame))}</strong>
          </div>
          <div className="wall-actions">
            <button type="button" className="btn" onClick={() => onAdd(product)}>
              Agregar al carrito
            </button>
            {LOCAL_PHOTOS && (
              <button type="button" className="btn btn-line" onClick={download} disabled={exporting}>
                {exporting ? 'Creando imagen' : 'Descargar imagen'}
              </button>
            )}
            <a
              className="btn btn-line"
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
