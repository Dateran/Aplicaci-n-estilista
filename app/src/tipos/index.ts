export interface Color {
  nombre: string;
  hex: string;
}

export interface Prenda {
  id: string;
  imagen: string; // JPEG en base64 (sin prefijo data:)
  categoria: string;
  zona: "superior" | "inferior" | "cuerpo_entero" | "calzado" | "exterior" | "accesorio";
  colores: Color[];
  estampado: string;
  estilo: string;
  formalidad: number;
  temporada: string;
  descripcion: string;
  creada: number;
}

export interface Outfit {
  nombre: string;
  prendaIds: string[];
  explicacion: string;
  armoniaColor: string;
}

export const OCASIONES = [
  "Cita",
  "Reunión de trabajo",
  "Fiesta",
  "Entrevista",
  "Boda",
  "Día a día",
  "Deporte",
  "Viaje",
];

export const ETIQUETA_ZONA: Record<Prenda["zona"], string> = {
  superior: "Partes de arriba",
  inferior: "Partes de abajo",
  cuerpo_entero: "Vestidos y monos",
  calzado: "Calzado",
  exterior: "Chaquetas y abrigos",
  accesorio: "Accesorios",
};

export const dataUri = (b64: string) => `data:image/jpeg;base64,${b64}`;

const CATEGORIAS: Record<string, string> = {
  pantalon: "Pantalón",
  pantalon_corto: "Pantalón corto",
};
export const nombreCategoria = (c: string) =>
  CATEGORIAS[c] ?? (c.charAt(0).toUpperCase() + c.slice(1)).replace(/_/g, " ");

export const ETIQUETA_FORMALIDAD = ["Muy informal", "Informal", "Para todo", "Arreglado", "De gala"];
