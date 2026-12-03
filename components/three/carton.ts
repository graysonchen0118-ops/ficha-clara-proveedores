import * as THREE from "three";
import type { Escenario } from "./kit";
import { lienzoTexto } from "./piezas";

// Piezas del mundo del cliente: cajas de cartón corrugado con cinta, etiqueta de medidas y tarima de madera.

function semilla(n: number) {
  let a = n >>> 0;
  return () => {
    a = (a * 1664525 + 1013904223) >>> 0;
    return a / 4294967296;
  };
}

function lienzo(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, g: c.getContext("2d")! };
}

function textura(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Cartón kraft con fibras y la costura de las solapas. */
export function texturaKraft(tono = 0, conCinta = false) {
  const { c, g } = lienzo(256, 256);
  const r = semilla(77 + tono * 13);
  const base = ["#c79f70", "#bf9466", "#cfa87a", "#b98d5f"][tono % 4];
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 520; i++) {
    g.strokeStyle = r() < 0.5 ? "rgba(90,60,30,0.10)" : "rgba(255,240,215,0.10)";
    g.lineWidth = 1;
    const x = r() * 256;
    const y = r() * 256;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (r() - 0.5) * 16, y + (r() - 0.5) * 3);
    g.stroke();
  }
  g.fillStyle = "rgba(80,52,25,0.16)";
  g.fillRect(0, 126, 256, 3);
  if (conCinta) {
    const gr = g.createLinearGradient(0, 0, 256, 0);
    gr.addColorStop(0, "rgba(232,214,180,0.85)");
    gr.addColorStop(0.5, "rgba(246,234,210,0.95)");
    gr.addColorStop(1, "rgba(232,214,180,0.85)");
    g.fillStyle = gr;
    g.fillRect(0, 100, 256, 56);
    g.fillStyle = "rgba(255,255,255,0.35)";
    g.fillRect(0, 104, 256, 5);
  }
  const t = textura(c);
  return t;
}

/** Etiqueta blanca con barra verde: medidas calculadas. */
export function texturaEtiqueta(lineas?: [string, string]) {
  const { c, g } = lienzo(256, 160);
  g.fillStyle = "#fbfaf6";
  g.beginPath();
  g.roundRect(0, 0, 256, 160, 10);
  g.fill();
  g.fillStyle = "#1f8a5b";
  g.fillRect(0, 0, 20, 160);
  const fam = getComputedStyle(document.body).fontFamily || "sans-serif";
  g.fillStyle = "#1d2b33";
  if (lineas) {
    g.font = `800 34px ${fam}`;
    g.fillText(lineas[0], 36, 58);
    g.font = `700 28px ${fam}`;
    g.fillStyle = "#1f8a5b";
    g.fillText(lineas[1], 36, 100);
  } else {
    g.fillRect(38, 30, 150, 14);
    g.fillRect(38, 56, 110, 10);
    g.fillStyle = "#1f8a5b";
    g.fillRect(38, 78, 128, 10);
  }
  g.fillStyle = "#1d2b33";
  const r = semilla(9);
  let x = 38;
  while (x < 230) {
    const w = 2 + Math.floor(r() * 4);
    g.fillRect(x, 116, w, 30);
    x += w + 2 + Math.floor(r() * 3);
  }
  return textura(c);
}

/** Marbete rojo: la caja llegó sin pulgadas. */
export function texturaMarbete() {
  const { c, g } = lienzo(256, 128);
  g.fillStyle = "#c2412d";
  g.beginPath();
  g.roundRect(0, 0, 256, 128, 18);
  g.fill();
  const fam = getComputedStyle(document.body).fontFamily || "sans-serif";
  g.fillStyle = "#fff";
  g.font = `800 40px ${fam}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("SIN PULGADAS", 128, 66);
  return textura(c);
}

export interface Carton {
  g: THREE.Group;
  cuerpo: THREE.Mesh;
  etiqueta: THREE.Mesh;
  marbete: THREE.Mesh;
  tam: THREE.Vector3;
}

export interface Materiales {
  lados: THREE.Material[];
  tapa: THREE.Material;
  etiqueta: THREE.Material;
  marbete: THREE.Material;
}

export function materialesCarton(st: Escenario): Materiales {
  const lados = [0, 1, 2, 3].map((i) => st.mat("#ffffff", { map: texturaKraft(i), rugoso: 0.92 }));
  const tapa = st.mat("#ffffff", { map: texturaKraft(0, true), rugoso: 0.85 });
  const etiqueta = new THREE.MeshBasicMaterial({ map: texturaEtiqueta(), toneMapped: false });
  const marbete = new THREE.MeshBasicMaterial({ map: texturaMarbete(), toneMapped: false });
  return { lados, tapa, etiqueta, marbete };
}

const cajaGeo = new Map<string, THREE.BoxGeometry>();

export function carton(m: Materiales, w: number, h: number, d: number, tono = 0): Carton {
  const g = new THREE.Group();
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const lado = m.lados[tono % m.lados.length];
  const cuerpo = new THREE.Mesh(geo, [lado, lado, m.tapa, lado, lado, lado]);
  cuerpo.scale.set(w, h, d);
  cuerpo.position.y = h / 2;
  g.add(cuerpo);
  const etiqueta = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.62), m.etiqueta);
  const ew = Math.min(w * 0.55, 0.42);
  etiqueta.scale.set(ew, ew, 1);
  etiqueta.position.set(0, h * 0.55, d / 2 + 0.004);
  etiqueta.visible = false;
  g.add(etiqueta);
  const marbete = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), m.marbete);
  marbete.scale.set(ew, ew, 1);
  marbete.position.set(0, h * 0.55, d / 2 + 0.006);
  marbete.visible = false;
  g.add(marbete);
  void cajaGeo;
  return { g, cuerpo, etiqueta, marbete, tam: new THREE.Vector3(w, h, d) };
}

/** Cambia el tamaño de una caja ya creada, moviendo etiqueta y marbete con ella. */
export function redimensiona(c: Carton, w: number, h: number, d: number) {
  c.tam.set(w, h, d);
  c.cuerpo.scale.set(w, h, d);
  c.cuerpo.position.y = h / 2;
  const ew = Math.min(w * 0.55, 0.42);
  c.etiqueta.scale.set(ew, ew, 1);
  c.etiqueta.position.set(0, h * 0.55, d / 2 + 0.004);
  c.marbete.scale.set(ew, ew, 1);
  c.marbete.position.set(0, h * 0.55, d / 2 + 0.006);
}

/** Tarima de madera de 4 tablas con tacos. */
export function tarima(st: Escenario, w = 1.6, d = 1.2) {
  const g = new THREE.Group();
  const madera = st.mat("#b88a58", { rugoso: 0.9 });
  const oscura = st.mat("#9a7044", { rugoso: 0.95 });
  const tabla = new THREE.BoxGeometry(w, 0.04, d / 5.5);
  for (let i = 0; i < 5; i++) {
    const t = new THREE.Mesh(tabla, madera);
    t.position.set(0, 0.15, -d / 2 + d / 11 + (i * (d - d / 5.5)) / 4);
    g.add(t);
  }
  const taco = new THREE.BoxGeometry(0.14, 0.1, 0.14);
  [-1, 0, 1].forEach((ix) =>
    [-1, 0, 1].forEach((iz) => {
      const t = new THREE.Mesh(taco, oscura);
      t.position.set((ix * (w - 0.14)) / 2, 0.08, (iz * (d - 0.14)) / 2);
      g.add(t);
    }),
  );
  const base = new THREE.BoxGeometry(w, 0.03, 0.14);
  [-1, 0, 1].forEach((iz) => {
    const t = new THREE.Mesh(base, madera);
    t.position.set(0, 0.015, (iz * (d - 0.14)) / 2);
    g.add(t);
  });
  return g;
}

/** Rótulo que siempre mira a la cámara. */
export function rotuloFlotante(W: number, H: number, ancho: number) {
  const l = lienzoTexto(W, H);
  const mat = new THREE.SpriteMaterial({ map: l.textura, transparent: true, depthTest: false, toneMapped: false });
  const s = new THREE.Sprite(mat);
  s.scale.set(ancho, (ancho * H) / W, 1);
  s.renderOrder = 10;
  return { sprite: s, pinta: l.pinta };
}

/** Cota: una línea fina con topes en los extremos. */
export function cota(color: THREE.ColorRepresentation) {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color, toneMapped: false });
  const linea = new THREE.Mesh(new THREE.BoxGeometry(1, 0.012, 0.012), m);
  const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.08, 0.012), m);
  const t2 = t1.clone();
  g.add(linea, t1, t2);
  const largo = (n: number) => {
    linea.scale.x = Math.max(0.001, n);
    t1.position.x = -n / 2;
    t2.position.x = n / 2;
  };
  largo(1);
  return { g, largo, m };
}
