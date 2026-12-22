import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { C, s } from "../estilos/tema";
import { Icono, type NombreIcono } from "./Icono";

function BotonIcono({ icono, etiqueta, onPress }: { icono: NombreIcono; etiqueta: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={etiqueta} style={({ pressed }) => ({ width: 48, height: 48, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.5 : 1 })}>
      <Icono nombre={icono} color={C.tinta} tam={26} />
    </Pressable>
  );
}

/** Estructura común: volver, título, una acción como mucho y el contenido. */
export function Pantalla({ titulo, onAtras, accion, children }: {
  titulo: string;
  onAtras?: () => void;
  accion?: { icono: NombreIcono; etiqueta: string; onPress: () => void };
  children: React.ReactNode;
}) {
  return (
    <ScrollView style={s.pantalla} contentContainerStyle={s.contenido} keyboardShouldPersistTaps="handled">
      <View style={{ height: 56, marginHorizontal: -12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        {onAtras ? <BotonIcono icono="atras" etiqueta="Volver" onPress={onAtras} /> : <View />}
        {accion && <BotonIcono {...accion} />}
      </View>
      <Text accessibilityRole="header" style={[s.titulo, { marginBottom: 20 }]}>{titulo}</Text>
      {children}
    </ScrollView>
  );
}
