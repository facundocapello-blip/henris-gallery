import * as THREE from 'three';
import type { FrameId } from '../data/catalog';
import { ROUGHNESS, WoodId, boardSrc } from './wood';

/** Cuadro en 3D sobre la foto de una pared. Todo está en centímetros. */
export type LightId = 'izquierda' | 'arriba' | 'derecha';
export interface PieceSpec {
  /** Si cambia, el cuadro nuevo aparece con un barrido de luz. */
  key: string;
  src: string;
  /** Parte útil de la imagen, en fracciones: izquierda, arriba, ancho y alto. */
  crop: readonly [number, number, number, number];
  w: number;
  h: number;
  border: number;
  mat: number;
  frame: FrameId;
}
/** Lugar que ocupa el cuadro en la pantalla, en porcentaje de la pared. */
export interface Bounds {
  left: number;
  top: number;
  width: number;
  height: number;
}

const LIGHTS: Record<LightId, [number, number, number]> = {
  izquierda: [-1, 0.55, 0.8],
  arriba: [-0.06, 1.15, 0.8],
  derecha: [1, 0.55, 0.8],
};
const DEEP = 3;
const PAPER = 0.12;
const GAP = 0.5;
const FAR = 1e4;
const MAT_Z = 1.7;
const PHOTO_Z = 1.35;
const BEVEL = 0.34;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const within = (v: number, [a, b]: number[]) => (a > b ? (a + b) / 2 : clamp(v, a, b));

// Lleva el cuadro a la luz de la foto: color, brillo, negros y la zona de la pared donde está colgado
const TONE = `uniform vec3 uTinte; uniform float uNegro,uTono,uMedia; uniform sampler2D uZona; uniform vec2 uSala;
vec3 entona(vec3 c,vec2 w){ float z=texture2D(uZona,w/uSala+.5).r; vec3 t=uTinte*sqrt(clamp(z*z/uMedia,.45,1.4));
 vec3 o=min(c*t,1.)*(1.-uNegro)+uNegro*uTinte; o+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*.02*o;
 return mix(c,o,uTono); }
`;
const CLIP_V = '#include <clipping_planes_pars_vertex>\n';
const CLIP_F = '#include <clipping_planes_pars_fragment>\n';
const VERT = `${CLIP_V}varying vec3 vL; varying vec2 vU; varying vec3 vW; varying vec3 vN;
void main(){ vL=position; vU=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal);
 vec4 mvPosition=viewMatrix*w; gl_Position=projectionMatrix*mvPosition;
 #include <clipping_planes_vertex>
}`;
// Sombra que el propio marco deja sobre el passepartout y la foto
const INNER = `uniform vec3 uLuz; uniform vec2 uMed; uniform float uHay;
float llega(vec2 p,float prof){ vec2 q=p+uLuz.xy/max(uLuz.z,.25)*prof; float s=.3+prof*.45; vec2 d=clamp((uMed-abs(q))/s+.5,0.,1.); return mix(1.,d.x*d.y,uHay); }
float rincon(vec2 p){ vec2 d=uMed-abs(p); return 1.-.16*exp(-min(d.x,d.y)/1.1); }`;
const MAT_F = `${CLIP_F}${TONE}${INNER}varying vec3 vL; varying vec3 vN; varying vec3 vW;
void main(){
 #include <clipping_planes_fragment>
 float l=mix(.7,1.,llega(vL.xy,${(2.9 - MAT_Z).toFixed(2)}))*rincon(vL.xy);
 float n=dot(normalize(vN),uLuz); l*=vN.z>.99?(.93+.07*smoothstep(.1,.7,n)):(.74+.36*clamp(n,0.,1.));
 gl_FragColor=vec4(entona(vec3(.86,.84,.8)*l,vW.xy),1.);
 #include <colorspace_fragment>
}`;
const PHOTO_F = `${CLIP_F}${TONE}${INNER}varying vec3 vL; varying vec3 vW; varying vec2 vU; uniform sampler2D uMapa; uniform vec4 uRec;
void main(){
 #include <clipping_planes_fragment>
 vec3 c=texture2D(uMapa,(vU-.5)*uRec.zw+uRec.xy).rgb;
 c*=mix(.8,1.,llega(vL.xy,${(2.9 - PHOTO_Z).toFixed(2)}))*(.92+.05*smoothstep(.1,.6,uLuz.z));
 gl_FragColor=vec4(entona(c,vW.xy),1.);
 #include <colorspace_fragment>
}`;
// Vidrio: refleja una ventana ubicada del lado de la luz
const GLASS_F = `${CLIP_F}uniform vec3 uTinte; uniform float uTono; varying vec3 vL; varying vec3 vW; varying vec3 vN; uniform vec3 uSol; uniform vec2 uMed;
float caja(vec2 p,vec2 m,float s){ vec2 d=smoothstep(m+s,m-s,abs(p)); return d.x*d.y; }
void main(){
 #include <clipping_planes_fragment>
 vec3 n=normalize(vN), v=normalize(vW-cameraPosition), r=reflect(v,n);
 vec2 t=r.xy/max(r.z,.15), q=t-uSol.xy/length(uSol.xy)*vec2(.62,.72);
 float ven=caja(q,vec2(.3,.27),.045);
 ven*=1.-.75*smoothstep(.03,.012,abs(q.x)); ven*=1.-.75*smoothstep(.03,.012,abs(q.y-.04));
 float F=.05+.95*pow(1.-clamp(dot(-v,n),0.,1.),5.);
 vec2 u=vL.xy/uMed; float d=dot(u,normalize(uSol.xy));
 float velo=smoothstep(.15,1.35,d)*.085, franja=smoothstep(.16,.0,abs(d-.62+u.x*u.y*.05))*.03;
 gl_FragColor=vec4(vec3(1.,.985,.96)*(ven*(.16+F)+velo+franja+F*.12)*mix(vec3(1.),uTinte,uTono),1.);
}`;
// Sombra en la pared: rayos desde cada punto hacia una luz ancha
const SHADOW_F = `varying vec2 vP; uniform mat4 uInv; uniform vec3 uCajA,uCajB; uniform float uCorte; uniform vec3 uSol; uniform vec2 uRayos;
float toca(vec3 o,vec3 d,vec3 c){ vec3 i=1./(d+vec3(1e-5)); vec3 a=(vec3(-c.xy,0.)-o)*i, b=(c-o)*i; vec3 x=min(a,b), y=max(a,b);
 float n=max(max(x.x,x.y),x.z), f=min(min(y.x,y.y),y.z); return step(max(n,0.),f); }
void main(){
 vec3 c=vP.x<uCorte?uCajB:uCajA, o=(uInv*vec4(vP,0.,1.)).xyz; mat3 M=mat3(uInv);
 vec3 T=normalize(cross(uSol,vec3(0.,1.,.01))), U=cross(T,uSol);
 float g=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), s=0., k=0.;
 for(int i=0;i<int(uRayos.x);i++){ float f=(float(i)+.5)/uRayos.x, a=float(i)*2.399963+g, r=sqrt(f)*.3; s+=toca(o,M*normalize(uSol+(T*cos(a)+U*sin(a))*r),c); }
 for(int i=0;i<int(uRayos.y);i++){ float f=(float(i)+.5)/uRayos.y, a=float(i)*2.399963+g, r=sqrt(f)*.97; k+=toca(o,M*vec3(cos(a)*r,sin(a)*r,sqrt(1.-r*r)),c); }
 gl_FragColor=vec4(.105,.07,.035,1.-(1.-.5*s/uRayos.x)*(1.-.42*k/uRayos.y));
}`;

type Vec3 = [number, number, number];
const attributes = (pos: number[], nor: number[], uv?: number[]) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
};
const QUAD = [0, 1, 2, 0, 2, 3];

/** Cuatro varillas con las esquinas a 45°; w y h son la luz interior. */
function frameGeometry(w: number, h: number, face: number) {
  const profile = [[0, 0], [0, 2.84], [0.16, DEEP], [face - 0.16, DEEP], [face, 2.84], [face, 0]];
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  for (let side = 0; side < 4; side++) {
    const long = (side % 2 ? h : w) + face * 2;
    const away = (side % 2 ? w : h) / 2 + face;
    const co = Math.cos((side * Math.PI) / 2);
    const si = Math.sin((side * Math.PI) / 2);
    const turn = (x: number, y: number) => [x * co + y * si, -x * si + y * co];
    let run = 0;
    for (let i = 0; i < profile.length - 1; i++) {
      const [t0, z0] = profile[i];
      const [t1, z1] = profile[i + 1];
      const d = Math.hypot(t1 - t0, z1 - z0);
      const [nx, ny] = turn(0, (z1 - z0) / d);
      const e0 = long / 2 - t0;
      const e1 = long / 2 - t1;
      const v = [
        [-e0, away - t0, z0, run],
        [-e1, away - t1, z1, run + d],
        [e1, away - t1, z1, run + d],
        [e0, away - t0, z0, run],
      ];
      for (const j of QUAD) {
        const [x, y, z, r] = v[j];
        pos.push(...turn(x, y), z);
        nor.push(nx, ny, (t1 - t0) / d);
        uv.push(x / 42 + side * 0.37 + 0.11, r / 12 + side * 0.29);
      }
      run += d;
    }
  }
  return attributes(pos, nor, uv);
}

function matGeometry(w: number, h: number, m: number) {
  const pos: number[] = [];
  const nor: number[] = [];
  const quad = (p: Vec3[], n: Vec3) => QUAD.forEach((j) => { pos.push(...p[j]); nor.push(...n); });
  const a = w / 2, b = h / 2, c = a - m, d = b - m, e = c + BEVEL, f = d + BEVEL, z = MAT_Z, y = PHOTO_Z, s = Math.SQRT1_2;
  const up: Vec3 = [0, 0, 1];
  quad([[-a, b, z], [-a, f, z], [a, f, z], [a, b, z]], up);
  quad([[-a, -f, z], [-a, -b, z], [a, -b, z], [a, -f, z]], up);
  quad([[-a, f, z], [-a, -f, z], [-e, -f, z], [-e, f, z]], up);
  quad([[e, f, z], [e, -f, z], [a, -f, z], [a, f, z]], up);
  quad([[-e, f, z], [-c, d, y], [c, d, y], [e, f, z]], [0, -s, s]);
  quad([[-c, -d, y], [-e, -f, z], [e, -f, z], [c, -d, y]], [0, s, s]);
  quad([[-e, f, z], [-e, -f, z], [-c, -d, y], [-c, d, y]], [s, 0, s]);
  quad([[c, d, y], [c, -d, y], [e, -f, z], [e, f, z]], [-s, 0, s]);
  return attributes(pos, nor);
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
    img.src = src;
  });

export type Wall3D = ReturnType<typeof createWall3D>;

interface Options {
  host: HTMLElement;
  reduced: boolean;
  onBounds: (b: Bounds) => void;
  onLost: () => void;
}

export function createWall3D({ host, reduced, onBounds, onLost }: Options) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  host.append(canvas);
  renderer.localClippingEnabled = true;
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1.5, 20, 6000);
  const room = { w: 305, h: 203, dist: 330 };

  const texture = (img: HTMLImageElement | HTMLCanvasElement, repeat = false) => {
    const t = new THREE.Texture(img);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.needsUpdate = true;
    return t;
  };
  const woods = new Map<WoodId, Promise<THREE.Texture>>();
  const wood = (id: WoodId) => {
    const saved = woods.get(id) ?? loadImage(boardSrc(id)).then((img) => texture(img, true));
    woods.set(id, saved);
    return saved;
  };
  // Se guardan las últimas fotos vistas; las demás se liberan
  const photos = new Map<string, THREE.Texture>();
  const photoTexture = async (src: string) => {
    const t = photos.get(src) ?? texture(await loadImage(src));
    photos.delete(src);
    photos.set(src, t);
    return t;
  };
  const trimPhotos = () => {
    for (const [src, t] of photos) {
      if (photos.size <= 6) return;
      if (t === A.spec?.map || t === B.spec?.map) continue;
      t.dispose();
      photos.delete(src);
    }
  };

  const wallMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wallMat);
  wall.renderOrder = -2;
  scene.add(wall, new THREE.HemisphereLight(0xffffff, 0xd8cbb8, 1.45));
  const sun = new THREE.DirectionalLight(0xfff6ea, 2.75);
  scene.add(sun, sun.target);
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  const uSol = { value: new THREE.Vector3(...LIGHTS.izquierda).normalize() };
  const uLuz = { value: new THREE.Vector3() };
  const tone = {
    uTinte: { value: new THREE.Vector3(1, 1, 1) },
    uNegro: { value: 0 },
    uMedia: { value: 1 },
    uTono: { value: 0 },
    uSala: { value: new THREE.Vector2(room.w, room.h) },
    uZona: { value: new THREE.Texture() },
  };

  /** Mide la luz de la foto de la pared. */
  function readTone(source: HTMLCanvasElement) {
    const shrink = (from: HTMLCanvasElement, w: number, h: number) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const x = c.getContext('2d', { willReadFrequently: true })!;
      x.imageSmoothingQuality = 'high';
      x.drawImage(from, 0, 0, w, h);
      return c;
    };
    const small = shrink(shrink(source, 192, 128), 48, 32);
    const px = small.getContext('2d')!.getImageData(0, 0, 48, 32).data;
    const linear = (v: number) => (v / 255) ** 2.2;
    const lights: number[] = [];
    const cast = [0, 0, 0];
    for (let i = 0; i < px.length; i += 4) {
      const rgb = [linear(px[i]), linear(px[i + 1]), linear(px[i + 2])];
      lights.push(rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722);
      // Pesan más las zonas claras, que son las que muestran el color de la luz
      rgb.forEach((v, j) => (cast[j] += v ** 4));
    }
    const sorted = [...lights].sort((a, b) => a - b);
    const at = (f: number) => sorted[Math.floor(f * (sorted.length - 1))];
    const c = cast.map((v) => (v / lights.length) ** 0.25 + 1e-4);
    const mean = c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
    const gain = clamp(at(0.97) ** 0.62, 0.2, 1);
    // A medias: una pared de color no es lo mismo que una luz de color
    tone.uTinte.value.fromArray(c.map((v) => gain * clamp(v / mean, 0.3, 2) ** 0.72));
    tone.uNegro.value = clamp(at(0.02), 0, 0.03);
    tone.uMedia.value = Math.max(0.004, at(0.5));
    const zone = new Uint8Array(12 * 8 * 4);
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 12; x++) {
        let sum = 0;
        for (let j = 0; j < 16; j++) sum += lights[((7 - y) * 4 + (j >> 2)) * 48 + x * 4 + (j & 3)];
        zone.fill(Math.round(Math.sqrt(sum / 16) * 255), (y * 12 + x) * 4, (y * 12 + x) * 4 + 4);
      }
    tone.uZona.value.dispose();
    const t = new THREE.DataTexture(zone, 12, 8);
    t.magFilter = t.minFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    tone.uZona.value = t;
  }

  interface Dressed extends PieceSpec {
    map: THREE.Texture;
    board: THREE.Texture | null;
  }
  /** Medidas que se animan: ancho y alto totales, borde y passepartout. */
  type Dims = [w: number, h: number, border: number, mat: number];

  const blank = texture(Object.assign(document.createElement('canvas'), { width: 1, height: 1 }));
  function createPiece() {
    const g = new THREE.Group();
    const plane = new THREE.Plane(new THREE.Vector3(1, 0, 0), FAR);
    const uMed = { value: new THREE.Vector2(1, 1) };
    const uHay = { value: 1 };
    const shared = { clipping: true, clippingPlanes: [plane] };
    const frameM = new THREE.MeshStandardMaterial({ map: blank, roughness: 0.6, clippingPlanes: [plane] });
    frameM.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, tone);
      s.fragmentShader = TONE + s.fragmentShader.replace(
        '#include <opaque_fragment>',
        '#include <opaque_fragment>\n gl_FragColor.rgb=entona(gl_FragColor.rgb,-vViewPosition.xy);',
      );
    };
    const matM = new THREE.ShaderMaterial({
      ...shared,
      uniforms: { ...tone, uLuz, uMed, uHay },
      vertexShader: VERT.replace('vN=normalize(mat3(modelMatrix)*normal)', 'vN=normal'),
      fragmentShader: MAT_F,
    });
    const photoM = new THREE.ShaderMaterial({
      ...shared,
      uniforms: { ...tone, uLuz, uMed, uHay, uMapa: { value: null as THREE.Texture | null }, uRec: { value: new THREE.Vector4(0.5, 0.5, 1, 1) } },
      vertexShader: VERT,
      fragmentShader: PHOTO_F,
    });
    const glassM = new THREE.ShaderMaterial({
      ...shared,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { ...tone, uSol, uMed },
      vertexShader: VERT,
      fragmentShader: GLASS_F,
    });
    const frame = new THREE.Mesh(new THREE.BufferGeometry(), frameM);
    const mat = new THREE.Mesh(new THREE.BufferGeometry(), matM);
    const photo = new THREE.Mesh(new THREE.BufferGeometry(), photoM);
    const glass = new THREE.Mesh(new THREE.BufferGeometry(), glassM);
    glass.renderOrder = 3;
    g.add(frame, mat, photo, glass);
    group.add(g);
    const piece = {
      g,
      plane,
      dims: [0, 0, 0, 0] as Dims,
      spec: null as Dressed | null,
      deep: DEEP,
      measure(next: Dims) {
        if (next.every((v, i) => v === piece.dims[i])) return;
        piece.dims = next;
        const [W, H, border, m] = next;
        const w = W - border * 2;
        const h = H - border * 2;
        const framed = border > 0;
        for (const o of [frame, mat, photo, glass]) o.geometry.dispose();
        frame.visible = glass.visible = framed;
        mat.visible = m > 0.05;
        if (framed) {
          frame.geometry = frameGeometry(w, h, border);
          glass.geometry = new THREE.PlaneGeometry(w, h).translate(0, 0, 2.5);
        }
        if (mat.visible) mat.geometry = matGeometry(w, h, m);
        photo.geometry = new THREE.PlaneGeometry(w - m * 2, h - m * 2).translate(0, 0, framed ? PHOTO_Z : PAPER);
        uMed.value.set(w / 2, h / 2);
        uHay.value = framed ? 1 : 0;
        piece.deep = framed ? DEEP : PAPER;
        piece.fit();
      },
      // Llena la foto sin deformarla, recortando parejo desde el centro
      fit() {
        if (!piece.spec) return;
        const [W, H, border, m] = piece.dims;
        const [x, y, w, h] = piece.spec.crop;
        const img = piece.spec.map.image as HTMLImageElement;
        const want = (W - (border + m) * 2) / (H - (border + m) * 2);
        const have = (w * img.naturalWidth) / (h * img.naturalHeight);
        photoM.uniforms.uRec.value.set(x + w / 2, 1 - y - h / 2, have > want ? (w * want) / have : w, have > want ? h : (h * have) / want);
      },
      dress(spec: Dressed) {
        piece.spec = spec;
        photoM.uniforms.uMapa.value = spec.map;
        if (spec.frame !== 'lamina') {
          frameM.map = spec.board;
          frameM.roughness = ROUGHNESS[spec.frame];
        }
        piece.fit();
      },
    };
    return piece;
  }
  let A = createPiece();
  let B = createPiece();
  B.g.visible = false;

  const uShadow = {
    uInv: { value: new THREE.Matrix4() },
    uCajA: { value: new THREE.Vector3() },
    uCajB: { value: new THREE.Vector3() },
    uCorte: { value: -FAR },
    uSol,
    uRayos: { value: new THREE.Vector2(44, 20) },
  };
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2,
      uniforms: uShadow,
      vertexShader: 'varying vec2 vP; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xy; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: SHADOW_F,
    }),
  );
  shadow.renderOrder = -1;
  shadow.visible = false;
  scene.add(shadow);

  const uBar = { uF: { value: 0 } };
  const bar = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: uBar,
      vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader:
        'varying vec2 vU; uniform float uF; void main(){ float x=abs(vU.x-.5)*2., y=1.-smoothstep(.9,1.,abs(vU.y-.5)*2.); float l=exp(-x*x*9.)*.42+exp(-x*x*900.)*.9; gl_FragColor=vec4(vec3(1.,.985,.95)*l*y*uF,1.); }',
    }),
  );
  bar.renderOrder = 5;
  bar.visible = false;
  group.add(bar);

  /* ---------- estado animado ---------- */
  // want: dónde lo dejó la persona (fracción de la pared, desde el centro). at: dónde se muestra, en cm
  const want = { x: 0, y: 0.16 };
  const at = { x: 0, y: 0 };
  const sunTo = uSol.value.clone();
  let limX = [0, 0];
  let limY = [0, 0];
  let dims: Dims = [1, 1, 0, 0];
  let dimsTo: Dims = dims;
  let toneTo = 1;
  let tilt = 0;
  let tiltTo = 0;
  let rx = 0;
  let ry = 0;
  let rxTo = 0;
  let ryTo = 0;
  let sweep: { t: number; p: number } | null = null;
  let hidden = false;
  let moving = false;
  let alive = true;
  let frameId = 0;
  let before = 0;
  let token = 0;
  let roomToken = 0;
  let size = { w: 1, h: 1 };
  const _m = new THREE.Matrix4();
  const _v = new THREE.Vector3();
  const corner = (i: number, a: number, b: number, deep: number) =>
    _v.set(i & 1 ? a : -a, i & 2 ? b : -b, i & 4 ? deep : 0).applyMatrix4(group.matrixWorld);

  /** Gira apoyado en un borde, así nunca atraviesa la pared, y calcula hasta dónde se puede mover. */
  function pose(angle: number, a: number, b: number) {
    group.rotation.set(rx, angle, 0, 'YXZ');
    // La lámina va pegada a la pared; el marco queda apenas separado
    group.position.set(0, 0, (A.deep > 1 ? GAP : 0.08) + a * Math.abs(Math.sin(angle)) + b * Math.abs(Math.sin(rx)));
    group.updateMatrixWorld(true);
    limX = [-FAR, FAR];
    limY = [-FAR, FAR];
    for (let i = 0; i < 8; i++) {
      const { x, y, z } = corner(i, a, b, A.deep);
      const k = room.dist / (room.dist - z);
      limX = [Math.max(limX[0], -room.w / 2 / k - x), Math.min(limX[1], room.w / 2 / k - x)];
      limY = [Math.max(limY[0], -room.h / 2 / k - y), Math.min(limY[1], room.h / 2 / k - y)];
    }
    return limX[0] <= limX[1] && limY[0] <= limY[1];
  }

  function place() {
    let [a, b] = [dims[0] / 2, dims[1] / 2];
    if (sweep) {
      const grow = (v: number, w: number) => v + (w - v) * THREE.MathUtils.smoothstep(sweep!.p, w > v ? 0 : 0.85, w > v ? 0.12 : 1);
      a = grow(a, B.dims[0] / 2);
      b = grow(b, B.dims[1] / 2);
    }
    const angle = (tilt * Math.PI) / 180 + ry;
    // Las medidas muy grandes se inclinan solo hasta donde entran en la pared
    if (!pose(angle, a, b) && a * 2 < room.w && b * 2 < room.h) {
      let ok = 0;
      let no = 1;
      for (let i = 0; i < 9; i++) {
        const f = (ok + no) / 2;
        if (pose(angle * f, a, b)) ok = f;
        else no = f;
      }
      pose(angle * ok, a, b);
    }
    at.x = within(want.x * room.w, limX);
    at.y = within(want.y * room.h, limY);
    group.position.x = at.x;
    group.position.y = at.y;
    group.updateMatrixWorld(true);

    uShadow.uInv.value.copy(_m.copy(group.matrixWorld).invert());
    uLuz.value.copy(uSol.value).transformDirection(_m);
    sun.position.copy(uSol.value).multiplyScalar(200);
    uShadow.uCajA.value.set(A.dims[0] / 2, A.dims[1] / 2, A.deep);
    let mw = A.dims[0] / 2;
    let mh = A.dims[1] / 2;
    if (sweep) {
      uShadow.uCajB.value.set(B.dims[0] / 2, B.dims[1] / 2, B.deep);
      mw = Math.max(mw, B.dims[0] / 2);
      mh = Math.max(mh, B.dims[1] / 2);
      const x = -mw - 8 + (mw * 2 + 16) * sweep.p;
      A.plane.set(_v.set(1, 0, 0), -x).applyMatrix4(group.matrixWorld);
      B.plane.set(_v.set(-1, 0, 0), x).applyMatrix4(group.matrixWorld);
      uShadow.uCorte.value = _v.set(x, 0, 0).applyMatrix4(group.matrixWorld).x;
      bar.position.set(x, 0, DEEP + 0.4);
      bar.scale.set(34, mh * 2 + 5, 1);
      uBar.uF.value = Math.sin(Math.PI * clamp(sweep.p, 0, 1)) ** 0.5;
    } else {
      A.plane.set(_v.set(1, 0, 0), FAR);
      uShadow.uCorte.value = -FAR;
    }
    // La sombra se calcula solo donde puede caer
    let [x0, x1, y0, y1] = [FAR, -FAR, FAR, -FAR];
    let [l, r, t, u] = [FAR, -FAR, -FAR, FAR];
    const s = uSol.value;
    for (let i = 0; i < 8; i++) {
      const { x, y, z } = corner(i, mw, mh, DEEP);
      const e = 14 + z * 2.6;
      const X = x - (s.x / s.z) * z;
      const Y = y - (s.y / s.z) * z;
      x0 = Math.min(x0, X - e, x - e);
      x1 = Math.max(x1, X + e, x + e);
      y0 = Math.min(y0, Y - e, y - e);
      y1 = Math.max(y1, Y + e, y + e);
      const k = room.dist / (room.dist - z);
      l = Math.min(l, x * k);
      r = Math.max(r, x * k);
      u = Math.min(u, y * k);
      t = Math.max(t, y * k);
    }
    x0 = Math.max(x0, -room.w / 2);
    x1 = Math.min(x1, room.w / 2);
    y0 = Math.max(y0, -room.h / 2);
    y1 = Math.min(y1, room.h / 2);
    shadow.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0.02);
    shadow.scale.set(Math.max(0.01, x1 - x0), Math.max(0.01, y1 - y0), 1);
    onBounds({
      left: (l / room.w + 0.5) * 100,
      top: (0.5 - t / room.h) * 100,
      width: ((r - l) / room.w) * 100,
      height: ((t - u) / room.h) * 100,
    });
  }

  function endSweep() {
    if (!sweep) return;
    [A, B] = [B, A];
    B.g.visible = false;
    bar.visible = false;
    sweep = null;
    dims = [...A.dims];
    trimPhotos();
  }
  // Menos rayos de sombra mientras se mueve; todos al quedar quieto
  const draw = (fast: boolean) => {
    uShadow.uRayos.value.set(fast ? 20 : 44, fast ? 10 : 20);
    renderer.render(scene, camera);
  };

  function tick(now: number) {
    frameId = 0;
    const dt = Math.min(0.05, (now - (before || now - 16)) / 1000);
    before = now;
    let live = false;
    const ease = (v: number, to: number, tau: number, eps: number) => {
      if (reduced || Math.abs(to - v) < eps) return to;
      live = true;
      return v + (to - v) * (1 - Math.exp(-dt / tau));
    };
    tilt = ease(tilt, tiltTo, 0.09, 0.02);
    rx = ease(rx, rxTo, 0.16, 0.0002);
    ry = ease(ry, ryTo, 0.16, 0.0002);
    tone.uTono.value = ease(tone.uTono.value, toneTo, 0.14, 0.01);
    const s = uSol.value;
    s.set(ease(s.x, sunTo.x, 0.14, 0.002), ease(s.y, sunTo.y, 0.14, 0.002), ease(s.z, sunTo.z, 0.14, 0.002)).normalize();
    if (sweep) {
      sweep.t += dt;
      const q = clamp(sweep.t / 0.78, 0, 1);
      sweep.p = q * q * (3 - 2 * q);
      live = true;
      if (q >= 1) endSweep();
    } else {
      dims = [ease(dims[0], dimsTo[0], 0.1, 0.03), ease(dims[1], dimsTo[1], 0.1, 0.03), dimsTo[2], ease(dims[3], dimsTo[3], 0.1, 0.03)];
      A.measure(dims);
    }
    place();
    draw(live || moving);
    if (live) ask();
    else before = 0;
  }
  function ask() {
    if (alive && !frameId) frameId = requestAnimationFrame(tick);
  }
  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!alive || !w || !h) return;
    size = { w, h };
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    place();
    draw(false);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  const lost = (e: Event) => {
    e.preventDefault();
    if (alive) onLost();
  };
  canvas.addEventListener('webglcontextlost', lost);
  const show = () => {
    group.visible = shadow.visible = !hidden && !!A.spec;
  };

  return {
    /** Foto de la pared y cuántos cm de ancho se ven en ella. */
    async setRoom(src: string) {
      const mine = ++roomToken;
      const img = await loadImage(src);
      if (!alive || mine !== roomToken) return;
      const k = Math.min(1, 2048 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * k));
      c.height = Math.max(1, Math.round(img.naturalHeight * k));
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      readTone(c);
      wallMat.map?.dispose();
      wallMat.map = texture(c);
      wallMat.needsUpdate = true;
      ask();
    },
    setScale(cm: number, aspect: number) {
      Object.assign(room, { w: cm, h: cm / aspect, dist: Math.max(330, cm * 1.08) });
      tone.uSala.value.set(room.w, room.h);
      wall.scale.set(room.w, room.h, 1);
      camera.fov = (Math.atan(room.h / 2 / room.dist) * 360) / Math.PI;
      camera.aspect = aspect;
      camera.position.z = room.dist;
      camera.updateProjectionMatrix();
      ask();
    },
    async setPiece(spec: PieceSpec) {
      const mine = ++token;
      const [map, board] = await Promise.all([photoTexture(spec.src), spec.frame === 'lamina' ? null : wood(spec.frame)]);
      if (!alive || mine !== token) return;
      endSweep();
      const next: Dressed = { ...spec, map, board };
      const first = !A.spec;
      const swap = !first && !reduced && !hidden && A.spec?.key !== spec.key;
      dimsTo = [spec.w, spec.h, spec.border, spec.mat];
      if (swap) {
        B.dress(next);
        B.measure([...dimsTo]);
        B.g.visible = bar.visible = true;
        sweep = { t: 0, p: 0 };
      } else {
        A.dress(next);
        if (first) A.measure((dims = [...dimsTo]));
        trimPhotos();
      }
      show();
      ask();
    },
    /** Vuelve a ubicar todo sin esperar al próximo cuadro. */
    refresh: () => place(),
    setLight(id: LightId) {
      sunTo.set(...LIGHTS[id]).normalize();
      ask();
    },
    /** Iguala el cuadro con la luz de la foto de la pared. */
    setTone(on: boolean) {
      toneTo = on ? 1 : 0;
      ask();
    },
    setTilt(degrees: number) {
      tiltTo = degrees;
      if (!degrees) rxTo = ryTo = 0;
      ask();
    },
    /** Leve movimiento con el mouse: de -0,5 a 0,5 en cada eje. */
    hover(x: number, y: number) {
      if (reduced || moving) return;
      ryTo = x * 0.1;
      rxTo = y * 0.05;
      ask();
    },
    /** Centro del cuadro, en porcentaje de la pared. */
    position: () => ({ x: (at.x / room.w + 0.5) * 100, y: (0.5 - at.y / room.h) * 100 }),
    moveTo(x: number, y: number) {
      want.x = within((x / 100 - 0.5) * room.w, limX) / room.w;
      want.y = within((0.5 - y / 100) * room.h, limY) / room.h;
      ask();
    },
    /** Igual que moveTo, pero sin recortar: para antes de conocer los límites. */
    setPosition(x: number, y: number) {
      want.x = x / 100 - 0.5;
      want.y = 0.5 - y / 100;
      ask();
    },
    setMoving(on: boolean) {
      moving = on;
      ask();
    },
    setHidden(on: boolean) {
      hidden = on;
      show();
      ask();
    },
    /** Dibuja la escena al tamaño pedido, para descargarla. */
    snapshot(w: number, h: number) {
      if (renderer.getContext().isContextLost()) throw new Error('Se perdió el 3D');
      endSweep();
      const k = Math.min(2, renderer.capabilities.maxTextureSize / Math.max(w, h));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      renderer.setPixelRatio(1);
      renderer.setSize(w * k, h * k, false);
      place();
      draw(false);
      const x = c.getContext('2d')!;
      x.imageSmoothingQuality = 'high';
      x.drawImage(canvas, 0, 0, w, h);
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      renderer.setSize(size.w, size.h, false);
      draw(false);
      return c;
    },
    dispose() {
      alive = false;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      });
      woods.forEach((w) => w.then((t) => t.dispose(), () => undefined));
      [...photos.values(), wallMat.map, blank, tone.uZona.value].forEach((t) => t?.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
