// Portadas de destacadas (1080x1080) e historias (1080x1920), versión 2: Archivo, letra grande.
// Usa las mismas fotos de la v1. Uso: node propuesta-ig/render_v2.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const PW = 'C:/Users/fcapello/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright';
const { chromium } = createRequire(PW + '/index.js')(PW);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'propuesta-ig/v2');
const u = (rel) => pathToFileURL(path.join(ROOT, rel)).href;

const CSS = `
@font-face{font-family:Archivo;src:url('${u('public/fonts/archivo.woff2')}');font-weight:100 900;font-stretch:62% 125%}
*{box-sizing:border-box;margin:0}
:root{--madera:#75563b;--arena:#e6dccd;--papel:#f6f4f0;--tinta:#25211d;--niebla:#ece8e1}
body{font-family:Archivo;overflow:hidden;color:var(--tinta);background:var(--papel)}
.s{width:1080px;height:1920px;position:relative;display:flex;flex-direction:column}
h1{font-stretch:103%;font-weight:640;font-size:104px;line-height:1.04;letter-spacing:-.025em;text-wrap:balance}
p{font-size:54px;line-height:1.28;font-weight:450;text-wrap:pretty}
.txt{padding:0 80px;display:flex;flex-direction:column;gap:36px}
.madera{background:var(--madera);color:#fff}.arena{background:var(--arena)}
.foto{width:100%;object-fit:cover;display:block}
.word{font-stretch:112%;font-weight:720;font-size:196px;letter-spacing:-.03em;line-height:1;background:var(--papel);color:var(--tinta);padding:44px 56px;align-self:flex-start;border-radius:28px}
`;
// Zona segura de Instagram: 250 px arriba y 300 px abajo sin texto.
const split = (img, h, p, cls = '', pos = '50% 50%') =>
  `<div class="s ${cls}"><img class="foto" style="height:1060px;object-position:${pos}" src="${u(img)}"><div class="txt" style="padding-top:72px"><h1>${h}</h1><p>${p}</p></div></div>`;
const frame = (img, w, h) =>
  `<div style="width:${w}px;height:${h}px;border:9px solid #7b5b3e;background:#fbfaf7;padding:24px;box-shadow:14px 12px 22px rgba(30,18,6,.38)"><img src="${u(img)}" style="width:100%;height:100%;object-fit:cover;display:block"></div>`;

const STORIES = {
  'pared-01': split('public/images/pared-vacia-consola.webp', 'Mandanos una foto de tu pared', 'De frente, con luz de día y el mueble a la vista.', '', '62% 50%'),
  'pared-02': `<div class="s madera"><div style="height:1060px;position:relative;overflow:hidden"><img class="foto" style="height:1060px;object-position:62% 50%" src="${u('public/images/pared-vacia-consola.webp')}"><div style="position:absolute;left:0;right:0;top:215px;display:flex;justify-content:center;gap:44px">${frame('public/images/plate-costa-01.webp', 330, 462)}${frame('public/images/plate-costa-02.webp', 330, 462)}</div></div><div class="txt" style="padding-top:72px"><h1>Te mostramos cómo queda</h1><p>A escala real, con dos opciones de medida y marco. Sin cargo.</p></div></div>`,
  'pared-03': split('propuesta-ig/grilla/05-fila2-diptico-costero-living.jpg', 'Llega listo para colgar', 'Lo retirás en Juncal 774 o te lo enviamos a todo el país.', '', '50% 40%'),
  'pared-04': `<div class="s madera" style="justify-content:center"><div class="txt" style="gap:56px"><h1>¿Tenés una pared esperando?</h1><p>Escribinos esta palabra por mensaje directo:</p><div class="word">PARED</div></div></div>`,
  'acabados-01': split('public/images/detalle-esquina-roble.webp', 'Marco caja de madera maciza', 'Petiribí, roble o negro mate. Tres centímetros de profundidad.', '', '50% 20%'),
  'acabados-02': split('public/images/oficio-papel-310g.webp', 'Papel de algodón de 310 gramos', 'Sin brillo plástico. Se nota de cerca y no se pone amarillo.', 'arena'),
  'acabados-03': split('propuesta-ig/grilla/03-fijado3-canoa-negro-mate.jpg', 'El color pide marco negro', 'Con passepartout blanco, la foto respira y resalta más.', '', '50% 45%'),
  'galeria-01': split('propuesta-ig/grilla/01-fijado1-mesa-juncal.jpg', 'Vení a ver las maderas', 'Juncal 774, Retiro. Te ayudamos a elegir obra, medida y marco.', '', '50% 80%'),
  'galeria-02': `<div class="s arena" style="justify-content:center"><div class="txt" style="gap:64px"><h1>Juncal 774, Retiro</h1><div><p style="font-weight:750">Lunes a viernes</p><h1 style="font-size:108px">12 a 18 h</h1></div><div><p style="font-weight:750">Sábados y feriados</p><h1 style="font-size:96px;white-space:nowrap">11.30 a 16.30 h</h1></div></div></div>`,
  'pedir-01': `<div class="s" style="justify-content:center;background:var(--niebla)"><div class="txt" style="gap:70px"><h1>El cuadro va de 60 a 75% del ancho del sillón</h1>
    <svg viewBox="0 0 920 640" width="920"><g fill="var(--madera)"><rect x="150" y="20" width="290" height="330"/><rect x="480" y="20" width="290" height="330"/></g><g fill="#fff"><rect x="190" y="60" width="210" height="250"/><rect x="520" y="60" width="210" height="250"/></g><g fill="var(--tinta)"><rect x="60" y="440" width="800" height="110" rx="26"/><rect x="0" y="490" width="920" height="110" rx="30"/><rect x="60" y="600" width="26" height="40"/><rect x="834" y="600" width="26" height="40"/></g></svg>
    <p>Para un sillón de 2,20 m, un díptico o una pieza de 1,40 m de ancho.</p></div></div>`,
  'pedir-02': `<div class="s" style="justify-content:center"><div class="txt" style="gap:76px"><h1>Pedirlo es fácil</h1>${[['1', 'Elegís la foto', 'O traés la tuya para enmarcar.'], ['2', 'Definimos medida y marco', 'Si dudás, lo probamos en tu pared.'], ['3', 'Lo retirás o te lo enviamos', 'Embalado para viajar a todo el país.']].map(([n, a, b]) => `<div style="display:grid;grid-template-columns:130px 1fr;gap:40px;align-items:start"><div style="width:130px;height:130px;border-radius:50%;background:var(--madera);color:#fff;display:grid;place-items:center;font-size:76px;font-weight:800">${n}</div><div><p style="font-weight:780;font-size:60px;line-height:1.1">${a}</p><p style="font-size:46px;margin-top:12px">${b}</p></div></div>`).join('')}</div></div>`,
  'pedir-03': `<div class="s madera" style="justify-content:center"><div class="txt" style="gap:52px"><h1>¿Querés los precios?</h1><p>Escribinos por mensaje directo:</p><div class="word" style="font-size:128px">MEDIDAS</div><p>Si es para enmarcar algo tuyo:</p><div class="word" style="font-size:128px">MARCO</div></div></div>`,
};

const ic = (d) => `<svg viewBox="0 0 100 100" width="430" fill="none" stroke="#fff" stroke-width="6.5" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`;
const COVERS = {
  '01-en-tu-pared': ic('<rect x="14" y="12" width="31" height="38" fill="#e6dccd"/><rect x="55" y="12" width="31" height="38"/><path d="M10 88V74q0-7 7-7h66q7 0 7 7v14M10 80h80"/>'),
  '02-acabados': ic('<path d="M14 88V14h74v24H38v50z" fill="#e6dccd"/><path d="M14 14l24 24"/>'),
  '03-la-galeria': ic('<path d="M16 44v44h68V44M10 26l8-14h64l8 14v8q-5 10-14 10t-13-10q-4 10-13 10t-13-10q-4 10-13 10T10 34z"/><path d="M42 88V62h16v26" fill="#e6dccd"/>'),
  '04-como-pedir': ic('<path d="M12 16h76v54H48L28 88V70H12z"/><path d="M42 36q0-9 8-9t8 8q0 6-8 9v4" stroke="#e6dccd"/><path d="M50 58v.2" stroke="#e6dccd" stroke-width="9"/>'),
};

const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const tmp = path.join(OUT, '_tmp.html');
fs.mkdirSync(OUT, { recursive: true });
const shoot = async (page, body, file) => {
  fs.writeFileSync(tmp, `<!doctype html><meta charset="utf-8"><style>${CSS}</style>${body}`);
  await page.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(OUT, file), type: 'jpeg', quality: 90 });
};
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
for (const [k, v] of Object.entries(STORIES)) await shoot(pg, v, `historia-${k}.jpg`);
await pg.setViewportSize({ width: 1080, height: 1080 });
for (const [k, v] of Object.entries(COVERS)) await shoot(pg, `<div style="width:1080px;height:1080px;background:var(--madera);display:grid;place-items:center">${v}</div>`, `destacada-${k}.jpg`);
fs.rmSync(tmp);
await b.close();
