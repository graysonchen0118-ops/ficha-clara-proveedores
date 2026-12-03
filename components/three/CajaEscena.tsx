"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { amortigua, color, distancia, monta, sombra } from "./kit";
import { caja } from "./piezas";
import { carton, cota, materialesCarton, redimensiona, rotuloFlotante } from "./carton";

// La caja de la ficha, a escala. Al escribir una medida, la caja crece o se achica con
// amortiguación y cada cota muestra centímetros y pulgadas. Una medida vacía queda en rojo.

export interface CajaProps {
  cm: { largo: number | null; ancho: number | null; alto: number | null };
  etiquetada?: boolean;
}

const fmt = (n: number) => (Math.round(n * 100) / 100).toFixed(2);

export default function CajaEscena({ cm, etiquetada = true }: CajaProps) {
  const ref = useRef<HTMLDivElement>(null);
  const vivo = useRef({ cm, etiquetada });
  vivo.current = { cm, etiquetada };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const st = monta(el, { entorno: 0.6, exposicion: 1.05 });
    if (!st) return;
    const { scene } = st;
    const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb8c4c8, 1.35));
    const sol = new THREE.DirectionalLight(0xfff3e2, 1.5);
    sol.position.set(3, 6, 4);
    scene.add(sol);
    const mats = materialesCarton(st);

    const base = caja(st, [3.2, 0.08, 2.4], [0, -0.04, 0], st.mat("#eef0ec", { rugoso: 0.9 }), 0.04);
    scene.add(base);
    const c = carton(mats, 1, 1, 1, 1);
    scene.add(c.g);
    const sb = sombra(2, 1.6, 0.4);
    sb.position.y = 0.003;
    scene.add(sb);

    const cAcento = "#d9822b";
    const ejes = (["largo", "ancho", "alto"] as const).map((k) => {
      const cc = cota(cAcento);
      scene.add(cc.g);
      const r = rotuloFlotante(380, 140, 0.78);
      scene.add(r.sprite);
      return { k, cc, r, firma: "" };
    });
    const acento = color("--acento", "#1f6f8b");

    let w = 1;
    let h = 1;
    let d = 1;
    let ang = -0.5;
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

    st.bucle((dt, t) => {
      const v = vivo.current.cm;
      const mayor = Math.max(v.largo ?? 0, v.ancho ?? 0, v.alto ?? 0, 30);
      const esc = 1.5 / mayor;
      const objetivo = (n: number | null) => (n != null && n > 0 ? n * esc : 0.35);
      w = amortigua(w, objetivo(v.largo), 6, dt);
      d = amortigua(d, objetivo(v.ancho), 6, dt);
      h = amortigua(h, objetivo(v.alto), 6, dt);
      redimensiona(c, w, h, d);
      c.etiqueta.visible = vivo.current.etiquetada;
      c.marbete.visible = !vivo.current.etiquetada;
      sb.scale.set(Math.max(0.4, w), 1, Math.max(0.4, d));
      ejes.forEach((e) => {
        const val = v[e.k];
        const falta = val == null || val <= 0;
        if (e.k === "largo") {
          e.cc.largo(w);
          e.cc.g.position.set(0, 0.01, d / 2 + 0.18);
          e.cc.g.rotation.set(0, 0, 0);
          e.r.sprite.position.set(0, 0.06, d / 2 + 0.42);
        } else if (e.k === "ancho") {
          e.cc.largo(d);
          e.cc.g.position.set(w / 2 + 0.18, 0.01, 0);
          e.cc.g.rotation.set(0, Math.PI / 2, 0);
          e.r.sprite.position.set(w / 2 + 0.5, 0.06, 0);
        } else {
          e.cc.largo(h);
          e.cc.g.position.set(-w / 2 - 0.16, h / 2, d / 2);
          e.cc.g.rotation.set(0, 0, Math.PI / 2);
          e.r.sprite.position.set(-w / 2 - 0.5, h / 2, d / 2);
        }
        e.cc.m.color.set(falta ? "#c2412d" : cAcento);
        const firma = `${e.k}:${val}`;
        if (firma !== e.firma) {
          e.firma = firma;
          const nombre = e.k === "largo" ? "Largo" : e.k === "ancho" ? "Ancho" : "Alto";
          e.r.pinta(
            falta
              ? { titulo: `${nombre}: falta`, sub: "sin medida", fondo: "rgba(255,240,236,0.97)", tinta: "#a3311f", tinta2: "#a3311f", punto: "#c2412d" }
              : { titulo: `${fmt(val / 2.54)} in`, sub: `${nombre} ${fmt(val)} cm`, fondo: "rgba(255,255,255,0.97)", tinta: "#12303b", tinta2: "#5d7480", punto: acento },
          );
        }
      });
      ang = amortigua(ang, -0.55 + px * 0.35 + (st.reduce ? 0 : Math.sin(t * 0.4) * 0.06), 3, dt);
      const dist = distancia(cam, 2.9, 2.0);
      cam.position.set(Math.sin(ang) * dist, dist * 0.55, Math.cos(ang) * dist);
      cam.lookAt(0, 0.45, 0);
      st.renderer.render(scene, cam);
    });

    return () => {
      el.removeEventListener("pointermove", alMover);
      st.libera();
    };
  }, []);

  return <div ref={ref} className="lienzo" aria-hidden="true" />;
}
