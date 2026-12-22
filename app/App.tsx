import React, { useEffect, useState } from "react";
import { Pressable, SafeAreaView, StatusBar, Text, View } from "react-native";
import { Armario } from "./src/pantallas/Armario";
import { Outfits } from "./src/pantallas/Outfits";
import { Probador } from "./src/pantallas/Probador";
import { cargarArmario, cargarPersona, guardarArmario, guardarPersona } from "./src/servicios/almacen";
import type { Prenda } from "./src/tipos";
import { C } from "./src/estilos/tema";

type Pestana = "armario" | "outfits" | "probador";
const PESTANAS: { id: Pestana; icono: string; texto: string }[] = [
  { id: "armario", icono: "👕", texto: "Armario" },
  { id: "outfits", icono: "✨", texto: "Combinar" },
  { id: "probador", icono: "🪞", texto: "Probador" },
];

export default function App() {
  const [pestana, setPestana] = useState<Pestana>("armario");
  const [prendas, setPrendasState] = useState<Prenda[]>([]);
  const [persona, setPersonaState] = useState<string | null>(null);
  const [conjunto, setConjunto] = useState<Prenda[]>([]);

  useEffect(() => {
    cargarArmario().then(setPrendasState);
    cargarPersona().then(setPersonaState);
  }, []);

  const setPrendas = (p: Prenda[]) => {
    setPrendasState(p);
    guardarArmario(p).catch((e) => console.warn("No se pudo guardar el armario", e));
  };
  const setPersona = (b64: string) => {
    setPersonaState(b64);
    guardarPersona(b64).catch((e) => console.warn("No se pudo guardar la foto", e));
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.fondo, paddingTop: StatusBar.currentHeight ?? 0 }}>
      <View style={{ flex: 1 }}>
        {pestana === "armario" && <Armario prendas={prendas} setPrendas={setPrendas} />}
        {pestana === "outfits" && (
          <Outfits
            prendas={prendas}
            onProbar={(items) => {
              setConjunto(items);
              setPestana("probador");
            }}
          />
        )}
        {pestana === "probador" && <Probador persona={persona} setPersona={setPersona} conjunto={conjunto} />}
      </View>
      <View style={{ flexDirection: "row", borderTopWidth: 1, borderColor: C.borde, backgroundColor: "#fff" }}>
        {PESTANAS.map((t) => (
          <Pressable key={t.id} onPress={() => setPestana(t.id)} style={{ flex: 1, alignItems: "center", paddingVertical: 10 }}>
            <Text style={{ fontSize: 20 }}>{t.icono}</Text>
            <Text style={{ fontSize: 12, color: pestana === t.id ? C.acento : C.suave, fontWeight: pestana === t.id ? "700" : "400" }}>
              {t.texto}
            </Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}
