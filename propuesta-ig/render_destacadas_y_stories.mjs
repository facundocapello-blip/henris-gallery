import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const PW_PATH = 'C:/Users/fcapello/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright';
const require = createRequire(PW_PATH + '/index.js');
const { chromium } = require(PW_PATH);

const ROOT = 'C:/Users/fcapello/work/proyectos/Henris';
const OUT_DEST = path.join(ROOT, 'propuesta-ig/destacadas');
const OUT_STORIES = path.join(ROOT, 'propuesta-ig/stories');
fs.mkdirSync(OUT_DEST, { recursive: true });
fs.mkdirSync(OUT_STORIES, { recursive: true });

const fontUrl = (file) => pathToFileURL(path.join(ROOT, 'public/fonts', file)).href;
const imgUrl = (rel) => pathToFileURL(path.join(ROOT, rel)).href;

const BASE_CSS = `
  @font-face {
    font-family: 'Cormorant Garamond';
    src: url('${fontUrl('cormorant-garamond.woff2')}') format('woff2');
    font-weight: 400 600;
    font-style: normal;
  }
  @font-face {
    font-family: 'Cormorant Garamond';
    src: url('${fontUrl('cormorant-garamond-italic.woff2')}') format('woff2');
    font-weight: 400 600;
    font-style: italic;
  }
  @font-face {
    font-family: 'Inter';
    src: url('${fontUrl('inter.woff2')}') format('woff2');
    font-weight: 400 600;
    font-style: normal;
  }
  @font-face {
    font-family: 'IBM Plex Mono';
    src: url('${fontUrl('ibm-plex-mono.woff2')}') format('woff2');
    font-weight: 400 500;
    font-style: normal;
  }
  :root {
    --bg-primary: #F6F4F0;
    --bg-secondary: #ECE8E1;
    --border-hairline: #E2DDD5;
    --border-strong: #C9C2B6;
    --ink-primary: #161614;
    --ink-secondary: #5A5750;
    --accent-oak: #8C6F52;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; border-radius: 0 !important; }
  body {
    background: var(--bg-primary);
    color: var(--ink-primary);
    font-family: 'Inter', sans-serif;
    -webkit-font-smoothing: antialiased;
    overflow: hidden;
  }
  .serif { font-family: 'Cormorant Garamond', serif; }
  .mono { font-family: 'IBM Plex Mono', monospace; }
`;

const HIGHLIGHTS = [
  {
    name: '01-en-tu-pared.jpg',
    bg: '#ECE8E1',
    svg: `
      <svg width="560" height="560" viewBox="0 0 560 560" fill="none">
        <!-- Framed diptych centered above sofa proportion line -->
        <rect x="132" y="120" width="132" height="176" stroke="#161614" stroke-width="9" fill="#F6F4F0"/>
        <rect x="156" y="144" width="84" height="128" stroke="#8C6F52" stroke-width="4.5" fill="#ECE8E1"/>
        <rect x="296" y="120" width="132" height="176" stroke="#161614" stroke-width="9" fill="#F6F4F0"/>
        <rect x="320" y="144" width="84" height="128" stroke="#8C6F52" stroke-width="4.5" fill="#ECE8E1"/>
        <!-- Dimension ticks (70% scale rule) -->
        <line x1="132" y1="334" x2="428" y2="334" stroke="#8C6F52" stroke-width="5"/>
        <line x1="132" y1="320" x2="132" y2="348" stroke="#8C6F52" stroke-width="5"/>
        <line x1="428" y1="320" x2="428" y2="348" stroke="#8C6F52" stroke-width="5"/>
        <!-- Minimalist architectural sofa elevation -->
        <rect x="86" y="382" width="388" height="58" stroke="#161614" stroke-width="8" fill="#F6F4F0"/>
        <line x1="112" y1="382" x2="112" y2="358" stroke="#161614" stroke-width="8"/>
        <line x1="448" y1="382" x2="448" y2="358" stroke="#161614" stroke-width="8"/>
      </svg>
    `
  },
  {
    name: '02-acabados.jpg',
    bg: '#F6F4F0',
    svg: `
      <svg width="560" height="560" viewBox="0 0 560 560" fill="none">
        <!-- 45-degree mitered oak box frame corner macro diagram -->
        <path d="M128 432 V128 H432 V208 H208 V432 Z" fill="#ECE8E1" stroke="#161614" stroke-width="9"/>
        <!-- 45-degree miter joint line -->
        <line x1="128" y1="128" x2="208" y2="208" stroke="#8C6F52" stroke-width="7"/>
        <!-- Inner beveled cotton passepartout -->
        <path d="M208 432 V208 H432" stroke="#161614" stroke-width="7" fill="none"/>
        <path d="M268 432 V268 H432" stroke="#8C6F52" stroke-width="5" fill="none"/>
        <line x1="208" y1="208" x2="268" y2="268" stroke="#8C6F52" stroke-width="4.5" stroke-dasharray="10 8"/>
        <!-- Artwork corner -->
        <rect x="292" y="292" width="140" height="140" fill="#ECE8E1" stroke="#161614" stroke-width="5"/>
      </svg>
    `
  },
  {
    name: '03-la-galeria.jpg',
    bg: '#ECE8E1',
    svg: `
      <svg width="560" height="560" viewBox="0 0 560 560" fill="none">
        <!-- Architectural gallery portal Juncal 774 -->
        <rect x="136" y="108" width="288" height="344" stroke="#161614" stroke-width="9" fill="#F6F4F0"/>
        <line x1="96" y1="452" x2="464" y2="452" stroke="#161614" stroke-width="9"/>
        <!-- Inner gallery wall & exhibited large format frame -->
        <rect x="198" y="168" width="164" height="206" stroke="#8C6F52" stroke-width="8" fill="#ECE8E1"/>
        <rect x="224" y="194" width="112" height="154" stroke="#161614" stroke-width="4.5" fill="#F6F4F0"/>
        <!-- Gallery bench below artwork -->
        <line x1="184" y1="412" x2="376" y2="412" stroke="#161614" stroke-width="8"/>
        <line x1="206" y1="412" x2="206" y2="452" stroke="#161614" stroke-width="7"/>
        <line x1="354" y1="412" x2="354" y2="452" stroke="#161614" stroke-width="7"/>
      </svg>
    `
  },
  {
    name: '04-como-pedir.jpg',
    bg: '#F6F4F0',
    svg: `
      <svg width="560" height="560" viewBox="0 0 560 560" fill="none">
        <!-- Precision framing scale & caliper -->
        <rect x="150" y="136" width="260" height="288" stroke="#161614" stroke-width="9" fill="#ECE8E1"/>
        <rect x="192" y="178" width="176" height="204" stroke="#161614" stroke-width="5" fill="#F6F4F0"/>
        <!-- Horizontal & vertical dimension arrows -->
        <line x1="150" y1="100" x2="410" y2="100" stroke="#8C6F52" stroke-width="6"/>
        <line x1="150" y1="84" x2="150" y2="116" stroke="#8C6F52" stroke-width="6"/>
        <line x1="410" y1="84" x2="410" y2="116" stroke="#8C6F52" stroke-width="6"/>
        <line x1="446" y1="136" x2="446" y2="424" stroke="#8C6F52" stroke-width="6"/>
        <line x1="430" y1="136" x2="462" y2="136" stroke="#8C6F52" stroke-width="6"/>
        <line x1="430" y1="424" x2="462" y2="424" stroke="#8C6F52" stroke-width="6"/>
        <!-- Ruler ticks along bottom -->
        <line x1="205" y1="424" x2="205" y2="404" stroke="#161614" stroke-width="5"/>
        <line x1="255" y1="424" x2="255" y2="396" stroke="#161614" stroke-width="5"/>
        <line x1="305" y1="424" x2="305" y2="404" stroke="#161614" stroke-width="5"/>
        <line x1="355" y1="424" x2="355" y2="396" stroke="#161614" stroke-width="5"/>
      </svg>
    `
  }
];

function storyShell({ kicker, step, bodyHtml, footerLeft, footerRight }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    ${BASE_CSS}
    .canvas {
      width: 1080px; height: 1920px;
      padding: 190px 76px 210px;
      display: flex; flex-direction: column; justify-content: space-between;
      background: var(--bg-primary);
      position: relative;
    }
    .top-bar {
      display: flex; justify-content: space-between; align-items: center;
      padding-bottom: 24px;
      border-bottom: 1.5px solid var(--border-strong);
    }
    .kicker {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 22px; letter-spacing: 0.14em; text-transform: uppercase;
      color: var(--ink-secondary);
    }
    .step {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 22px; letter-spacing: 0.12em;
      color: var(--accent-oak);
    }
    .main { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 36px; padding: 36px 0; }
    h1 {
      font-family: 'Cormorant Garamond', serif;
      font-weight: 500;
      font-size: 68px; line-height: 1.06; letter-spacing: -0.01em;
      color: var(--ink-primary);
    }
    h1 em { font-style: italic; color: var(--accent-oak); }
    p.lead {
      font-size: 28px; line-height: 1.48; color: var(--ink-secondary);
    }
    .bottom-bar {
      display: flex; justify-content: space-between; align-items: center;
      padding-top: 24px;
      border-top: 1.5px solid var(--border-strong);
      font-family: 'IBM Plex Mono', monospace;
      font-size: 20px; letter-spacing: 0.1em; text-transform: uppercase;
      color: var(--ink-secondary);
    }
    .photo-frame {
      border: 1.5px solid var(--border-strong);
      background: var(--bg-secondary);
      position: relative;
      overflow: hidden;
    }
    .tag-pill {
      display: inline-block;
      padding: 10px 18px;
      background: var(--ink-primary);
      color: var(--bg-primary);
      font-family: 'IBM Plex Mono', monospace;
      font-size: 20px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }
  </style></head><body>
    <div class="canvas">
      <div class="top-bar">
        <span class="kicker">${kicker}</span>
        <span class="step">${step}</span>
      </div>
      <div class="main">${bodyHtml}</div>
      <div class="bottom-bar">
        <span>${footerLeft}</span>
        <span>${footerRight}</span>
      </div>
    </div>
  </body></html>`;
}

const STORIES = [
  // === DESTACADA 1: EN TU PARED ===
  {
    name: 'pared-01-tu-foto.jpg',
    html: storyShell({
      kicker: 'HENRIS GALLERY · EN TU PARED',
      step: '01 / 04',
      footerLeft: 'JUNCAL 774 · RETIRO',
      footerRight: 'HENRISGALLERY.COM',
      bodyHtml: `
        <div>
          <span class="tag-pill" style="background:#8C6F52;">PASO 01 · PARED REAL</span>
          <h1 style="margin-top:22px;">Nos mandás una foto de frente de <em>tu pared vacía</em>.</h1>
        </div>
        <div class="photo-frame" style="height: 760px;">
          <img src="${imgUrl('public/images/pared-vacia-consola.webp')}" style="width:100%;height:100%;object-fit:cover;"/>
          <!-- Calibration reference line overlay -->
          <div style="position:absolute;left:84px;right:84px;bottom:225px;height:3px;background:#F6F4F0;"></div>
          <div style="position:absolute;left:84px;bottom:213px;width:3px;height:27px;background:#F6F4F0;"></div>
          <div style="position:absolute;right:84px;bottom:213px;width:3px;height:27px;background:#F6F4F0;"></div>
          <div class="mono" style="position:absolute;left:50%;transform:translateX(-50%);bottom:238px;background:#161614;color:#F6F4F0;padding:8px 18px;font-size:20px;letter-spacing:0.1em;">
            REFERENCIA: CONSOLA 220 CM
          </div>
        </div>
        <p class="lead">Con luz de día y el sillón o mueble en plano. Con ese único dato calibramos la proporción exacta al centímetro.</p>
      `
    })
  },
  {
    name: 'pared-02-fotomontaje-escala.jpg',
    html: storyShell({
      kicker: 'HENRIS GALLERY · EN TU PARED',
      step: '02 / 04',
      footerLeft: 'SIMULADOR A ESCALA REAL',
      footerRight: 'SIN CARGO POR WHATSAPP',
      bodyHtml: `
        <div>
          <span class="tag-pill">PASO 02 · SIMULACIÓN A ESCALA</span>
          <h1 style="margin-top:22px;">Probamos medida y madera <em>antes de cortar</em>.</h1>
        </div>
        <div class="photo-frame" style="height: 760px;">
          <img src="${imgUrl('public/images/pared-vacia-consola.webp')}" style="width:100%;height:100%;object-fit:cover;"/>
          <!-- Mounted Diptych to real scale (70% of 220cm console = 154cm span) -->
          <div style="position:absolute;top:112px;left:50%;transform:translateX(-50%);display:flex;gap:28px;">
            <div style="width:238px;height:318px;border:11px solid #8C6F52;background:#F6F4F0;padding:24px;filter:drop-shadow(12px 16px 14px rgba(22,22,20,0.28));">
              <img src="${imgUrl('public/images/plate-costa-01.webp')}" style="width:100%;height:100%;object-fit:cover;border:1px solid #D8D2C7;"/>
            </div>
            <div style="width:238px;height:318px;border:11px solid #8C6F52;background:#F6F4F0;padding:24px;filter:drop-shadow(12px 16px 14px rgba(22,22,20,0.28));">
              <img src="${imgUrl('public/images/plate-costa-02.webp')}" style="width:100%;height:100%;object-fit:cover;border:1px solid #D8D2C7;"/>
            </div>
          </div>
          <!-- Dimension bar above frames -->
          <div style="position:absolute;top:76px;left:212px;right:212px;height:2px;background:#161614;"></div>
          <div class="mono" style="position:absolute;top:42px;left:50%;transform:translateX(-50%);white-space:nowrap;background:#F6F4F0;border:1.5px solid #161614;color:#161614;padding:4px 16px;font-size:18px;letter-spacing:0.08em;">
            148 CM TOTAL · 68% DEL MUEBLE (ÓPTIMO)
          </div>
          <!-- Technical band matching WallTesterSection export -->
          <div style="position:absolute;left:0;right:0;bottom:0;background:#161614;color:#F6F4F0;padding:16px 24px;display:flex;justify-content:space-between;align-items:center;">
            <span class="mono" style="font-size:18px;letter-spacing:0.08em;">SERIE COSTA 01–02 · DÍPTICO 70×100 CM</span>
            <span class="mono" style="font-size:18px;color:#D6C3AE;">ROBLE · CAJA 3 CM</span>
          </div>
        </div>
        <p class="lead">Recibís 2 opciones en proporción real (Protagonista y Equilibrada) para decidir sin miedo a quedarte corto.</p>
      `
    })
  },
  {
    name: 'pared-03-resultado-real.jpg',
    html: storyShell({
      kicker: 'HENRIS GALLERY · EN TU PARED',
      step: '03 / 04',
      footerLeft: 'PAPEL ALGODÓN 310G',
      footerRight: 'ENVÍO RÍGIDO ASEGURADO',
      bodyHtml: `
        <div>
          <span class="tag-pill" style="background:#8C6F52;">PASO 03 · TALLER Y ENTREGA</span>
          <h1 style="margin-top:22px;">En 7 a 10 días hábiles, <em>listo para colgar</em>.</h1>
        </div>
        <div class="photo-frame" style="height: 800px;">
          <img src="${imgUrl('public/images/costa-01-02-ambiente.jpg')}" style="width:100%;height:100%;object-fit:cover;object-position:center 45%;"/>
        </div>
        <p class="lead">Impresión Fine Art en papel 100% algodón, varilla maciza estacionada y vidrio antireflejo museo opcional.</p>
      `
    })
  },
  {
    name: 'pared-04-cta-dm.jpg',
    html: storyShell({
      kicker: 'HENRIS GALLERY · EN TU PARED',
      step: '04 / 04',
      footerLeft: 'JUNCAL 774 · CABA',
      footerRight: '+54 9 11 7890-1017',
      bodyHtml: `
        <div style="background:var(--bg-secondary);border:1.5px solid var(--border-strong);padding:56px 52px;display:flex;flex-direction:column;gap:34px;">
          <span class="mono" style="font-size:22px;letter-spacing:0.14em;color:var(--accent-oak);text-transform:uppercase;">ASESORAMIENTO SIN CARGO</span>
          <h1 style="font-size:74px;">¿Tenés una pared esperando obra?</h1>
          <p class="lead" style="color:var(--ink-primary);">Escribinos ahora por Mensaje Directo con la palabra clave y te mandamos el acceso directo para enviarnos tu foto:</p>
          <div style="border:2px solid var(--ink-primary);background:var(--bg-primary);padding:34px;text-align:center;">
            <div class="mono" style="font-size:20px;letter-spacing:0.16em;color:var(--ink-secondary);margin-bottom:10px;">ENVIANOS UN DM CON LA PALABRA</div>
            <div class="mono" style="font-size:64px;font-weight:500;letter-spacing:0.22em;color:var(--ink-primary);">PARED</div>
          </div>
          <div style="border-top:1.5px solid var(--border-strong);padding-top:26px;display:flex;flex-direction:column;gap:12px;">
            <div class="mono" style="font-size:22px;color:var(--ink-primary);">→ O PROBALO EN VIVO: HENRISGALLERY.COM</div>
            <div class="mono" style="font-size:20px;color:var(--ink-secondary);">→ GALERÍA FÍSICA: JUNCAL 774, RETIRO</div>
          </div>
        </div>
      `
    })
  },

  // === DESTACADA 4: CÓMO PEDIR ===
  {
    name: 'pedir-01-regla-proporcion.jpg',
    html: storyShell({
      kicker: 'HENRIS GALLERY · GUÍA DE MEDIDAS',
      step: '01 / 04',
      footerLeft: 'REGLA DE PROPORCIÓN',
      footerRight: '60% AL 75% DEL MUEBLE',
      bodyHtml: `
        <div>
          <span class="tag-pill">REGLA DE ORO DE GALERÍA</span>
          <h1 style="margin-top:22px;">La obra debe cubrir entre el <em>60% y el 75%</em> del sillón.</h1>
        </div>

        <!-- Architectural Comparison Diagram -->
        <div style="display:flex;flex-direction:column;gap:26px;">
          <!-- Wrong scale -->
          <div style="border:1.5px solid var(--border-strong);background:var(--bg-secondary);padding:30px 36px;">
            <div style="display:flex;justify-content:space-between;margin-bottom:18px;">
              <span class="mono" style="font-size:20px;color:#7A4B3A;letter-spacing:0.1em;">✕ ERROR COMÚN · 30–35% DEL ANCHO</span>
              <span class="mono" style="font-size:20px;color:var(--ink-secondary);">50×70 CM SOLO</span>
            </div>
            <svg width="850" height="230" viewBox="0 0 850 230" fill="none">
              <rect x="355" y="16" width="140" height="96" stroke="#5A5750" stroke-width="5" fill="#F6F4F0"/>
              <rect x="135" y="146" width="580" height="68" stroke="#161614" stroke-width="4" fill="#F6F4F0"/>
              <line x1="135" y1="130" x2="715" y2="130" stroke="#ABA498" stroke-width="2" stroke-dasharray="6 6"/>
            </svg>
          </div>

          <!-- Correct scale -->
          <div style="border:2px solid var(--ink-primary);background:var(--bg-secondary);padding:30px 36px;">
            <div style="display:flex;justify-content:space-between;margin-bottom:18px;">
              <span class="mono" style="font-size:20px;color:var(--ink-primary);font-weight:500;letter-spacing:0.1em;">✓ ESCALA DE GALERÍA · 68% DEL ANCHO</span>
              <span class="mono" style="font-size:20px;color:var(--accent-oak);">DÍPTICO 70×100 O 100×140 CM</span>
            </div>
            <svg width="850" height="260" viewBox="0 0 850 260" fill="none">
              <!-- Dimension line 68% -->
              <line x1="225" y1="18" x2="625" y2="18" stroke="#8C6F52" stroke-width="4"/>
              <line x1="225" y1="8" x2="225" y2="28" stroke="#8C6F52" stroke-width="4"/>
              <line x1="625" y1="8" x2="625" y2="28" stroke="#8C6F52" stroke-width="4"/>
              <!-- Diptych -->
              <rect x="225" y="38" width="184" height="122" stroke="#8C6F52" stroke-width="8" fill="#F6F4F0"/>
              <rect x="247" y="56" width="140" height="86" stroke="#161614" stroke-width="2.5" fill="#ECE8E1"/>
              <rect x="441" y="38" width="184" height="122" stroke="#8C6F52" stroke-width="8" fill="#F6F4F0"/>
              <rect x="463" y="56" width="140" height="86" stroke="#161614" stroke-width="2.5" fill="#ECE8E1"/>
              <!-- Sofa 220 cm -->
              <rect x="135" y="184" width="580" height="64" stroke="#161614" stroke-width="5" fill="#F6F4F0"/>
            </svg>
          </div>
        </div>
        <p class="lead">Para un sillón estándar de 210–230 cm, el punto exacto es una pieza horizontal de 100×140 cm o un díptico de 70×100 cm.</p>
      `
    })
  },
  {
    name: 'pedir-02-acabados-oficio.jpg',
    html: storyShell({
      kicker: 'HENRIS GALLERY · MATERIALIDAD',
      step: '02 / 04',
      footerLeft: 'MADERA MACIZA · CAJA 3 CM',
      footerRight: 'VIDRIO MUSEO OPCIONAL',
      bodyHtml: `
        <div>
          <span class="tag-pill" style="background:#8C6F52;">OFICIO DE TALLER</span>
          <h1 style="margin-top:22px;">Tres maderas nobles y <em>papel 100% algodón</em>.</h1>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:18px;">
          <div class="photo-frame" style="height:440px;">
            <img src="${imgUrl('public/images/detalle-esquina-petiribi.jpg')}" style="width:100%;height:350px;object-fit:cover;"/>
            <div class="mono" style="padding:16px;font-size:19px;text-align:center;border-top:1.5px solid var(--border-strong);">PETIRIBÍ MACIZO</div>
          </div>
          <div class="photo-frame" style="height:440px;">
            <img src="${imgUrl('public/images/detalle-esquina-roble.jpg')}" style="width:100%;height:350px;object-fit:cover;"/>
            <div class="mono" style="padding:16px;font-size:19px;text-align:center;border-top:1.5px solid var(--border-strong);">ROBLE NATURAL</div>
          </div>
          <div class="photo-frame" style="height:440px;">
            <img src="${imgUrl('public/images/detalle-esquina-negro-mate.jpg')}" style="width:100%;height:350px;object-fit:cover;"/>
            <div class="mono" style="padding:16px;font-size:19px;text-align:center;border-top:1.5px solid var(--border-strong);">NEGRO MATE</div>
          </div>
        </div>
        <div class="photo-frame" style="height:310px;display:grid;grid-template-columns:360px 1fr;">
          <img src="${imgUrl('public/images/oficio-papel-310g.webp')}" style="width:360px;height:310px;object-fit:cover;"/>
          <div style="padding:34px;display:flex;flex-direction:column;justify-content:center;gap:14px;">
            <div class="mono" style="font-size:20px;color:var(--accent-oak);letter-spacing:0.1em;">FINE ART ARCHIVAL</div>
            <div class="serif" style="font-size:40px;line-height:1.12;">Papel Algodón 310 g libre de ácido</div>
            <div style="font-size:23px;color:var(--ink-secondary);line-height:1.4;">Sin brillo plástico. Montado con passepartout biselado y opción de vidrio Antireflejo Museo.</div>
          </div>
        </div>
      `
    })
  },
  {
    name: 'pedir-03-proceso-3-pasos.jpg',
    html: storyShell({
      kicker: 'HENRIS GALLERY · CÓMO PEDIR',
      step: '03 / 04',
      footerLeft: 'OBRA PROPIA O CATÁLOGO',
      footerRight: '7 A 10 DÍAS HÁBILES',
      bodyHtml: `
        <div>
          <span class="tag-pill">PROCESO SIMPLE</span>
          <h1 style="margin-top:22px;">Cómo encargás tu obra o <em>enmarcás la tuya</em>.</h1>
        </div>
        <div style="display:flex;flex-direction:column;gap:24px;">
          <div style="border:1.5px solid var(--border-strong);background:var(--bg-secondary);padding:34px 38px;">
            <div class="mono" style="font-size:20px;color:var(--accent-oak);margin-bottom:8px;">01 · ELEGÍS LA PIEZA</div>
            <div class="serif" style="font-size:44px;margin-bottom:8px;">Catálogo curado o tu propia foto/lámina</div>
            <div style="font-size:24px;color:var(--ink-secondary);line-height:1.45;">Podés elegir de nuestras series Fine Art online o traer tu obra a enmarcar a Juncal 774.</div>
          </div>
          <div style="border:1.5px solid var(--border-strong);background:var(--bg-secondary);padding:34px 38px;">
            <div class="mono" style="font-size:20px;color:var(--accent-oak);margin-bottom:8px;">02 · DEFINIMOS ESCALA Y MARCO</div>
            <div class="serif" style="font-size:44px;margin-bottom:8px;">Simulación previa en tu pared</div>
            <div style="font-size:24px;color:var(--ink-secondary);line-height:1.45;">Vemos juntos medida (50×70 a 100×140 cm), madera, passepartout y vidrio antes de entrar a taller.</div>
          </div>
          <div style="border:1.5px solid var(--border-strong);background:var(--bg-secondary);padding:34px 38px;">
            <div class="mono" style="font-size:20px;color:var(--accent-oak);margin-bottom:8px;">03 · TALLER Y ENVÍO BLINDADO</div>
            <div class="serif" style="font-size:44px;margin-bottom:8px;">7 a 10 días hábiles · Todo el país</div>
            <div style="font-size:24px;color:var(--ink-secondary);line-height:1.45;">Retiro por nuestra galería en Retiro o envío con embalaje rígido a medida y seguro 100% cubierto.</div>
          </div>
        </div>
      `
    })
  },
  {
    name: 'pedir-04-contacto-galeria.jpg',
    html: storyShell({
      kicker: 'HENRIS GALLERY · CONTACTO',
      step: '04 / 04',
      footerLeft: 'RETIRO · BUENOS AIRES',
      footerRight: 'HENRISGALLERY.COM',
      bodyHtml: `
        <div style="border:1.5px solid var(--border-strong);background:var(--bg-secondary);padding:52px;display:flex;flex-direction:column;gap:32px;">
          <span class="mono" style="font-size:22px;letter-spacing:0.14em;color:var(--accent-oak);">VALORES Y CATÁLOGO ACTUALIZADO</span>
          <h1 style="font-size:70px;">Pedí la tabla de <em>medidas</em> o visitanos en Retiro.</h1>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
            <div style="border:1.5px solid var(--ink-primary);background:var(--bg-primary);padding:28px;">
              <div class="mono" style="font-size:18px;color:var(--ink-secondary);margin-bottom:8px;">PARA CATÁLOGO Y PRECIOS</div>
              <div class="mono" style="font-size:36px;color:var(--ink-primary);letter-spacing:0.12em;">DM: MEDIDAS</div>
            </div>
            <div style="border:1.5px solid var(--ink-primary);background:var(--bg-primary);padding:28px;">
              <div class="mono" style="font-size:18px;color:var(--ink-secondary);margin-bottom:8px;">PARA COTIZAR TU OBRA</div>
              <div class="mono" style="font-size:36px;color:var(--ink-primary);letter-spacing:0.12em;">DM: MARCO</div>
            </div>
          </div>
          <div style="border-top:1.5px solid var(--border-strong);padding-top:26px;display:flex;flex-direction:column;gap:14px;">
            <div class="serif" style="font-size:42px;">Galería Juncal 774 · Retiro, CABA</div>
            <div class="mono" style="font-size:22px;color:var(--ink-secondary);">WHATSAPP DIRECTO: +54 9 11 7890-1017</div>
            <div class="mono" style="font-size:22px;color:var(--ink-primary);">SIMULADOR ONLINE: HENRISGALLERY.COM</div>
          </div>
        </div>
      `
    })
  }
];

async function main() {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    headless: true,
  });

  // 1. Render 4 Highlight covers (1080x1080)
  const coverPage = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1 });
  const tmpHtml = path.join(ROOT, 'propuesta-ig/_tmp_render.html');

  for (const h of HIGHLIGHTS) {
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>
      ${BASE_CSS}
      body {
        width: 1080px; height: 1080px;
        background: ${h.bg};
        display: flex; align-items: center; justify-content: center;
      }
    </style></head><body>${h.svg}</body></html>`;
    fs.writeFileSync(tmpHtml, html, 'utf8');
    await coverPage.goto(pathToFileURL(tmpHtml).href, { waitUntil: 'networkidle' });
    await coverPage.evaluate(() => document.fonts.ready);
    const outPath = path.join(OUT_DEST, h.name);
    await coverPage.screenshot({ path: outPath, type: 'jpeg', quality: 94 });
    console.log('Rendered highlight:', outPath);
  }
  await coverPage.close();

  // 2. Render 8 Story slides (1080x1920)
  const storyPage = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  for (const s of STORIES) {
    fs.writeFileSync(tmpHtml, s.html, 'utf8');
    await storyPage.goto(pathToFileURL(tmpHtml).href, { waitUntil: 'networkidle' });
    await storyPage.evaluate(() => document.fonts.ready);
    const outPath = path.join(OUT_STORIES, s.name);
    await storyPage.screenshot({ path: outPath, type: 'jpeg', quality: 93 });
    console.log('Rendered story:', outPath);
  }
  await storyPage.close();

  fs.rmSync(tmpHtml, { force: true });
  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
