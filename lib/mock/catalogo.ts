import type { Categoria, Persona, Proveedor, Unidad } from "../tipos";

export interface TipoProducto {
  k: string;
  nombre: string;
  categoria: Categoria;
  material: string;
  /** Caja de empaque en centímetros. */
  caja: [number, number, number];
  pesoKg: number;
  unidadesCaja: number;
  fob: number;
  hts: string;
  variantes: string[];
  abrev: string;
}

export const TIPOS: TipoProducto[] = [
  { k: "tazas", nombre: "Juego de 4 tazas de barro", categoria: "Cocina", material: "Barro vidriado", caja: [32, 24, 14], pesoKg: 2.6, unidadesCaja: 6, fob: 14.5, hts: "6912.00.4810", variantes: ["arena", "verde olivo", "azul cobalto", "terracota"], abrev: "TAZ" },
  { k: "platos", nombre: "Plato llano de cerámica", categoria: "Cocina", material: "Cerámica de paleteado", caja: [30, 30, 20], pesoKg: 6.1, unidadesCaja: 12, fob: 4.8, hts: "6912.00.4400", variantes: ["27 cm", "21 cm", "hueso", "negro mate"], abrev: "PLA" },
  { k: "olla", nombre: "Olla de cobre martillado", categoria: "Cocina", material: "Cobre", caja: [34, 34, 22], pesoKg: 3.1, unidadesCaja: 2, fob: 38, hts: "7418.10.0090", variantes: ["3 litros", "5 litros", "con tapa"], abrev: "OLL" },
  { k: "tabla", nombre: "Tabla de cortar de madera", categoria: "Cocina", material: "Madera de parota", caja: [46, 30, 8], pesoKg: 4.2, unidadesCaja: 4, fob: 12, hts: "4419.90.9000", variantes: ["rectangular", "redonda", "con mango"], abrev: "TAB" },
  { k: "mantel", nombre: "Mantel de lino bordado", categoria: "Textiles", material: "Lino", caja: [35, 28, 6], pesoKg: 1.4, unidadesCaja: 4, fob: 18, hts: "6302.91.0050", variantes: ["6 puestos", "8 puestos", "camino de mesa", "servilletas x4"], abrev: "MAN" },
  { k: "cojin", nombre: "Funda de cojín tejida", categoria: "Textiles", material: "Algodón", caja: [45, 35, 12], pesoKg: 1.8, unidadesCaja: 6, fob: 9.5, hts: "6304.92.0000", variantes: ["45 x 45", "30 x 50", "índigo", "rojo jaspe"], abrev: "COJ" },
  { k: "tapete", nombre: "Tapete tejido a mano", categoria: "Textiles", material: "Lana", caja: [70, 25, 25], pesoKg: 6.5, unidadesCaja: 1, fob: 64, hts: "5702.10.9020", variantes: ["120 x 180", "60 x 90", "natural"], abrev: "TAP" },
  { k: "manta", nombre: "Manta de alpaca", categoria: "Textiles", material: "Alpaca", caja: [40, 30, 15], pesoKg: 1.6, unidadesCaja: 2, fob: 42, hts: "6301.20.0020", variantes: ["gris perla", "camel", "a rayas"], abrev: "MTA" },
  { k: "hamaca", nombre: "Hamaca de hilo", categoria: "Textiles", material: "Algodón", caja: [50, 30, 20], pesoKg: 2.4, unidadesCaja: 2, fob: 28, hts: "5608.90.2300", variantes: ["matrimonial", "individual", "multicolor"], abrev: "HAM" },
  { k: "canasta", nombre: "Canasta de palma tejida", categoria: "Decoración", material: "Palma", caja: [42, 42, 30], pesoKg: 2.0, unidadesCaja: 6, fob: 7.8, hts: "4602.19.2500", variantes: ["con tapa", "juego de 3", "alta"], abrev: "CAN" },
  { k: "espejo", nombre: "Espejo redondo de latón", categoria: "Decoración", material: "Latón y vidrio", caja: [66, 66, 10], pesoKg: 7.4, unidadesCaja: 1, fob: 46, hts: "7009.92.5000", variantes: ["60 cm", "45 cm", "sol"], abrev: "ESP" },
  { k: "macetas", nombre: "Juego de macetas de terracota", categoria: "Decoración", material: "Barro", caja: [40, 40, 36], pesoKg: 9.6, unidadesCaja: 3, fob: 16, hts: "6913.90.5000", variantes: ["juego de 3", "colgante", "con plato"], abrev: "MAC" },
  { k: "jarrones", nombre: "Jarrón de vidrio soplado", categoria: "Decoración", material: "Vidrio reciclado", caja: [30, 30, 38], pesoKg: 3.8, unidadesCaja: 4, fob: 11.5, hts: "7013.99.5000", variantes: ["ámbar", "verde botella", "transparente", "azul"], abrev: "JAR" },
  { k: "velas", nombre: "Vela de soya en frasco", categoria: "Decoración", material: "Cera de soya", caja: [36, 24, 14], pesoKg: 4.6, unidadesCaja: 12, fob: 3.9, hts: "3406.00.0000", variantes: ["copal", "naranja y canela", "sin aroma"], abrev: "VEL" },
  { k: "macrame", nombre: "Colgante de macramé", categoria: "Decoración", material: "Algodón", caja: [40, 30, 10], pesoKg: 1.2, unidadesCaja: 4, fob: 13, hts: "5609.00.4000", variantes: ["60 cm", "90 cm", "para maceta"], abrev: "MCR" },
  { k: "mesa", nombre: "Mesa auxiliar de madera", categoria: "Muebles", material: "Madera de parota", caja: [62, 52, 18], pesoKg: 11.5, unidadesCaja: 1, fob: 89, hts: "9403.60.8081", variantes: ["redonda", "cuadrada", "nido x2"], abrev: "MES" },
  { k: "silla", nombre: "Silla de ratán", categoria: "Muebles", material: "Ratán", caja: [70, 62, 84], pesoKg: 8.9, unidadesCaja: 1, fob: 74, hts: "9401.59.0000", variantes: ["con brazos", "comedor", "mecedora"], abrev: "SIL" },
  { k: "banco", nombre: "Banco de madera tallada", categoria: "Muebles", material: "Madera de pino", caja: [48, 36, 46], pesoKg: 5.8, unidadesCaja: 2, fob: 32, hts: "9401.69.8031", variantes: ["bajo", "alto", "de tres patas"], abrev: "BAN" },
  { k: "puf", nombre: "Puf de cuero", categoria: "Muebles", material: "Cuero", caja: [52, 52, 44], pesoKg: 6.2, unidadesCaja: 1, fob: 58, hts: "9404.90.2000", variantes: ["coñac", "natural", "negro"], abrev: "PUF" },
  { k: "lampara", nombre: "Lámpara colgante de mimbre", categoria: "Iluminación", material: "Mimbre", caja: [55, 55, 45], pesoKg: 2.2, unidadesCaja: 1, fob: 36, hts: "9405.11.4000", variantes: ["40 cm", "60 cm", "campana"], abrev: "LAM" },
];

export const TIPO = Object.fromEntries(TIPOS.map((t) => [t.k, t])) as Record<string, TipoProducto>;

export interface ProveedorSemilla extends Proveedor {
  tipos: string[];
  unidad: Unidad;
  prefijo: string;
}

export const PROVEEDORES: ProveedorSemilla[] = [
  { id: "PR01", nombre: "Alfarería Santa Rosa", oficio: "Barro bruñido y vidriado", ciudad: "Tonalá, Jalisco", pais: "México", contacto: "Rosa Elena Pérez", cargo: "Dueña", foto: "prov01", correo: "ventas@alfareriasantarosa.mx", telefono: "+52 33 3683 1420", desde: "2021-03-15", activo: true, taller: "taller", tipos: ["tazas", "platos", "macetas"], unidad: "cm", prefijo: "ASR" },
  { id: "PR02", nombre: "Madera Viva", oficio: "Muebles de parota", ciudad: "Colima", pais: "México", contacto: "Joaquín Ríos", cargo: "Jefe de taller", foto: "prov02", correo: "joaquin@maderaviva.mx", telefono: "+52 312 314 2290", desde: "2022-01-10", activo: true, taller: "taller", tipos: ["mesa", "tabla", "banco"], unidad: "cm", prefijo: "MVI" },
  { id: "PR03", nombre: "Cobre de Santa Clara", oficio: "Cobre martillado", ciudad: "Santa Clara del Cobre, Michoacán", pais: "México", contacto: "Martín Salgado", cargo: "Socio", foto: "prov03", correo: "martin@cobresantaclara.mx", telefono: "+52 434 343 0118", desde: "2020-08-01", activo: true, taller: "taller", tipos: ["olla", "espejo"], unidad: "cm", prefijo: "CSC" },
  { id: "PR04", nombre: "Telar Atitlán", oficio: "Telar de cintura y de pedal", ciudad: "Sololá", pais: "Guatemala", contacto: "Ixchel Tuy", cargo: "Coordinadora de exportación", foto: "prov04", correo: "export@telaratitlan.gt", telefono: "+502 7762 4471", desde: "2021-11-22", activo: true, taller: "taller", tipos: ["cojin", "mantel", "tapete"], unidad: "cm", prefijo: "TAT" },
  { id: "PR05", nombre: "Mimbres del Cauca", oficio: "Mimbre y fique", ciudad: "Popayán, Cauca", pais: "Colombia", contacto: "Andrés Muñoz", cargo: "Gerente", foto: "prov05", correo: "andres@mimbresdelcauca.co", telefono: "+57 602 820 1147", desde: "2022-06-04", activo: true, taller: "taller", tipos: ["lampara", "canasta", "silla"], unidad: "cm", prefijo: "MDC" },
  { id: "PR06", nombre: "Cerámica Chulucanas", oficio: "Cerámica de paleteado", ciudad: "Chulucanas, Piura", pais: "Perú", contacto: "Lucía Ramos", cargo: "Ceramista y socia", foto: "prov06", correo: "lucia@ceramicachulucanas.pe", telefono: "+51 73 378 245", desde: "2023-02-13", activo: true, taller: "taller", tipos: ["platos", "tazas"], unidad: "cm", prefijo: "CCH" },
  { id: "PR07", nombre: "Alpaca Andina", oficio: "Hilado y tejido de alpaca", ciudad: "Arequipa", pais: "Perú", contacto: "Carmen Quispe", cargo: "Gerente comercial", foto: "prov07", correo: "carmen@alpacaandina.pe", telefono: "+51 54 221 630", desde: "2021-05-30", activo: true, taller: "taller", tipos: ["manta", "cojin"], unidad: "cm", prefijo: "ALA" },
  { id: "PR08", nombre: "Vidrio Soplado Tlaquepaque", oficio: "Vidrio soplado reciclado", ciudad: "Tlaquepaque, Jalisco", pais: "México", contacto: "Héctor Navarro", cargo: "Dueño", foto: "prov08", correo: "hector@vidriotlaquepaque.mx", telefono: "+52 33 3635 9087", desde: "2022-09-19", activo: true, taller: "taller", tipos: ["jarrones"], unidad: "cm", prefijo: "VST" },
  { id: "PR09", nombre: "Palma y Fibra", oficio: "Palma de jipi y henequén", ciudad: "Mérida, Yucatán", pais: "México", contacto: "Mariana Canché", cargo: "Encargada de pedidos", foto: "prov09", correo: "pedidos@palmayfibra.mx", telefono: "+52 999 924 5310", desde: "2023-04-02", activo: true, taller: "taller", tipos: ["canasta", "macrame"], unidad: "cm", prefijo: "PYF" },
  { id: "PR10", nombre: "Hamacas del Mayab", oficio: "Hamacas de hilo", ciudad: "Tixkokob, Yucatán", pais: "México", contacto: "Rubén Chi", cargo: "Dueño", foto: "prov10", correo: "ruben@hamacasdelmayab.mx", telefono: "+52 991 911 0263", desde: "2020-12-07", activo: true, taller: "taller", tipos: ["hamaca"], unidad: "in", prefijo: "HDM" },
  { id: "PR11", nombre: "Velas del Lago", oficio: "Velas de cera de soya", ciudad: "Pátzcuaro, Michoacán", pais: "México", contacto: "Paola Hernández", cargo: "Fundadora", foto: "prov11", correo: "paola@velasdellago.mx", telefono: "+52 434 342 7781", desde: "2024-01-15", activo: true, taller: "taller", tipos: ["velas"], unidad: "cm", prefijo: "VDL" },
  { id: "PR12", nombre: "Cuero Pampa", oficio: "Marroquinería y cuero", ciudad: "Córdoba", pais: "Argentina", contacto: "Federico Ledesma", cargo: "Gerente de exportación", foto: "prov12", correo: "federico@cueropampa.com.ar", telefono: "+54 351 422 9015", desde: "2023-07-24", activo: true, taller: "taller", tipos: ["puf"], unidad: "in", prefijo: "CPA" },
  { id: "PR13", nombre: "Linos de Antioquia", oficio: "Lino y algodón bordado", ciudad: "Medellín, Antioquia", pais: "Colombia", contacto: "Valentina Gómez", cargo: "Directora", foto: "prov13", correo: "valentina@linosdeantioquia.co", telefono: "+57 604 448 2316", desde: "2022-03-28", activo: true, taller: "taller", tipos: ["mantel", "cojin"], unidad: "cm", prefijo: "LDA" },
  { id: "PR14", nombre: "Tallados Cuenca", oficio: "Talla en madera", ciudad: "Cuenca, Azuay", pais: "Ecuador", contacto: "Diego Peñafiel", cargo: "Maestro tallador", foto: "prov14", correo: "diego@talladoscuenca.ec", telefono: "+593 7 284 1952", desde: "2021-09-09", activo: false, taller: "taller", tipos: ["banco", "tabla", "espejo"], unidad: "cm", prefijo: "TCU" },
];

export const EQUIPO: Persona[] = [
  { id: "EQ1", nombre: "Laura Méndez", area: "Compras", ciudad: "Miami", foto: "equipo01" },
  { id: "EQ2", nombre: "Kevin Ortiz", area: "Calidad", ciudad: "Miami", foto: "equipo02" },
  { id: "EQ3", nombre: "Ana Ruiz", area: "Compras", ciudad: "Houston", foto: "equipo03" },
  { id: "EQ4", nombre: "Mark Daniels", area: "Calidad", ciudad: "Houston", foto: "equipo04" },
  { id: "EQ5", nombre: "Sofía Vargas", area: "Catálogo", ciudad: "Miami", foto: "equipo05" },
  { id: "EQ6", nombre: "Daniel Price", area: "Logística", ciudad: "Houston", foto: "equipo06" },
];

export const PAISES = ["México", "Guatemala", "Colombia", "Perú", "Ecuador", "Argentina", "Bolivia", "Chile"];
