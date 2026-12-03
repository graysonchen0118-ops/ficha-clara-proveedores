import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Escenario } from "./kit";

type V3 = [number, number, number];

export function caja(st: Escenario, t: V3, p: V3, m: THREE.Material, r = 0.04) {
  const g = r > 0 ? new RoundedBoxGeometry(t[0], t[1], t[2], st.alta ? 3 : 1, Math.min(r, t[0] / 3, t[1] / 3, t[2] / 3)) : new THREE.BoxGeometry(...t);
  const x = new THREE.Mesh(g, m);
  x.position.set(...p);
  return x;
}

const fuente = () => getComputedStyle(document.body).fontFamily || "sans-serif";

/** Lienzo con título y subtítulo, para carteles que cambian de texto. */
export function lienzoTexto(W: number, H: number) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const g = c.getContext("2d")!;
  const pinta = (o: { titulo: string; sub?: string; fondo?: string; tinta?: string; tinta2?: string; punto?: string; borde?: string; px?: number; alinea?: "center" | "left" }) => {
    g.clearRect(0, 0, W, H);
    if (o.fondo) {
      g.fillStyle = o.fondo;
      g.beginPath();
      g.roundRect(2, 2, W - 4, H - 4, Math.min(28, H * 0.22));
      g.fill();
      if (o.borde) {
        g.strokeStyle = o.borde;
        g.lineWidth = 4;
        g.stroke();
      }
    }
    const fam = fuente();
    const px = o.px ?? Math.round(H * (o.sub ? 0.3 : 0.42));
    const izq = o.alinea === "left";
    let x = izq ? 30 : W / 2;
    if (o.punto) {
      g.fillStyle = o.punto;
      g.beginPath();
      g.arc(izq ? 38 : 34, o.sub ? H * 0.36 : H / 2, Math.max(8, H * 0.08), 0, Math.PI * 2);
      g.fill();
      if (izq) x = 64;
    }
    g.textAlign = izq ? "left" : "center";
    g.textBaseline = "middle";
    g.fillStyle = o.tinta ?? "#13213a";
    let tam = px;
    g.font = `700 ${tam}px ${fam}`;
    while (g.measureText(o.titulo).width > W - (izq ? x + 24 : 60) && tam > 14) {
      tam -= 2;
      g.font = `700 ${tam}px ${fam}`;
    }
    g.fillText(o.titulo, x, o.sub ? H * 0.36 : H / 2 + 2);
    if (o.sub) {
      let ts = Math.round(px * 0.72);
      g.font = `500 ${ts}px ${fam}`;
      while (g.measureText(o.sub).width > W - (izq ? x + 24 : 60) && ts > 12) {
        ts -= 2;
        g.font = `500 ${ts}px ${fam}`;
      }
      g.fillStyle = o.tinta2 ?? "#5a6781";
      g.fillText(o.sub, x, H * 0.7);
    }
    t.needsUpdate = true;
  };
  return { textura: t, pinta };
}

export function cartel(textura: THREE.Texture, w: number, h: number, transparente = true) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textura, transparent: transparente, depthWrite: !transparente, toneMapped: false }));
  return m;
}

/** Pantalla de un tablero: título y barras, dibujado en un lienzo. */
export function texturaTablero(titulo: string, barras: number[], acento: string, tipo: "barras" | "linea" | "ficha" | "lista" = "barras") {
  const W = 512;
  const H = 320;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.roundRect(0, 0, W, H, 26);
  g.fill();
  g.fillStyle = "#13213a";
  g.font = `700 34px ${fuente()}`;
  g.fillText(titulo, 30, 56);
  g.fillStyle = "#e6ebf3";
  g.fillRect(30, 78, W - 60, 2);
  const x0 = 40;
  const base = H - 40;
  const alto = 170;
  if (tipo === "barras") {
    const bw = (W - 80) / barras.length;
    barras.forEach((v, i) => {
      g.fillStyle = acento;
      const h = alto * v;
      g.beginPath();
      g.roundRect(x0 + i * bw + bw * 0.2, base - h, bw * 0.6, h, [8, 8, 0, 0]);
      g.fill();
    });
  } else if (tipo === "linea") {
    g.strokeStyle = acento;
    g.lineWidth = 7;
    g.lineJoin = "round";
    g.beginPath();
    barras.forEach((v, i) => {
      const x = x0 + (i * (W - 80)) / (barras.length - 1);
      const y = base - alto * v;
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    });
    g.stroke();
  } else if (tipo === "ficha") {
    g.fillStyle = "#e6eefa";
    g.beginPath();
    g.arc(100, 170, 56, 0, Math.PI * 2);
    g.fill();
    barras.forEach((v, i) => {
      g.fillStyle = i === 1 ? acento : "#d5deeb";
      g.beginPath();
      g.roundRect(186, 112 + i * 34, 280 * v, 18, 9);
      g.fill();
    });
  } else {
    barras.forEach((v, i) => {
      g.fillStyle = "#eef2f8";
      g.beginPath();
      g.roundRect(30, 100 + i * 40, W - 60, 30, 10);
      g.fill();
      g.fillStyle = v > 0.5 ? acento : "#9aa8c0";
      g.beginPath();
      g.arc(52, 115 + i * 40, 7, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#c8d3e3";
      g.beginPath();
      g.roundRect(72, 109 + i * 40, 220 * (0.5 + v * 0.5), 12, 6);
      g.fill();
    });
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function cargaFoto(url: string, alCargar?: (t: THREE.Texture) => void) {
  const l = new THREE.TextureLoader();
  l.setCrossOrigin("anonymous");
  const t = l.load(url, (x) => alCargar?.(x));
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Curva cuadrática entre dos puntos con una altura en el medio. */
export function arco(a: THREE.Vector3, b: THREE.Vector3, alto: number, k: number, out: THREE.Vector3) {
  const m = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
  m.y += alto;
  m.z += alto * 0.4;
  const u = 1 - k;
  out.set(u * u * a.x + 2 * u * k * m.x + k * k * b.x, u * u * a.y + 2 * u * k * m.y + k * k * b.y, u * u * a.z + 2 * u * k * m.z + k * k * b.z);
  return out;
}

export const facil = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
