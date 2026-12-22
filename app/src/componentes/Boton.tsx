import React from "react";
import { Pressable, Text } from "react-native";
import { C, F, RADIO } from "../estilos/tema";
import { Icono, type NombreIcono } from "./Icono";

const TIPOS = {
  principal: { fondo: C.cereza, color: C.blanco },
  suave: { fondo: C.hielo, color: C.tinta },
  claro: { fondo: C.blanco, color: C.cereza }, // sobre la portada cereza
};

export function Boton({ titulo, icono, onPress, tipo = "principal", deshabilitado }: {
  titulo: string;
  icono?: NombreIcono;
  onPress: () => void;
  tipo?: keyof typeof TIPOS;
  deshabilitado?: boolean;
}) {
  const { fondo, color } = TIPOS[tipo];
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      accessibilityRole="button"
      accessibilityLabel={titulo}
      accessibilityState={{ disabled: !!deshabilitado }}
      style={({ pressed }) => ({
        minHeight: 54,
        paddingHorizontal: 20,
        borderRadius: RADIO,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        backgroundColor: fondo,
        opacity: deshabilitado ? 0.4 : pressed ? 0.8 : 1,
      })}
    >
      {icono && <Icono nombre={icono} color={color} tam={22} />}
      <Text style={{ fontFamily: F.titulo, fontSize: 17, color, flexShrink: 1 }}>{titulo}</Text>
    </Pressable>
  );
}

/** Acción secundaria: solo texto. */
export function Enlace({ titulo, onPress, color = C.tinta }: { titulo: string; onPress: () => void; color?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => ({ minHeight: 48, justifyContent: "center", alignItems: "center", opacity: pressed ? 0.6 : 1 })}>
      <Text style={{ fontFamily: F.medio, fontSize: 16, color, textDecorationLine: "underline" }}>{titulo}</Text>
    </Pressable>
  );
}
