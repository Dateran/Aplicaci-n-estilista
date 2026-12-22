import React, { useMemo, useState } from "react";
import { Alert, Image, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { clasificar } from "../servicios/api";
import { elegirFoto } from "../servicios/foto";
import { ETIQUETA_ZONA, dataUri, type Prenda } from "../tipos";
import { Boton } from "../componentes/Boton";
import { Chip } from "../componentes/Chip";
import { Muestras } from "../componentes/Muestras";
import { C, s } from "../estilos/tema";

const ZONAS = Object.keys(ETIQUETA_ZONA) as Prenda["zona"][];

function confirmar(msg: string, si: () => void) {
  if (Platform.OS === "web") {
    if (window.confirm(msg)) si();
  } else {
    Alert.alert("Confirmar", msg, [{ text: "Cancelar", style: "cancel" }, { text: "Borrar", style: "destructive", onPress: si }]);
  }
}

export function Armario({ prendas, setPrendas }: { prendas: Prenda[]; setPrendas: (p: Prenda[]) => void }) {
  const [filtro, setFiltro] = useState<Prenda["zona"] | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const visibles = useMemo(
    () => (filtro ? prendas.filter((p) => p.zona === filtro) : prendas),
    [prendas, filtro],
  );

  async function anadir(origen: "camara" | "galeria") {
    setError("");
    const b64 = await elegirFoto(origen);
    if (!b64) return;
    setCargando(true);
    try {
      const info = await clasificar(b64);
      const nueva: Prenda = { ...info, id: Date.now().toString(36), imagen: b64, creada: Date.now() };
      setPrendas([nueva, ...prendas]);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setCargando(false);
    }
  }

  return (
    <ScrollView style={s.pantalla} contentContainerStyle={{ padding: 16 }}>
      <Text style={s.titulo}>Mi armario</Text>
      <Text style={s.sub}>Haz una foto a cada prenda (sobre fondo liso) y la IA la clasifica sola.</Text>

      <View style={s.fila}>
        <Boton titulo="📷 Hacer foto" onPress={() => anadir("camara")} cargando={cargando} />
        <Boton titulo="🖼️ Galería" sec onPress={() => anadir("galeria")} deshabilitado={cargando} />
      </View>
      {cargando && <Text style={[s.sub, { marginTop: 8 }]}>Analizando la prenda…</Text>}
      {!!error && <Text style={s.error}>{error}</Text>}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 16 }} contentContainerStyle={{ gap: 8 }}>
        <Chip texto={`Todo (${prendas.length})`} activo={!filtro} onPress={() => setFiltro(null)} />
        {ZONAS.map((z) => {
          const n = prendas.filter((p) => p.zona === z).length;
          return <Chip key={z} texto={`${ETIQUETA_ZONA[z]} (${n})`} activo={filtro === z} onPress={() => setFiltro(z)} />;
        })}
      </ScrollView>

      {visibles.length === 0 && <Text style={s.sub}>Aún no hay prendas aquí.</Text>}

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {visibles.map((p) => (
          <Pressable
            key={p.id}
            onLongPress={() => confirmar(`¿Borrar "${p.descripcion}"?`, () => setPrendas(prendas.filter((x) => x.id !== p.id)))}
            style={[s.tarjeta, { width: 160, padding: 8 }]}
          >
            <Image source={{ uri: dataUri(p.imagen) }} style={{ width: "100%", height: 150, borderRadius: 10, backgroundColor: C.borde }} resizeMode="cover" />
            <Text style={{ fontWeight: "600", marginTop: 6, color: C.texto, textTransform: "capitalize" }}>{p.categoria.replace("_", " ")}</Text>
            <Text style={{ color: C.suave, fontSize: 12 }} numberOfLines={2}>{p.descripcion}</Text>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 6 }}>
              <Muestras colores={p.colores} />
              <Text style={{ fontSize: 11, color: C.suave }}>{"●".repeat(p.formalidad)}{"○".repeat(5 - p.formalidad)}</Text>
            </View>
          </Pressable>
        ))}
      </View>
      {prendas.length > 0 && <Text style={[s.sub, { marginTop: 8 }]}>Mantén pulsada una prenda para borrarla.</Text>}
    </ScrollView>
  );
}
