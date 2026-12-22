import { StyleSheet } from "react-native";

// Colores de la app
export const C = {
  fondo: "#faf7f2",
  tarjeta: "#ffffff",
  texto: "#1f1b16",
  suave: "#7a7168",
  acento: "#b5532f",
  borde: "#e8e1d8",
};

// Estilos compartidos
export const s = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: C.fondo },
  titulo: { fontSize: 26, fontWeight: "700", color: C.texto, marginBottom: 4 },
  sub: { color: C.suave, marginBottom: 16 },
  h2: { fontSize: 17, fontWeight: "600", color: C.texto, marginTop: 18, marginBottom: 8 },
  tarjeta: { backgroundColor: C.tarjeta, borderRadius: 14, borderWidth: 1, borderColor: C.borde, padding: 12, marginBottom: 12 },
  boton: { backgroundColor: C.acento, paddingVertical: 12, paddingHorizontal: 18, borderRadius: 12, alignItems: "center", flex: 1 },
  botonSec: { backgroundColor: "transparent", borderWidth: 1.5, borderColor: C.acento },
  botonTxt: { color: "#fff", fontWeight: "600", fontSize: 15 },
  chip: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1, borderColor: C.borde, backgroundColor: C.tarjeta },
  chipOn: { backgroundColor: C.texto, borderColor: C.texto },
  chipTxt: { color: C.texto, fontSize: 13 },
  muestra: { width: 14, height: 14, borderRadius: 7, borderWidth: 1, borderColor: "#0002" },
  fila: { flexDirection: "row", gap: 10 },
  input: { backgroundColor: C.tarjeta, borderWidth: 1, borderColor: C.borde, borderRadius: 10, padding: 10, color: C.texto },
  error: { color: "#b00020", marginTop: 8 },
});
