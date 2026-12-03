import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// Base común de las escenas: el tamaño sigue al contenedor, la densidad de píxeles tiene tope,
// se pausa fuera de pantalla o con la pestaña oculta, y todo se libera al desmontar.
export interface Escenario {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  chico: boolean;
  alta: boolean;
  reduce: boolean;
  mat: (color: THREE.ColorRepresentation, o?: MatOpciones) => THREE.Material & { color: THREE.Color; emissive: THREE.Color; emissiveIntensity: number };
  medida: () => { w: number; h: number };
  alCambiar: (fn: (w: number, h: number) => void) => void;
  bucle: (fn: (dt: number, t: number) => void) => void;
  libera: () => void;
}

export interface MatOpciones {
  rugoso?: number;
  metal?: number;
  barniz?: number;
  map?: THREE.Texture;
  emisivo?: THREE.ColorRepresentation;
  brillo?: number;
  lado?: THREE.Side;
  opaco?: number;
}

export function monta(el: HTMLElement, o: { entorno?: number; exposicion?: number } = {}): Escenario | null {
  let lento = false;
  try {
    const sonda = document.createElement("canvas").getContext("webgl2");
    const info = sonda?.getExtension("WEBGL_debug_renderer_info");
    const nombre = info && sonda ? String(sonda.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    lento = /swiftshader|llvmpipe|software/i.test(nombre);
    sonda?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    lento = false;
  }
  const chico = window.innerWidth < 768;
  let forzada = false;
  try {
    forzada = localStorage.getItem("calidad-3d") === "alta";
  } catch {
    forzada = false;
  }
  if (forzada) lento = false;
  const alta = !lento;
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: alta, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  renderer.setPixelRatio(lento ? 0.85 : Math.min(window.devicePixelRatio || 1, chico ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = o.exposicion ?? 1.05;
  if (alta && !chico) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
  }
  renderer.domElement.style.display = "block";
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  let entorno: THREE.Texture | null = null;
  if (alta) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const sala = new RoomEnvironment();
    entorno = pmrem.fromScene(sala, 0.04).texture;
    scene.environment = entorno;
    scene.environmentIntensity = o.entorno ?? 0.5;
    pmrem.dispose();
  }

  let w = Math.max(1, el.clientWidth);
  let h = Math.max(1, el.clientHeight);
  renderer.setSize(w, h, false);
  const oyentes: ((w: number, h: number) => void)[] = [];
  const ro = new ResizeObserver(() => {
    const nw = Math.max(1, el.clientWidth);
    const nh = Math.max(1, el.clientHeight);
    if (nw === w && nh === h) return;
    w = nw;
    h = nh;
    renderer.setSize(w, h, false);
    oyentes.forEach((f) => f(w, h));
  });
  ro.observe(el);

  let enVista = true;
  const io = new IntersectionObserver((e) => {
    enVista = e[0]?.isIntersecting ?? true;
  });
  io.observe(el);

  let raf = 0;
  let previo = performance.now();
  const t0 = previo;
  let fn: ((dt: number, t: number) => void) | null = null;
  let dibujados = 0;
  let cuenta = 0;
  let desde = previo;
  const paso = () => {
    raf = requestAnimationFrame(paso);
    const ahora = performance.now();
    const dt = Math.min((ahora - previo) / 1000, 0.25);
    previo = ahora;
    if (document.visibilityState === "hidden" || (!enVista && dibujados > 3)) return;
    dibujados++;
    cuenta++;
    fn?.(dt, (ahora - t0) / 1000);
    if (ahora - desde > 1000) {
      el.dataset.fps = String(Math.round((cuenta * 1000) / (ahora - desde)));
      cuenta = 0;
      desde = ahora;
    }
  };
  raf = requestAnimationFrame(paso);

  return {
    renderer,
    scene,
    chico,
    alta,
    reduce,
    mat: (color, m = {}) => {
      const comun = { color, map: m.map ?? null, side: m.lado ?? THREE.FrontSide, transparent: (m.opaco ?? 1) < 1, opacity: m.opaco ?? 1, emissive: new THREE.Color(m.emisivo ?? 0x000000), emissiveIntensity: m.brillo ?? 1 };
      if (alta)
        return m.barniz
          ? new THREE.MeshPhysicalMaterial({ ...comun, roughness: m.rugoso ?? 0.5, metalness: m.metal ?? 0, clearcoat: m.barniz, clearcoatRoughness: 0.25 })
          : new THREE.MeshStandardMaterial({ ...comun, roughness: m.rugoso ?? 0.65, metalness: m.metal ?? 0 });
      return (m.metal ?? 0) > 0.4 || m.barniz ? new THREE.MeshPhongMaterial({ ...comun, shininess: 70, specular: new THREE.Color(0x555044) }) : new THREE.MeshLambertMaterial(comun);
    },
    medida: () => ({ w, h }),
    alCambiar: (f) => oyentes.push(f),
    bucle: (f) => (fn = f),
    libera: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      scene.traverse((x) => {
        const m = x as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mt = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mt) ? mt : mt ? [mt] : []).forEach((y) => {
          (y as THREE.MeshBasicMaterial).map?.dispose();
          y.dispose();
        });
      });
      entorno?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    },
  };
}

export const color = (n: string, f: string) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  return v || f;
};

export const amortigua = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));

function texturaRadial(paradas: [number, string][]) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  paradas.forEach(([p, v]) => r.addColorStop(p, v));
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/** Sombra de contacto: un plano con degradado, mucho más liviano que un mapa de sombras. */
export function sombra(w: number, d: number, opacidad = 0.4) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: texturaRadial([[0, "rgba(4,16,13,1)"], [0.5, "rgba(4,16,13,.5)"], [1, "rgba(4,16,13,0)"]]), transparent: true, opacity: opacidad, depthWrite: false }),
  );
  m.renderOrder = 1;
  return m;
}

/** Charco de luz sobre una superficie. */
export function charco(w: number, d: number, rgb: string, opacidad = 0.5) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: texturaRadial([[0, `rgba(${rgb},1)`], [0.45, `rgba(${rgb},.42)`], [1, `rgba(${rgb},0)`]]), transparent: true, opacity: opacidad, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  m.renderOrder = 2;
  return m;
}

export function rotulo(texto: string, o: { fondo: string; tinta: string; punto?: string; w?: number; h?: number; px?: number }) {
  const W = o.w ?? 320;
  const H = o.h ?? 96;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = o.fondo;
  g.beginPath();
  g.roundRect(0, 0, W, H, H * 0.3);
  g.fill();
  const fam = getComputedStyle(document.body).fontFamily || "sans-serif";
  let px = o.px ?? 42;
  const izq = o.punto ? H * 0.62 : 0;
  g.font = `600 ${px}px ${fam}`;
  while (g.measureText(texto).width > W - izq - 34 && px > 18) {
    px -= 2;
    g.font = `600 ${px}px ${fam}`;
  }
  if (o.punto) {
    const total = g.measureText(texto).width + 34;
    const x0 = (W - total) / 2;
    g.fillStyle = o.punto;
    g.beginPath();
    g.arc(x0 + 10, H / 2, 11, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = o.tinta;
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.fillText(texto, x0 + 34, H / 2 + 2);
  } else {
    g.fillStyle = o.tinta;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(texto, W / 2, H / 2 + 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Distancia de cámara que hace entrar una caja de ancho w y alto h. */
export function distancia(cam: { fov: number; aspect: number }, w: number, h: number) {
  const t = Math.tan(((cam.fov / 2) * Math.PI) / 180);
  return Math.max(h / 2 / t, w / 2 / (t * cam.aspect));
}

export const proyecta = (m: THREE.Object3D, emite = true, recibe = true) =>
  m.traverse((x) => {
    if ((x as THREE.Mesh).isMesh) {
      x.castShadow = emite;
      x.receiveShadow = recibe;
    }
  });
