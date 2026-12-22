import React from "react";
import { Pressable, Text } from "react-native";
import { s } from "../estilos/tema";

export function Chip({ texto, activo, onPress }: { texto: string; activo?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, activo && s.chipOn]}>
      <Text style={[s.chipTxt, activo && { color: "#fff" }]}>{texto}</Text>
    </Pressable>
  );
}
