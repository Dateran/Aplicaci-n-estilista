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
  "Casual / día a día",
  "Deporte",
  "Viaje",
];

export const ETIQUETA_ZONA: Record<Prenda["zona"], string> = {
  superior: "Parte de arriba",
  inferior: "Parte de abajo",
  cuerpo_entero: "Vestidos / monos",
  calzado: "Calzado",
  exterior: "Chaquetas y abrigos",
  accesorio: "Accesorios",
};

export const dataUri = (b64: string) => `data:image/jpeg;base64,${b64}`;
