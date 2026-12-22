import React from "react";
import { ActivityIndicator, Pressable, Text } from "react-native";
import { C, s } from "../estilos/tema";

export function Boton({ titulo, onPress, sec, deshabilitado, cargando }: {
  titulo: string;
  onPress: () => void;
  sec?: boolean;
  deshabilitado?: boolean;
  cargando?: boolean;
}) {
  const off = deshabilitado || cargando;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      style={[s.boton, sec && s.botonSec, off && { opacity: 0.5 }]}
    >
      {cargando ? (
        <ActivityIndicator color={sec ? C.acento : "#fff"} />
      ) : (
        <Text style={[s.botonTxt, sec && { color: C.acento }]}>{titulo}</Text>
      )}
    </Pressable>
  );
}
