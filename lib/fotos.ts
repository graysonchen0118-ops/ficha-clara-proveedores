interface Foto {
  id: string;
  alt: string;
  recorte?: string;
}

// Fotos libres de Unsplash, verificadas una por una (200 y recorte revisado en hoja de contacto).
export const FOTOS = {
  tazas: { id: "photo-1627834279031-55924de819b3", alt: "Terracotta clay mugs with carved pattern on a wooden shelf" },
  lampara: { id: "photo-1578678809569-1a8ead9cb802", alt: "Light rattan pendant lamp on a white background" },
  mesa: { id: "photo-1611486212355-d276af4581c0", alt: "Set of wooden nesting side tables on a white background" },
  canasta: { id: "photo-1578678809626-a3741782f0b8", alt: "Woven seagrass basket with handles on white" },
  cojin: { id: "photo-1650742032309-5f0e1c20abf4", alt: "Red and white embroidered cushions with fringe" },
  silla: { id: "photo-1558645574-1b4b00e2c74b", alt: "Two rattan armchairs with white cushions" },
  espejo: { id: "photo-1619378396304-7ef156537d7e", alt: "Round brass mirror framed by dried flowers" },
  macetas: { id: "photo-1620293106076-ad27d651efe3", alt: "Stacked terracotta pots with a flowering plant" },
  jarrones: { id: "photo-1599225073716-57d6508221ca", alt: "Green hand-blown glass demijohn vases on linen" },
  tapete: { id: "photo-1603913996638-c01100417b4a", alt: "Red and white woven kilim rug with plants" },
  tabla: { id: "photo-1587302108992-20648821725d", alt: "Wooden cutting board with handle on white" },
  velas: { id: "photo-1714228499605-367154d9bdb2", alt: "Lit candle in an amber glass jar" },
  mantel: { id: "photo-1698576555942-6cb9d897c93e", alt: "Striped linen tablecloth with a plate of tomatoes" },
  platos: { id: "photo-1534273006427-1686266049b7", alt: "Hand-painted ceramic plates hung on a white wall" },
  olla: { id: "photo-1551905445-85602af27f47", alt: "Copper cooking pans in a kitchen" },
  banco: { id: "photo-1622759660470-63d4369958ba", alt: "Small wooden stool against a white wall" },
  macrame: { id: "photo-1619808799783-db68de98fbe0", alt: "Cream macrame wall hanging on a wooden rod" },
  puf: { id: "photo-1690618299438-cb453b14bab3", alt: "Round brown leather pouf on a concrete floor" },
  manta: { id: "photo-1581096697789-a55cbe728203", alt: "Stack of Andean woven blankets with llama motifs" },
  hamaca: { id: "photo-1576777739643-e73db5bd7441", alt: "Colorful striped hammock between trees" },
  almacen: { id: "photo-1587293852726-70cdb56c2866", alt: "Cardboard cartons on warehouse racks" },
  almacen2: { id: "photo-1709804945989-c8be542e04db", alt: "Warehouse racks full of cartons and pallets" },
  taller: { id: "photo-1745510697761-6b0a091b78a6", alt: "Guatemalan woman weaving on a backstrap loom" },
  tallerBarro: { id: "photo-1609881583302-61548332039c", alt: "Hands shaping a clay pot on a pottery wheel" },
  caja: { id: "photo-1631010231130-5c7828d9a3a7", alt: "Plain kraft shipping box with blank label" },
  prov01: { id: "photo-1543933573-1e0a7578328f", alt: "Smiling woman in her fifties in a floral blouse", recorte: "fit=facearea&facepad=3" },
  prov02: { id: "photo-1627754939597-ba460af0844f", alt: "Man with a grey beard in a brown t-shirt", recorte: "fit=facearea&facepad=3" },
  prov03: { id: "photo-1603559822934-c01e9aa89708", alt: "Smiling bald man with a short beard", recorte: "fit=facearea&facepad=3" },
  prov04: { id: "photo-1560812241-84976e344e2a", alt: "Smiling young woman in a traditional embroidered blouse", recorte: "fit=facearea&facepad=3" },
  prov05: { id: "photo-1556452578-f140ac938de9", alt: "Smiling man with a beard in a yellow shirt", recorte: "fit=facearea&facepad=3" },
  prov06: { id: "photo-1617336995982-be3cad51764e", alt: "Smiling middle-aged woman in a red shirt", recorte: "fit=facearea&facepad=3" },
  prov07: { id: "photo-1780396700817-2ec700591808", alt: "Smiling woman with glasses outdoors", recorte: "fit=facearea&facepad=3" },
  prov08: { id: "photo-1535643302794-19c3804b874b", alt: "Older man in a white cap and white t-shirt", recorte: "fit=facearea&facepad=3" },
  prov09: { id: "photo-1777398567886-09c02d8f563a", alt: "Smiling woman with dark hair in a denim vest", recorte: "fit=facearea&facepad=3" },
  prov10: { id: "photo-1507003211169-0a1dd7228f2d", alt: "Smiling man in a white v-neck t-shirt", recorte: "fit=facearea&facepad=3" },
  prov11: { id: "photo-1758600433721-60ff3153f81a", alt: "Smiling woman with curly hair and glasses", recorte: "fit=facearea&facepad=3" },
  prov12: { id: "photo-1648757766966-43d24bf7a264", alt: "Man in a grey suit and white shirt", recorte: "fit=facearea&facepad=3" },
  prov13: { id: "photo-1544725176-7c40e5a71c5e", alt: "Smiling young woman with dark hair", recorte: "fit=facearea&facepad=3" },
  prov14: { id: "photo-1566759866053-442833810178", alt: "Middle-aged man with short grey hair", recorte: "fit=facearea&facepad=3" },
  equipo01: { id: "photo-1627161683077-e34782c24d81", alt: "Smiling woman in a burgundy cardigan on a white background", recorte: "fit=facearea&facepad=3" },
  equipo02: { id: "photo-1629425733761-caae3b5f2e50", alt: "Smiling man with a beard in a navy zip sweater", recorte: "fit=facearea&facepad=3" },
  equipo03: { id: "photo-1494790108377-be9c29b29330", alt: "Smiling woman in a red top", recorte: "fit=facearea&facepad=3" },
  equipo04: { id: "photo-1595211877493-41a4e5f236b3", alt: "Smiling man with glasses in a black sweater", recorte: "fit=facearea&facepad=3" },
  equipo05: { id: "photo-1781888681811-332968760c2a", alt: "Smiling woman in a white blazer", recorte: "fit=facearea&facepad=3" },
  equipo06: { id: "photo-1500648767791-00dcc994a43e", alt: "Man in a grey sweater on a blue background", recorte: "fit=facearea&facepad=3" },
} satisfies Record<string, Foto>;

export type ClaveFoto = keyof typeof FOTOS;

export function urlFoto(k: ClaveFoto, w: number, h: number) {
  const f: Foto = FOTOS[k];
  const recorte = f.recorte ?? "fit=crop&crop=entropy";
  return `https://images.unsplash.com/${f.id}?w=${w}&h=${h}&${recorte}&q=78&auto=format`;
}
