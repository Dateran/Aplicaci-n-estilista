import React from "react";
import { View } from "react-native";
import { s } from "../estilos/tema";

export function Muestras({ colores }: { colores: { nombre: string; hex: string }[] }) {
  return (
    <View style={{ flexDirection: "row", gap: 4 }}>
      {colores.map((c, i) => (
        <View key={i} accessibilityLabel={c.nombre} style={[s.muestra, { backgroundColor: c.hex }]} />
      ))}
    </View>
  );
}
