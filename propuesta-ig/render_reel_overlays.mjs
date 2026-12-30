import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const PW_PATH = 'C:/Users/fcapello/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright';
const require = createRequire(PW_PATH + '/index.js');
const { chromium } = require(PW_PATH);

const ROOT = 'C:/Users/fcapello/work/proyectos/Henris';
const OUT_DIR = path.join(ROOT, 'propuesta-ig/reels/_overlays');
fs.mkdirSync(OUT_DIR, { recursive: true });

const fontUrl = (file) => pathToFileURL(path.join(ROOT, 'public/fonts', file)).href;
const imgUrl = (rel) => pathToFileURL(path.join(ROOT, rel)).href;

const CSS = `
  @font-face {
    font-family: 'Cormorant Garamond';
    src: url('${fontUrl('cormorant-garamond.woff2')}') format('woff2');
    font-weight: 400 600; font-style: normal;
  }
  @font-face {
    font-family: 'Cormorant Garamond';
    src: url('${fontUrl('cormorant-garamond-italic.woff2')}') format('woff2');
    font-weight: 400 600; font-style: italic;
  }
  @font-face {
    font-family: 'Inter';
    src: url('${fontUrl('inter.woff2')}') format('woff2');
    font-weight: 400 600; font-style: normal;
  }
  @font-face {
    font-family: 'IBM Plex Mono';
    src: url('${fontUrl('ibm-plex-mono.woff2')}') format('woff2');
    font-weight: 400 500; font-style: normal;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; border-radius: 0 !important; }
  html, body {
    width: 1080px; height: 1920px;
    background: transparent;
    overflow: hidden;
    -webkit-font-smoothing: antialiased;
    font-family: 'Inter', sans-serif;
  }
  .serif { font-family: 'Cormorant Garamond', serif; }
  .mono { font-family: 'IBM Plex Mono', monospace; }
  .top-card {
    position: absolute;
    top: 230px; left: 72px; width: 936px;
    background: #F6F4F0;
    border: 1.5px solid #161614;
    padding: 28px 34px;
  }
  .lower-card {
    position: absolute;
    top: 1210px; left: 72px; width: 848px;
    background: #F6F4F0;
    border: 1.5px solid #161614;
    padding: 26px 32px;
  }
  .kicker {
    font-family: 'IBM Plex Mono', monospace;
    font-size: 19px; letter-spacing: 0.14em; text-transform: uppercase;
    color: #8C6F52; margin-bottom: 10px;
  }
  .headline {
    font-family: 'Cormorant Garamond', serif;
    font-weight: 500; font-size: 50px; line-height: 1.08;
    color: #161614;
  }
  .headline em { font-style: italic; color: #8C6F52; }
`;

const OVERLAYS = [
  // === REEL 1 OVERLAYS ===
  {
    name: 'r1_hook.png',
    body: `
      <div class="top-card">
        <div class="kicker">ERROR #01 EN UN LIVING</div>
        <div class="headline">Comprar un cuadro a ojo <em>y quedarse corto de escala</em>.</div>
      </div>
    `
  },
  {
    name: 'r1_small_bad.png',
    body: `
      <div class="top-card" style="padding:22px 30px;">
        <div class="mono" style="font-size:20px;color:#7A4B3A;letter-spacing:0.1em;">✕ 50×70 CM SOLO · 32% DEL MUEBLE (SE PIERDE)</div>
      </div>
      <!-- Small lonely frame on the wall -->
      <div style="position:absolute;top:675px;left:420px;width:240px;height:310px;border:10px solid #5A5750;background:#F6F4F0;padding:20px;filter:drop-shadow(10px 14px 12px rgba(22,22,20,0.26));">
        <img src="${imgUrl('public/images/plate-costa-01.webp')}" style="width:100%;height:100%;object-fit:cover;"/>
      </div>
      <!-- Dimension ticks -->
      <div style="position:absolute;top:645px;left:420px;width:240px;height:2px;background:#7A4B3A;"></div>
      <div style="position:absolute;top:635px;left:420px;width:2px;height:22px;background:#7A4B3A;"></div>
      <div style="position:absolute;top:635px;left:658px;width:2px;height:22px;background:#7A4B3A;"></div>
    `
  },
  ...['petiribi', 'negro', 'roble'].map((wood) => {
    const cfg = {
      petiribi: { border: '#7A5438', label: '01 · VARILLA PETIRIBÍ MACIZO', badge: 'PROBANDO EN SIMULADOR · PETIRIBÍ' },
      negro:    { border: '#1C1C1A', label: '02 · VARILLA CAJA NEGRO MATE', badge: 'PROBANDO EN SIMULADOR · NEGRO MATE' },
      roble:    { border: '#9E7E5B', label: '03 · VARILLA ROBLE NATURAL ✓', badge: 'SELECCIONADO · ROBLE + VIDRIO MUSEO' },
    }[wood];
    return {
      name: `r1_diptych_${wood}.png`,
      body: `
        <div class="top-card" style="padding:22px 30px;">
          <div class="mono" style="font-size:19px;color:#8C6F52;letter-spacing:0.11em;margin-bottom:6px;">✓ REGLA DEL 60% AL 75% DEL MUEBLE</div>
          <div class="serif" style="font-size:44px;color:#161614;line-height:1.08;">Díptico 70×100 cm · <em>68% de proporción exacta</em></div>
        </div>

        <!-- Caliper dimension bar -->
        <div style="position:absolute;top:534px;left:186px;width:708px;height:2.5px;background:#161614;"></div>
        <div style="position:absolute;top:522px;left:186px;width:2.5px;height:26px;background:#161614;"></div>
        <div style="position:absolute;top:522px;left:892px;width:2.5px;height:26px;background:#161614;"></div>
        <div class="mono" style="position:absolute;top:492px;left:540px;transform:translateX(-50%);white-space:nowrap;background:#F6F4F0;border:1.5px solid #161614;padding:4px 16px;font-size:18px;letter-spacing:0.08em;color:#161614;">
          148 CM TOTAL · ESCALA CALIBRADA EN TU PARED
        </div>

        <!-- Diptych frames -->
        <div style="position:absolute;top:572px;left:186px;display:flex;gap:36px;">
          <div style="width:336px;height:448px;border:15px solid ${cfg.border};background:#F6F4F0;padding:32px;filter:drop-shadow(16px 20px 18px rgba(22,22,20,0.30));">
            <img src="${imgUrl('public/images/plate-costa-01.webp')}" style="width:100%;height:100%;object-fit:cover;border:1px solid #D8D2C7;"/>
          </div>
          <div style="width:336px;height:448px;border:15px solid ${cfg.border};background:#F6F4F0;padding:32px;filter:drop-shadow(16px 20px 18px rgba(22,22,20,0.30));">
            <img src="${imgUrl('public/images/plate-costa-02.webp')}" style="width:100%;height:100%;object-fit:cover;border:1px solid #D8D2C7;"/>
          </div>
        </div>

        <!-- Simulator live wood switcher bar (safe zone y=1260..1420, width 848px) -->
        <div style="position:absolute;top:1270px;left:72px;width:848px;background:#161614;color:#F6F4F0;border:1.5px solid #161614;padding:22px 28px;">
          <div class="mono" style="font-size:17px;color:#D6C3AE;letter-spacing:0.12em;margin-bottom:8px;">${cfg.badge}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="mono" style="font-size:22px;letter-spacing:0.08em;">${cfg.label}</span>
            <span class="mono" style="font-size:18px;color:#ECE8E1;">CAJA 3 CM</span>
          </div>
        </div>
      `
    };
  }),
  {
    name: 'r1_reveal.png',
    body: `
      <div class="lower-card">
        <div class="kicker">TALLER PROPIO · 7 A 10 DÍAS HÁBILES</div>
        <div class="headline" style="font-size:46px;">De la vista previa por WhatsApp <em>directo a tu living</em>.</div>
      </div>
    `
  },
  {
    name: 'r1_endcard.png',
    body: `
      <div style="width:1080px;height:1920px;background:#F6F4F0;padding:220px 76px 460px;display:flex;flex-direction:column;justify-content:space-between;">
        <div style="display:flex;justify-content:space-between;border-bottom:1.5px solid #C9C2B6;padding-bottom:20px;">
          <span class="mono" style="font-size:20px;letter-spacing:0.14em;color:#161614;">HENRIS GALLERY</span>
          <span class="mono" style="font-size:20px;letter-spacing:0.12em;color:#8C6F52;">JUNCAL 774 · RETIRO</span>
        </div>

        <div style="height:560px;border:1.5px solid #161614;overflow:hidden;background:#ECE8E1;">
          <img src="${imgUrl('propuesta-ig/grilla/02-fijado2-muelle-living.jpg')}" style="width:100%;height:100%;object-fit:cover;object-position:center 46%;"/>
        </div>

        <div style="background:#ECE8E1;border:1.5px solid #161614;padding:34px 36px;width:852px;">
          <div class="mono" style="font-size:18px;letter-spacing:0.14em;color:#8C6F52;margin-bottom:10px;">SIMULACIÓN A ESCALA SIN CARGO</div>
          <div class="serif" style="font-size:52px;line-height:1.06;color:#161614;margin-bottom:20px;">Probamos la obra en <em>tu pared</em> antes de elegir.</div>
          <div style="background:#161614;color:#F6F4F0;padding:18px 24px;display:flex;justify-content:space-between;align-items:center;">
            <span class="mono" style="font-size:22px;letter-spacing:0.14em;">COMENTÁ "PARED"</span>
            <span class="mono" style="font-size:18px;color:#D6C3AE;">HENRISGALLERY.COM</span>
          </div>
        </div>
      </div>
    `
  },

  // === REEL 2 OVERLAYS ===
  {
    name: 'r2_shot1_roble.png',
    body: `
      <div class="lower-card">
        <div class="kicker">01 · ENMARCADO DE OFICIO</div>
        <div class="headline" style="font-size:46px;">La diferencia entre una lámina y una obra <em>está en estos 3 cm</em>.</div>
      </div>
    `
  },
  {
    name: 'r2_shot2_papel.png',
    body: `
      <div class="lower-card">
        <div class="kicker">02 · PAPEL 100% ALGODÓN 310 G</div>
        <div class="headline" style="font-size:46px;">Tinta pigmentada de archivo. <em>Cero brillo plástico</em>.</div>
      </div>
    `
  },
  {
    name: 'r2_shot3_canoa.png',
    body: `
      <div class="lower-card">
        <div class="kicker">03 · CAJA NEGRO MATE + PASSEPARTOUT</div>
        <div class="headline" style="font-size:46px;">Cuando la foto tiene fuerza, el marco <em>no compite: la contiene</em>.</div>
      </div>
    `
  },
  {
    name: 'r2_shot4_muelle.png',
    body: `
      <div class="lower-card">
        <div class="kicker">04 · GRAN FORMATO + VIDRIO MUSEO</div>
        <div class="headline" style="font-size:46px;">Una sola pieza horizontal <em>ordena todo el living</em>.</div>
      </div>
    `
  },
  {
    name: 'r2_endcard.png',
    body: `
      <div style="width:1080px;height:1920px;background:#F6F4F0;padding:220px 76px 460px;display:flex;flex-direction:column;justify-content:space-between;">
        <div style="display:flex;justify-content:space-between;border-bottom:1.5px solid #C9C2B6;padding-bottom:20px;">
          <span class="mono" style="font-size:20px;letter-spacing:0.14em;color:#161614;">HENRIS GALLERY</span>
          <span class="mono" style="font-size:20px;letter-spacing:0.12em;color:#8C6F52;">ENVÍOS A TODO EL PAÍS</span>
        </div>

        <div style="height:560px;border:1.5px solid #161614;overflow:hidden;background:#ECE8E1;">
          <img src="${imgUrl('propuesta-ig/grilla/01-fijado1-mesa-juncal.jpg')}" style="width:100%;height:100%;object-fit:cover;object-position:center 55%;"/>
        </div>

        <div style="background:#ECE8E1;border:1.5px solid #161614;padding:34px 36px;width:852px;">
          <div class="mono" style="font-size:18px;letter-spacing:0.14em;color:#8C6F52;margin-bottom:10px;">CATÁLOGO FINE ART O TU PROPIA OBRA</div>
          <div class="serif" style="font-size:50px;line-height:1.06;color:#161614;margin-bottom:20px;">Vení a ver maderas a <em>Juncal 774</em> o cotizá por DM.</div>
          <div style="background:#161614;color:#F6F4F0;padding:18px 24px;display:flex;justify-content:space-between;align-items:center;">
            <span class="mono" style="font-size:21px;letter-spacing:0.12em;">COMENTÁ "MARCO" O "MEDIDAS"</span>
            <span class="mono" style="font-size:17px;color:#D6C3AE;">RETIRO · CABA</span>
          </div>
        </div>
      </div>
    `
  }
];

async function main() {
  const browser = await chromium.launch({
    executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    headless: true,
  });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const tmpHtml = path.join(OUT_DIR, '_tmp.html');

  for (const ov of OVERLAYS) {
    fs.writeFileSync(tmpHtml, `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${ov.body}</body></html>`, 'utf8');
    await page.goto(pathToFileURL(tmpHtml).href, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const outPath = path.join(OUT_DIR, ov.name);
    await page.screenshot({ path: outPath, type: 'png', omitBackground: true });
    console.log('Overlay:', outPath);
  }
  fs.rmSync(tmpHtml, { force: true });
  await browser.close();
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
