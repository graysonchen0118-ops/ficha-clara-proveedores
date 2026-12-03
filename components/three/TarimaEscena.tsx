"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { amortigua, monta, sombra } from "./kit";
import { caja } from "./piezas";
import { carton, materialesCarton, rotuloFlotante, tarima, type Carton } from "./carton";
import type { Evento } from "@/lib/store";

// Mesa de revisión y tarima de aprobadas. Aprobar en Compras le pone a la caja el sello azul;
// aprobar en Calidad la lleva en arco hasta la tarima; devolverla la saca por la izquierda con marbete.

export default function TarimaEscena({ evento }: { evento: Evento }) {
  const ref = useRef<HTMLDivElement>(null);
  const vivo = useRef({ evento });
  vivo.current = { evento };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const st = monta(el, { entorno: 0.55 });
    if (!st) return;
    const { scene } = st;
    const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
    scene.add(new THREE.HemisphereLight(0xfffaf0, 0x93a6ad, 1.3));
    const sol = new THREE.DirectionalLight(0xfff1dc, 1.5);
    sol.position.set(2, 7, 5);
    scene.add(sol);
    const mats = materialesCarton(st);

    scene.add(caja(st, [6, 0.14, 3.2], [0.3, -0.07, 0], st.mat("#ebe7df", { rugoso: 0.95 }), 0.05));
    const sp = sombra(7, 4, 0.25);
    sp.position.y = -0.2;
    scene.add(sp);

    // Mesa de revisión.
    const mesa = new THREE.Group();
    mesa.position.set(-1.4, 0, 0);
    const tapa = st.mat("#d8dcd8", { rugoso: 0.6 });
    const pata = st.mat("#46585f", { rugoso: 0.5, metal: 0.4 });
    mesa.add(caja(st, [1.5, 0.06, 1.0], [0, 0.62, 0], tapa, 0.02));
    [-0.68, 0.68].forEach((x) => [-0.42, 0.42].forEach((z) => mesa.add(caja(st, [0.05, 0.6, 0.05], [x, 0.3, z], pata, 0))));
    scene.add(mesa);
    const rMesa = rotuloFlotante(360, 100, 1.45);
    rMesa.pinta({ titulo: "En revisión", fondo: "rgba(255,255,255,0.95)", tinta: "#12303b", punto: "#d9822b", alinea: "left" });
    rMesa.sprite.position.set(-1.4, 1.75, 0);
    scene.add(rMesa.sprite);

    // Tarima.
    const t = tarima(st, 1.5, 1.15);
    t.position.set(1.5, 0, 0);
    scene.add(t);
    const rT = rotuloFlotante(360, 100, 1.45);
    rT.pinta({ titulo: "Aprobadas", fondo: "rgba(18,48,59,0.92)", tinta: "#ffffff", punto: "#7fd1a8", alinea: "left" });
    rT.sprite.position.set(1.5, 2.05, 0);
    scene.add(rT.sprite);

    const sello = new THREE.MeshBasicMaterial({ color: "#2f6fb0", toneMapped: false });
    const slot = (i: number) => {
      const capa = Math.floor(i / 4);
      const k = i % 4;
      return new THREE.Vector3(1.5 + (k % 2 ? 0.36 : -0.36), 0.17 + capa * 0.44 + 0.0, k < 2 ? -0.27 : 0.27);
    };
    const pila: Carton[] = [];
    const MAX = 12;
    const pon = (i: number) => {
      const c = carton(mats, 0.68, 0.42, 0.5, i);
      c.etiqueta.visible = true;
      c.g.position.copy(slot(i));
      scene.add(c.g);
      pila.push(c);
    };
    const inicial = Math.min(6, MAX);
    for (let i = 0; i < inicial; i++) pon(i);

    // Caja en la mesa.
    const nueva = () => {
      const c = carton(mats, 0.68, 0.42, 0.5, pila.length + 3);
      c.g.position.set(-1.4, 0.65, 0);
      c.g.scale.setScalar(0.001);
      scene.add(c.g);
      const est = new THREE.Mesh(new THREE.CircleGeometry(0.09, 20), sello);
      est.position.set(0.22, 0.24, 0.252);
      est.visible = false;
      c.g.add(est);
      return { c, est, fase: "entra" as "entra" | "quieta" | "vuela" | "sale", k: 0, desde: new THREE.Vector3(), hacia: new THREE.Vector3() };
    };
    let actual = nueva();
    const saliendo: { c: Carton; k: number; modo: "vuela" | "sale"; desde: THREE.Vector3; hacia: THREE.Vector3 }[] = [];
    let ultimo = vivo.current.evento.n;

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
      const ev = vivo.current.evento;
      if (ev.n !== ultimo) {
        ultimo = ev.n;
        if (ev.tipo === "avanza") {
          actual.est.visible = true;
          actual.c.g.position.y = 0.85;
        } else if (ev.tipo === "aprobada") {
          const i = pila.length;
          const hacia = i < MAX ? slot(i) : slot(MAX - 1).add(new THREE.Vector3(0, 0.44, 0));
          saliendo.push({ c: actual.c, k: 0, modo: "vuela", desde: actual.c.g.position.clone(), hacia });
          if (i < MAX) pila.push(actual.c);
          actual = nueva();
        } else if (ev.tipo === "observada") {
          actual.c.marbete.visible = true;
          saliendo.push({ c: actual.c, k: 0, modo: "sale", desde: actual.c.g.position.clone(), hacia: new THREE.Vector3(-3.6, 0.65, 0) });
          actual = nueva();
        }
      }
      // Entrada de la caja nueva sobre la mesa.
      const s = amortigua(actual.c.g.scale.x, 1, 5, dt);
      actual.c.g.scale.setScalar(Math.max(0.001, s));
      actual.c.g.position.y = amortigua(actual.c.g.position.y, 0.65, 6, dt);
      actual.c.g.rotation.y = st.reduce ? 0 : Math.sin(tt * 0.6) * 0.05;

      for (let i = saliendo.length - 1; i >= 0; i--) {
        const m = saliendo[i];
        m.k = Math.min(1, m.k + dt * (m.modo === "vuela" ? 1.1 : 0.9));
        const e = m.k * m.k * (3 - 2 * m.k);
        m.c.g.position.lerpVectors(m.desde, m.hacia, e);
        if (m.modo === "vuela") {
          m.c.g.position.y += Math.sin(e * Math.PI) * 0.9;
          m.c.g.rotation.y = (1 - e) * 0.6;
        } else {
          m.c.g.scale.setScalar(Math.max(0.001, 1 - Math.max(0, e - 0.6) * 2.5));
        }
        if (m.k >= 1) {
          if (m.modo === "sale") {
            scene.remove(m.c.g);
          } else if (!pila.includes(m.c)) scene.remove(m.c.g);
          saliendo.splice(i, 1);
        }
      }

      ang = amortigua(ang, px * 0.22 + (st.reduce ? 0 : Math.sin(tt * 0.2) * 0.06), 2.5, dt);
      const lejos = st.medida().w / Math.max(1, st.medida().h) < 1.3 ? 9.2 : 7.2;
      cam.position.set(Math.sin(ang) * lejos + 0.1, lejos * 0.5, Math.cos(ang) * lejos);
      cam.lookAt(0.1, 0.7, 0);
      st.renderer.render(scene, cam);
    });

    return () => {
      el.removeEventListener("pointermove", alMover);
      st.libera();
    };
  }, []);

  return <div ref={ref} className="lienzo" aria-hidden="true" />;
}
