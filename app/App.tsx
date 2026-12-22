import { FamiljenGrotesk_400Regular } from "@expo-google-fonts/familjen-grotesk/400Regular";
import { FamiljenGrotesk_500Medium } from "@expo-google-fonts/familjen-grotesk/500Medium";
import { FamiljenGrotesk_600SemiBold } from "@expo-google-fonts/familjen-grotesk/600SemiBold";
import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { CodigoAcceso } from "./src/componentes/CodigoAcceso";
import { Icono, type NombreIcono } from "./src/componentes/Icono";
import { ANCHO_MAX, C, F } from "./src/estilos/tema";
import { Armario, type VistaArmario } from "./src/pantallas/Armario";
import { Combinar } from "./src/pantallas/Combinar";
import { Inicio } from "./src/pantallas/Inicio";
import { Probador } from "./src/pantallas/Probador";
import { cargarArmario, cargarPersona, guardarArmario, guardarPersona } from "./src/servicios/almacen";
import { useAtras } from "./src/servicios/useAtras";
import type { Prenda } from "./src/tipos";

type Pestana = "inicio" | "armario" | "combinar" | "probador";
const PESTANAS: { id: Pestana; icono: NombreIcono; texto: string }[] = [
  { id: "inicio", icono: "inicio", texto: "Inicio" },
  { id: "armario", icono: "percha", texto: "Armario" },
  { id: "combinar", icono: "combinar", texto: "Combinar" },
  { id: "probador", icono: "espejo", texto: "Probador" },
];

function Contenido() {
  const [pestana, setPestana] = useState<Pestana>("inicio");
  const [cargado, setCargado] = useState(false);
  const [prendas, setPrendas] = useState<Prenda[]>([]);
  const [persona, setPersonaState] = useState<string | null>(null);
  const [conjunto, setConjunto] = useState<Prenda[]>([]);
  const [vistaArmario, setVistaArmario] = useState<VistaArmario>({ tipo: "apartados" });
  const ultimas = useRef<Prenda[]>([]); // evita perder cambios hechos mientras se analiza una foto
  const insets = useSafeAreaInsets();

  useEffect(() => {
    Promise.all([
      cargarArmario().then((p) => { ultimas.current = p; setPrendas(p); }),
      cargarPersona().then(setPersonaState),
    ])
      .catch((e) => console.warn("No se pudieron leer los datos guardados", e))
      .finally(() => setCargado(true));
  }, []);

  // En Android, "atrás" en la raíz de una pestaña vuelve a Inicio.
  useAtras(pestana !== "inicio", () => setPestana("inicio"), 0);

  const guardar = (p: Prenda[]) => {
    ultimas.current = p;
    setPrendas(p);
    guardarArmario(p).catch((e) => console.warn("No se pudo guardar el armario", e));
  };
  const setPersona = (b64: string) => {
    setPersonaState(b64);
    guardarPersona(b64).catch((e) => console.warn("No se pudo guardar la foto", e));
  };
  const abrirArmario = (v: VistaArmario) => {
    setVistaArmario(v);
    setPestana("armario");
  };
  const nuevaPrenda = () => abrirArmario({ tipo: "nueva" });

  if (!cargado) return <View style={{ flex: 1, backgroundColor: C.cereza }} />;

  const pantallas: Record<Pestana, React.ReactNode> = {
    inicio: (
      <Inicio
        prendas={prendas}
        tieneFoto={!!persona}
        altoSuperior={insets.top}
        onArmario={() => abrirArmario({ tipo: "apartados" })}
        onNueva={nuevaPrenda}
        onCombinar={() => setPestana("combinar")}
        onProbador={() => setPestana("probador")}
      />
    ),
    armario: (
      <Armario
        prendas={prendas}
        anadir={(p) => guardar([p, ...ultimas.current])}
        quitar={(id) => guardar(ultimas.current.filter((p) => p.id !== id))}
        vista={vistaArmario}
        setVista={setVistaArmario}
        activa={pestana === "armario"}
      />
    ),
    combinar: (
      <Combinar
        prendas={prendas}
        onNueva={nuevaPrenda}
        onProbar={(items) => {
          setConjunto(items);
          setPestana("probador");
        }}
        activa={pestana === "combinar"}
      />
    ),
    probador: (
      <Probador persona={persona} setPersona={setPersona} conjunto={conjunto} onCombinar={() => setPestana("combinar")} activa={pestana === "probador"} />
    ),
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.blanco }}>
      <StatusBar style={pestana === "inicio" ? "light" : "dark"} />
      {/* Todas siguen montadas para no perder el paso ni los conjuntos al cambiar de pestaña. */}
      {PESTANAS.map((t) => (
        <View key={t.id} style={{ flex: 1, paddingTop: t.id === "inicio" ? 0 : insets.top, display: pestana === t.id ? "flex" : "none" }}>{pantallas[t.id]}</View>
      ))}
      <View style={{ borderTopWidth: 1, borderColor: C.linea, paddingBottom: insets.bottom }}>
        <View accessibilityRole="tablist" style={{ flexDirection: "row", width: "100%", maxWidth: ANCHO_MAX, alignSelf: "center" }}>
          {PESTANAS.map((t) => {
            const activa = pestana === t.id;
            const color = activa ? C.cereza : C.gris;
            return (
              <Pressable
                key={t.id}
                onPress={() => {
                  if (t.id === "armario" && activa) setVistaArmario({ tipo: "apartados" });
                  setPestana(t.id);
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: activa }}
                style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 3, minHeight: 62 }}
              >
                <Icono nombre={t.icono} color={color} tam={24} />
                <Text style={{ fontFamily: F.medio, fontSize: 13, lineHeight: 17, color }}>{t.texto}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

export default function App() {
  const [listas, error] = useFonts({ FamiljenGrotesk_400Regular, FamiljenGrotesk_500Medium, FamiljenGrotesk_600SemiBold });
  // Si una fuente falla, la app sigue con la del sistema.
  if (!listas && !error) return <View style={{ flex: 1, backgroundColor: C.cereza }} />;
  return (
    <SafeAreaProvider>
      <Contenido />
      <CodigoAcceso />
    </SafeAreaProvider>
  );
}
