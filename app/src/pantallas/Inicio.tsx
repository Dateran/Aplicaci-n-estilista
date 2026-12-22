import React from "react";
import { ScrollView, Text, View } from "react-native";
import { Boton } from "../componentes/Boton";
import { Fila } from "../componentes/Fila";
import { Icono } from "../componentes/Icono";
import { ANCHO_MAX, C, F, s } from "../estilos/tema";
import type { Prenda } from "../tipos";

export function Inicio({ prendas, tieneFoto, altoSuperior, onArmario, onNueva, onCombinar, onProbador }: {
  prendas: Prenda[];
  tieneFoto: boolean;
  altoSuperior: number; // barra de estado: la portada llega hasta arriba
  onArmario: () => void;
  onNueva: () => void;
  onCombinar: () => void;
  onProbador: () => void;
}) {
  const lista = prendas.length >= 2;
  const n = prendas.length;
  return (
    <ScrollView style={s.pantalla} contentContainerStyle={{ flexGrow: 1 }}>
      <View style={{ flexGrow: 1, minHeight: 400, backgroundColor: C.cereza, overflow: "hidden", paddingTop: altoSuperior }}>
        <View style={{ position: "absolute", right: -130, top: altoSuperior + 10, transform: [{ rotate: "-14deg" }] }}>
          <Icono nombre="percha" color={C.cerezaOscuro} tam={440} trazo={1.5} />
        </View>
        <View style={{ flex: 1, justifyContent: "flex-end", width: "100%", maxWidth: ANCHO_MAX, alignSelf: "center", padding: 20, gap: 24 }}>
          <Text accessibilityRole="header" style={{ fontFamily: F.titulo, fontSize: 54, lineHeight: 56, letterSpacing: -2, color: C.blanco }}>
            {lista ? "¿Qué te\npones hoy?" : "Empieza por\ntu ropa"}
          </Text>
          <Boton
            tipo="claro"
            titulo={lista ? "Crear un conjunto" : n === 0 ? "Añadir mi primera prenda" : "Añadir otra prenda"}
            onPress={lista ? onCombinar : onNueva}
          />
        </View>
      </View>
      <View style={{ width: "100%", maxWidth: ANCHO_MAX, alignSelf: "center", paddingHorizontal: 20 }}>
        <Fila titulo="Armario" detalle={n === 0 ? "Aún está vacío" : n === 1 ? "1 prenda" : `${n} prendas`} fotos={prendas.slice(0, 3)} onPress={onArmario} />
        <Fila titulo="Probador" ultima detalle={tieneFoto ? "Tu foto está lista" : "Sube tu foto para empezar"} onPress={onProbador} />
      </View>
    </ScrollView>
  );
}
