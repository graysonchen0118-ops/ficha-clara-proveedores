"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { amortigua, color, monta, sombra } from "./kit";
import { caja } from "./piezas";
import { carton, cota, materialesCarton, rotuloFlotante, tarima, texturaEtiqueta } from "./carton";

// Portada: una esquina del almacén en Estados Unidos. Estanterías con cajas de proveedores,
// una tarima lista para despacho y, al frente, la caja que se está midiendo, con sus cotas
// en centímetros y en pulgadas. La cámara sigue al puntero y viaja con el desplazamiento.

export default function AlmacenEscena() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const st = monta(el, { entorno: 0.55, exposicion: 1.08 });
    if (!st) return;
    const { scene } = st;
    const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
    scene.fog = new THREE.Fog(new THREE.Color("#0f2a36"), 11, 22);
    scene.add(new THREE.HemisphereLight(0xfff4e6, 0x3a5866, 1.25));
    const sol = new THREE.DirectionalLight(0xfff1dc, 1.7);
    sol.position.set(4, 7, 5);
    scene.add(sol);

    const mundo = new THREE.Group();
    scene.add(mundo);
    const mats = materialesCarton(st);

    // Losa del piso, flotando.
    const piso = caja(st, [9.5, 0.22, 6], [0, -0.11, 0], st.mat("#e7e1d6", { rugoso: 0.95 }), 0.06);
    mundo.add(piso);
    const linea = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 0.07).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#e0b341" }));
    linea.position.set(0, 0.002, 1.25);
    mundo.add(linea);
    const sp = sombra(11, 7.5, 0.35);
    sp.position.y = -0.3;
    mundo.add(sp);

    // Estanterías.
    const metal = st.mat(color("--tinta", "#17313c"), { rugoso: 0.5, metal: 0.5 });
    const viga = st.mat("#d9822b", { rugoso: 0.45, metal: 0.3 });
    const estante = (x: number, z: number, ancho: number, tono0: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const alto = 3.1;
      [-ancho / 2, ancho / 2].forEach((px) =>
        [-0.45, 0.45].forEach((pz) => {
          const p = new THREE.Mesh(new THREE.BoxGeometry(0.07, alto, 0.07), metal);
          p.position.set(px, alto / 2, pz);
          g.add(p);
        }),
      );
      [0.08, 1.08, 2.08].forEach((y, nivel) => {
        [-0.45, 0.45].forEach((pz) => {
          const b = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.1, 0.06), viga);
          b.position.set(0, y + 0.05, pz);
          g.add(b);
        });
        const base = new THREE.Mesh(new THREE.BoxGeometry(ancho - 0.05, 0.03, 0.9), st.mat("#cfd5d6", { rugoso: 0.8 }));
        base.position.set(0, y + 0.11, 0);
        g.add(base);
        let cx = -ancho / 2 + 0.12;
        let i = 0;
        while (cx < ancho / 2 - 0.4) {
          const w = 0.42 + ((i * 37 + nivel * 11 + tono0) % 5) * 0.08;
          const h = 0.38 + ((i * 17 + nivel * 7) % 4) * 0.1;
          const d = 0.6 + ((i * 13) % 3) * 0.08;
          if (cx + w > ancho / 2 - 0.08) break;
          const c = carton(mats, w, h, d, i + nivel + tono0);
          c.g.position.set(cx + w / 2, y + 0.125, 0.02);
          c.etiqueta.visible = (i + nivel) % 2 === 0;
          g.add(c.g);
          cx += w + 0.06;
          i++;
        }
      });
      return g;
    };
    mundo.add(estante(-2.3, -1.8, 3.3, 0));
    mundo.add(estante(1.4, -1.8, 3.3, 2));

    // Tarima lista para despacho.
    const t = tarima(st, 1.5, 1.15);
    t.position.set(3.9, 0, 0.35);
    t.rotation.y = -0.3;
    mundo.add(t);
    [
      [-0.36, 0, -0.27],
      [0.36, 0, -0.27],
      [-0.36, 0, 0.27],
      [0.36, 0, 0.27],
      [0, 0.52, 0],
    ].forEach(([x, y, z], i) => {
      const c = carton(mats, 0.7, 0.5, 0.52, i);
      c.g.position.set(x, 0.17 + y, z);
      c.etiqueta.visible = true;
      t.add(c.g);
    });

    // La caja que se mide: 60 x 40 x 35 cm.
    const ESC = 1 / 42;
    const L = 60 * ESC;
    const H = 35 * ESC;
    const D = 40 * ESC;
    const medida = carton(mats, L, H, D, 1);
    medida.g.position.set(1.6, 0, 1.15);
    medida.g.rotation.y = -0.42;
    const et = new THREE.MeshBasicMaterial({ map: texturaEtiqueta(["60 x 40 x 35 cm", "23.6 x 15.7 x 13.8 in"]), toneMapped: false });
    medida.etiqueta.material = et;
    medida.etiqueta.scale.set(0.62, 0.62, 1);
    medida.etiqueta.position.set(0, H * 0.52, D / 2 + 0.004);
    medida.etiqueta.visible = true;
    mundo.add(medida.g);
    const ss = sombra(L * 1.8, D * 2, 0.45);
    ss.position.set(0, 0.004, 0);
    medida.g.add(ss);

    const acento = color("--acento", "#1f6f8b");
    const cotas = [
      { c: cota("#f4c27a"), cm: 60, inch: "23.62", pos: new THREE.Vector3(0, -0.0, D / 2 + 0.22), rot: new THREE.Euler(0, 0, 0), largo: L, rp: new THREE.Vector3(0, 0.08, D / 2 + 0.42) },
      { c: cota("#f4c27a"), cm: 40, inch: "15.75", pos: new THREE.Vector3(L / 2 + 0.22, 0, 0), rot: new THREE.Euler(0, Math.PI / 2, 0), largo: D, rp: new THREE.Vector3(L / 2 + 0.5, 0.08, 0) },
      { c: cota("#f4c27a"), cm: 35, inch: "13.78", pos: new THREE.Vector3(-L / 2 - 0.18, H / 2, D / 2), rot: new THREE.Euler(0, 0, Math.PI / 2), largo: H, rp: new THREE.Vector3(-L / 2 - 0.55, H / 2, D / 2) },
    ];
    const rotulos = cotas.map((k) => {
      k.c.largo(k.largo);
      k.c.g.position.copy(k.pos);
      k.c.g.rotation.copy(k.rot);
      medida.g.add(k.c.g);
      const r = rotuloFlotante(360, 132, 1.18);
      r.sprite.position.copy(k.rp);
      medida.g.add(r.sprite);
      return r;
    });
    let modoIn = false;
    const pintaRotulos = () =>
      rotulos.forEach((r, i) => {
        const k = cotas[i];
        r.pinta(
          modoIn
            ? { titulo: `${k.inch} in`, sub: `${k.cm} cm`, fondo: "rgba(255,255,255,0.96)", tinta: "#12303b", tinta2: "#5d7480", punto: acento }
            : { titulo: `${k.cm} cm`, sub: `${k.inch} in`, fondo: "rgba(255,255,255,0.96)", tinta: "#12303b", tinta2: "#5d7480", punto: "#d9822b" },
        );
      });
    pintaRotulos();

    // Cajas que llegan por el pasillo, para que el almacén se sienta vivo.
    const pasillo = [0, 1, 2].map((i) => {
      const c = carton(mats, 0.5, 0.36, 0.42, i + 2);
      c.etiqueta.visible = true;
      mundo.add(c.g);
      return { c, s: i / 3 };
    });

    let px = 0;
    let py = 0;
    const alMover = (ev: PointerEvent) => {
      px = (ev.clientX / window.innerWidth) * 2 - 1;
      py = (ev.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", alMover, { passive: true });
    let sy = 0;
    const alDesplazar = () => {
      sy = Math.min(1, window.scrollY / Math.max(1, el.clientHeight));
    };
    window.addEventListener("scroll", alDesplazar, { passive: true });

    const ajusta = (w: number, h: number) => {
      cam.aspect = w / h;
      if (w > 900) cam.setViewOffset(w, h, -w * 0.23, 0, w, h);
      else cam.clearViewOffset();
      cam.updateProjectionMatrix();
    };
    ajusta(st.medida().w, st.medida().h);
    st.alCambiar(ajusta);

    let ang = 0;
    let rx = 0;
    let ry = 0;
    let cambio = 0;
    st.bucle((dt, tt) => {
      const mov = st.reduce ? 0 : 1;
      ang = amortigua(ang, Math.sin(tt * 0.18) * 0.1 * mov + px * 0.16, 2.2, dt);
      rx = amortigua(rx, py * 0.05, 2.2, dt);
      ry = amortigua(ry, sy, 3, dt);
      const radio = (st.chico ? 11.2 : 9.4) - ry * 1.4;
      cam.position.set(Math.sin(ang + 0.32) * radio, 4.3 - ry * 1.3 + rx * 2, Math.cos(ang + 0.32) * radio);
      cam.lookAt(0.2, 0.9 - ry * 0.4, 0);
      cambio += dt;
      if (cambio > 3.2 && mov) {
        cambio = 0;
        modoIn = !modoIn;
        pintaRotulos();
      }
      pasillo.forEach((p) => {
        p.s = (p.s + dt * 0.06 * mov) % 1;
        const x = -4.4 + p.s * 8.8;
        p.c.g.position.set(x, 0, 2.15);
        const borde = Math.min(1, p.s * 10, (1 - p.s) * 10);
        p.c.g.scale.setScalar(Math.max(0.001, borde));
      });
      medida.g.position.y = Math.sin(tt * 1.2) * 0.015 * mov;
      st.renderer.render(scene, cam);
    });

    return () => {
      window.removeEventListener("pointermove", alMover);
      window.removeEventListener("scroll", alDesplazar);
      st.libera();
    };
  }, []);

  return <div ref={ref} className="lienzo" aria-hidden="true" />;
}
