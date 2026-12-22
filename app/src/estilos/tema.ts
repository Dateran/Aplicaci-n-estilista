import { StyleSheet } from "react-native";

// Casi todo es blanco y tinta. El cereza se reserva para lo importante.
export const C = {
  cereza: "#C8103E", // acción principal y portada
  cerezaOscuro: "#A90B32", // dibujo sobre la portada
  hielo: "#E4EDF6", // superficies y huecos de foto
  blanco: "#FFFFFF",
  tinta: "#1E0D13", // textos
  gris: "#6E5F65", // textos secundarios
  linea: "#E8E3E5", // separadores
};

export const F = {
  texto: "FamiljenGrotesk_400Regular",
  medio: "FamiljenGrotesk_500Medium",
  titulo: "FamiljenGrotesk_600SemiBold",
};

export const RADIO = 6;
export const ANCHO_MAX = 640;

const HEX = /^#[0-9a-f]{6}$/i;
/** Color de una prenda, o gris si la IA devolvió algo que no es un hex. */
export const colorSeguro = (hex?: string) => (hex && HEX.test(hex) ? hex : "#C9C4C6");

export const s = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: C.blanco },
  contenido: { flexGrow: 1, width: "100%", maxWidth: ANCHO_MAX, alignSelf: "center", paddingHorizontal: 20, paddingBottom: 28 },
  titulo: { fontFamily: F.titulo, fontSize: 34, lineHeight: 40, letterSpacing: -0.8, color: C.tinta },
  h2: { fontFamily: F.titulo, fontSize: 22, lineHeight: 28, letterSpacing: -0.3, color: C.tinta },
  texto: { fontFamily: F.texto, fontSize: 17, lineHeight: 25, color: C.tinta },
  suave: { fontFamily: F.texto, fontSize: 16, lineHeight: 23, color: C.gris },
});
