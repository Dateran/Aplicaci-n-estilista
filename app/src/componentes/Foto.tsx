import React from "react";
import { Image } from "react-native";
import { C, RADIO } from "../estilos/tema";
import { dataUri, type Prenda } from "../tipos";

export function Foto({ prenda, proporcion = 1, llenar }: { prenda: Prenda; proporcion?: number; llenar?: boolean }) {
  return (
    <Image
      source={{ uri: dataUri(prenda.imagen) }}
      accessibilityLabel={prenda.descripcion}
      resizeMode="cover"
      style={[
        { width: "100%", borderRadius: RADIO, backgroundColor: C.hielo },
        llenar ? { position: "absolute", height: "100%" } : { aspectRatio: proporcion },
      ]}
    />
  );
}
