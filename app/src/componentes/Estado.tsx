import React from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { C, F, RADIO, s } from "../estilos/tema";

export function Cargando({ titulo, texto }: { titulo: string; texto?: string }) {
  return (
    <View accessibilityLiveRegion="polite" style={{ alignItems: "center", justifyContent: "center", gap: 8, padding: 24 }}>
      <ActivityIndicator size="large" color={C.cereza} />
      <Text style={[s.h2, { textAlign: "center", marginTop: 8 }]}>{titulo}</Text>
      {!!texto && <Text style={[s.suave, { textAlign: "center" }]}>{texto}</Text>}
    </View>
  );
}

export function Fallo({ texto }: { texto: string }) {
  if (!texto) return null;
  return (
    <View accessibilityRole="alert" style={{ backgroundColor: C.hielo, borderRadius: RADIO, padding: 16, marginBottom: 16 }}>
      <Text style={[s.texto, { fontFamily: F.titulo, color: C.cereza }]}>No ha funcionado</Text>
      <Text style={s.texto}>{texto}</Text>
    </View>
  );
}
