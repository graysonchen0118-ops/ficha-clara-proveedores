"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { amortigua, color, monta, sombra } from "./kit";
import { caja } from "./piezas";
import { carton, materialesCarton, rotuloFlotante, tarima, type Carton } from "./carton";
import type { DondeRegla } from "@/lib/tipos";
import type { Evento } from "@/lib/store";

// Cuatro entradas llegan a una misma cinta. El arco es la regla de medidas: si vive en la tabla,
// está sobre la cinta común y toda caja sale con su etiqueta. Si vive solo en el formulario,
// el arco se muda al carril del formulario y las cajas de Excel, correo y portal llegan sin pulgadas.

const CARRILES = [
  { nombre: "Formulario", z: -1.65 },
  { nombre: "Excel", z: -0.55 },
  { nombre: "Correo (flujo)", z: 0.55 },
  { nombre: "Portal", z: 1.65 },
];
const X0 = -4.7;
const X1 = -1.3;
const XC = -0.2;
const XF = 4.0;

function posicion(carril: number, x: number, out: THREE.Vector3) {
  const z0 = CARRILES[carril].z;
  if (x <= X1) return out.set(x, 0.3, z0);
  if (x <= XC) {
    const k = (x - X1) / (XC - X1);
    const s = k * k * (3 - 2 * k);
    return out.set(x, 0.3, z0 * (1 - s));
  }
  return out.set(x, 0.3, 0);
}

interface Viaje {
  c: Carton;
  carril: number;
  x: number;
  activo: boolean;
  etiquetada: boolean;
  fin: number;
}

export default function EntradasEscena({ donde, evento }: { donde: DondeRegla; evento: Evento }) {
  const ref = useRef<HTMLDivElement>(null);
  const vivo = useRef({ donde, evento });
  vivo.current = { donde, evento };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const st = monta(el, { entorno: 0.55, exposicion: 1.06 });
    if (!st) return;
    const { scene } = st;
    const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
    scene.add(new THREE.HemisphereLight(0xfffaf0, 0x8aa0a8, 1.3));
    const sol = new THREE.DirectionalLight(0xfff1dc, 1.45);
    sol.position.set(-3, 8, 5);
    scene.add(sol);
    const mats = materialesCarton(st);

    const piso = caja(st, [12.4, 0.16, 5.9], [-0.45, -0.08, 0], st.mat("#ebe7df", { rugoso: 0.95 }), 0.05);
    scene.add(piso);
    const sp = sombra(12, 7, 0.28);
    sp.position.y = -0.22;
    scene.add(sp);

    // Cintas: cuatro carriles, una curva de unión y la cinta común.
    const cintaMat = st.mat("#33464e", { rugoso: 0.6 });
    const bordeMat = st.mat("#9aa9ae", { rugoso: 0.4, metal: 0.5 });
    CARRILES.forEach((c) => {
      const b = caja(st, [X1 - X0 + 0.3, 0.1, 0.62], [(X0 + X1) / 2 - 0.15, 0.2, c.z], cintaMat, 0.02);
      scene.add(b);
      [-0.33, 0.33].forEach((dz) => scene.add(caja(st, [X1 - X0 + 0.3, 0.06, 0.04], [(X0 + X1) / 2 - 0.15, 0.27, c.z + dz], bordeMat, 0)));
      const pata = st.mat("#5b6b70", { rugoso: 0.6 });
      [X0 + 0.2, X1 - 0.3].forEach((x) => scene.add(caja(st, [0.06, 0.18, 0.5], [x, 0.07, c.z], pata, 0)));
    });
    // Tramo de unión, hecho de segmentos cortos.
    for (let i = 0; i < 4; i++) {
      for (let s = 0; s < 6; s++) {
        const xa = X1 + ((XC - X1) * s) / 6;
        const xb = X1 + ((XC - X1) * (s + 1)) / 6;
        const pa = posicion(i, xa + 0.001, new THREE.Vector3());
        const pb = posicion(i, xb, new THREE.Vector3());
        const largo = pa.distanceTo(pb) + 0.06;
        const seg = caja(st, [largo, 0.1, 0.62], [(pa.x + pb.x) / 2, 0.2, (pa.z + pb.z) / 2], cintaMat, 0);
        seg.rotation.y = -Math.atan2(pb.z - pa.z, pb.x - pa.x);
        scene.add(seg);
      }
    }
    scene.add(caja(st, [XF - XC + 0.4, 0.1, 0.72], [(XC + XF) / 2, 0.2, 0], cintaMat, 0.02));
    [-0.38, 0.38].forEach((dz) => scene.add(caja(st, [XF - XC + 0.4, 0.06, 0.04], [(XC + XF) / 2, 0.27, dz], bordeMat, 0)));

    // Rótulos de cada entrada.
    CARRILES.forEach((c) => {
      const r = rotuloFlotante(420, 110, 1.9);
      r.pinta({ titulo: c.nombre, fondo: "rgba(255,255,255,0.96)", tinta: "#12303b", punto: "#d9822b", alinea: "left" });
      r.sprite.position.set(X0 - 1.05, 0.45, c.z);
      scene.add(r.sprite);
    });

    // Destino: tarima del equipo en Estados Unidos.
    const t = tarima(st, 1.3, 1.1);
    t.position.set(XF + 0.75, 0.03, 0);
    scene.add(t);
    const rDest = rotuloFlotante(440, 110, 2.5);
    rDest.pinta({ titulo: "Equipo en Estados Unidos", fondo: "rgba(18,48,59,0.92)", tinta: "#ffffff", punto: "#7fd1a8", alinea: "left" });
    rDest.sprite.position.set(XF + 0.75, 1.25, 0);
    scene.add(rDest.sprite);

    // El arco de la regla.
    const acento = color("--acento", "#1f6f8b");
    const arco = new THREE.Group();
    const aMat = st.mat(acento, { rugoso: 0.35, metal: 0.3, barniz: 0.6 });
    const luz = new THREE.MeshBasicMaterial({ color: "#7fd1a8", transparent: true, opacity: 0.55, toneMapped: false });
    [-0.5, 0.5].forEach((z) => arco.add(caja(st, [0.12, 1.1, 0.12], [0, 0.55, z], aMat, 0.03)));
    arco.add(caja(st, [0.16, 0.14, 1.14], [0, 1.12, 0], aMat, 0.03));
    const haz = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.85), luz);
    haz.rotation.y = Math.PI / 2;
    haz.position.y = 0.62;
    arco.add(haz);
    const rArco = rotuloFlotante(440, 130, 2.0);
    rArco.sprite.position.set(0, 1.75, 0);
    arco.add(rArco.sprite);
    scene.add(arco);
    let dondeVisto: DondeRegla | "" = "";
    const pintaArco = (d: DondeRegla) =>
      rArco.pinta({ titulo: "Regla de medidas", sub: d === "tabla" ? "en la tabla" : "solo en el formulario", fondo: "rgba(255,255,255,0.97)", tinta: "#12303b", tinta2: d === "tabla" ? "#1f8a5b" : "#b4561d", punto: d === "tabla" ? "#1f8a5b" : "#d9822b" });
    const GATE_TABLA = new THREE.Vector3(0.9, 0.2, 0);
    const GATE_FORM = new THREE.Vector3(-2.9, 0.2, CARRILES[0].z);
    const ag = new THREE.Vector3().copy(vivo.current.donde === "tabla" ? GATE_TABLA : GATE_FORM);
    arco.position.copy(ag);
    const arcoX = () => (vivo.current.donde === "tabla" ? GATE_TABLA.x : GATE_FORM.x);

    // Cajas en viaje.
    const viajes: Viaje[] = Array.from({ length: 26 }, (_, i) => {
      const c = carton(mats, 0.58, 0.42, 0.5, i);
      c.g.visible = false;
      scene.add(c.g);
      return { c, carril: 0, x: X0, activo: false, etiquetada: false, fin: 0 };
    });
    const cola: number[] = [];
    const lanza = (carril: number) => {
      cola.push(carril);
    };
    let reloj = 0;
    let ambiente = 0.8;
    let ultimoEvento = vivo.current.evento.n;

    const tmp = new THREE.Vector3();
    let px = 0;
    const alMover = (ev: PointerEvent) => {
      const r = el.getBoundingClientRect();
      px = ((ev.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
    };
    el.addEventListener("pointermove", alMover);
    const ajusta = (W: number, H: number) => {
      cam.aspect = W / H;
      cam.updateProjectionMatrix();
    };
    ajusta(st.medida().w, st.medida().h);
    st.alCambiar(ajusta);
    let ang = 0;

    st.bucle((dt, tt) => {
      const { donde: d, evento: ev } = vivo.current;
      if (d !== dondeVisto) {
        dondeVisto = d;
        pintaArco(d);
      }
      const destino = d === "tabla" ? GATE_TABLA : GATE_FORM;
      ag.x = amortigua(ag.x, destino.x, 3.2, dt);
      ag.z = amortigua(ag.z, destino.z, 3.2, dt);
      arco.position.copy(ag);
      luz.opacity = 0.35 + Math.sin(tt * 3) * 0.12;

      if (ev.n !== ultimoEvento) {
        ultimoEvento = ev.n;
        if (ev.tipo === "importa") for (let i = 0; i < Math.min(14, ev.cuantas ?? 8); i++) lanza(1);
        else if (ev.tipo === "correo") lanza(2);
        else if (ev.tipo === "crea") lanza(0);
      }
      // Salida desde la cola, separadas para que no se encimen.
      reloj += dt;
      ambiente -= dt;
      if (ambiente <= 0 && !st.reduce) {
        ambiente = 1.25;
        if (cola.length < 3) lanza([0, 3, 2, 3, 0][Math.floor(tt) % 5]);
      }
      if (cola.length && reloj > 0.55) {
        const libre = viajes.find((v) => !v.activo);
        const carril = cola[0];
        const ocupado = viajes.some((v) => v.activo && v.carril === carril && v.x < X0 + 0.75);
        if (libre && !ocupado) {
          cola.shift();
          reloj = 0;
          libre.activo = true;
          libre.carril = carril;
          libre.x = X0;
          libre.etiquetada = false;
          libre.fin = 0;
          libre.c.g.visible = true;
          libre.c.etiqueta.visible = false;
          libre.c.marbete.visible = false;
          libre.c.g.scale.setScalar(0.001);
        }
      }
      const gx = arcoX();
      viajes.forEach((v) => {
        if (!v.activo) return;
        const antes = v.x;
        const enUnion = v.x > X1 && v.x < XC;
        // En la cinta común las cajas guardan distancia con la de adelante.
        let vel = 1.05;
        if (v.x > XC - 0.2) {
          const adelante = viajes.filter((o) => o !== v && o.activo && o.x > v.x && o.x - v.x < 0.62).length;
          if (adelante) vel = 0.35;
        } else if (enUnion) {
          const choque = viajes.some((o) => o !== v && o.activo && o.x > v.x && o.x - v.x < 0.6 && Math.abs(posicion(o.carril, o.x, tmp).z - posicion(v.carril, v.x, new THREE.Vector3()).z) < 0.5);
          if (choque) vel = 0.25;
        }
        v.x = Math.min(XF + 0.6, v.x + dt * vel * (st.reduce ? 0.6 : 1));
        // Pasa bajo el arco: sale con etiqueta.
        const enCarrilDelArco = d === "tabla" ? v.x > XC : v.carril === 0;
        if (!v.etiquetada && enCarrilDelArco && antes < gx && v.x >= gx) {
          v.etiquetada = true;
          v.c.etiqueta.visible = true;
          v.c.marbete.visible = false;
        }
        posicion(v.carril, v.x, v.c.g.position);
        v.c.g.position.y = 0.25;
        const entrada = Math.min(1, (v.x - X0) * 3.2);
        if (v.x >= XF) {
          if (!v.etiquetada) v.c.marbete.visible = true;
          v.fin += dt;
          v.c.g.position.x = XF + 0.35 + Math.min(0.35, v.fin * 0.8);
          v.c.g.position.y = 0.25 - Math.min(0.06, v.fin * 0.1);
          const s = Math.max(0.001, 1 - Math.max(0, v.fin - 1.1) * 2.2);
          v.c.g.scale.setScalar(s);
          if (s <= 0.002) {
            v.activo = false;
            v.c.g.visible = false;
          }
        } else {
          v.c.g.scale.setScalar(Math.max(0.001, entrada));
          if (v.x > XC - 0.3 && !v.etiquetada && d === "formulario") v.c.marbete.visible = true;
        }
      });

      ang = amortigua(ang, 0.78 + px * 0.14, 2.5, dt);
      const ancho = st.medida().w / Math.max(1, st.medida().h);
      const R = ancho >= 2 ? 11.2 : ancho >= 1.5 ? 12.6 : ancho >= 1.1 ? 15 : 19;
      const cx = ancho < 1.1 ? -0.7 : 0.5;
      cam.position.set(cx - Math.cos(ang) * R, R * 0.68, 0.25 + Math.sin(ang) * R);
      cam.lookAt(cx, -0.35, 0.25);
      st.renderer.render(scene, cam);
    });

    return () => {
      el.removeEventListener("pointermove", alMover);
      st.libera();
    };
  }, []);

  return <div ref={ref} className="lienzo" aria-hidden="true" />;
}
