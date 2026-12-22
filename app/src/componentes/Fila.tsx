import React from "react";
import { Pressable, Text, View } from "react-native";
import { C, F, s } from "../estilos/tema";
import type { Prenda } from "../tipos";
import { Foto } from "./Foto";
import { Icono } from "./Icono";

/** Un apartado de una lista: nombre, detalle, miniaturas y flecha. */
export function Fila({ titulo, detalle, fotos = [], ultima, onPress }: { titulo: string; detalle?: string; fotos?: Prenda[]; ultima?: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={detalle ? `${titulo}, ${detalle}` : titulo}
      style={({ pressed }) => ({ minHeight: detalle ? 84 : 64, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: ultima ? 0 : 1, borderColor: C.linea, opacity: pressed ? 0.5 : 1 })}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: F.titulo, fontSize: 20, lineHeight: 26, letterSpacing: -0.2, color: C.tinta }}>{titulo}</Text>
        {!!detalle && <Text style={[s.suave, { fontSize: 15, lineHeight: 21 }]}>{detalle}</Text>}
      </View>
      <View style={{ flexDirection: "row", gap: 4 }}>
        {fotos.map((p) => <View key={p.id} style={{ width: 44 }}><Foto prenda={p} /></View>)}
      </View>
      <Icono nombre="siguiente" color={C.gris} tam={20} />
    </Pressable>
  );
}
