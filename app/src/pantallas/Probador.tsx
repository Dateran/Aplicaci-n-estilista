import React, { useState } from "react";
import { Image, ScrollView, Text, View } from "react-native";
import { probarConjunto } from "../servicios/api";
import { elegirFoto } from "../servicios/foto";
import { dataUri, type Prenda } from "../tipos";
import { Boton } from "../componentes/Boton";
import { C, s } from "../estilos/tema";

export function Probador({ persona, setPersona, conjunto }: {
  persona: string | null;
  setPersona: (b64: string) => void;
  conjunto: Prenda[];
}) {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState<string | null>(null);
  const [aviso, setAviso] = useState("");

  async function cambiarFoto(origen: "camara" | "galeria") {
    const b64 = await elegirFoto(origen);
    if (b64) {
      setPersona(b64);
      setResultado(null);
    }
  }

  async function probar() {
    if (!persona) return;
    setError("");
    setAviso("");
    setCargando(true);
    try {
      const r = await probarConjunto(persona, conjunto);
      setResultado(r.imageUrl);
      if (r.omitidas > 0) setAviso(`${r.omitidas} prenda(s) (calzado/accesorios) no se pueden probar virtualmente todavía.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setCargando(false);
    }
  }

  return (
    <ScrollView style={s.pantalla} contentContainerStyle={{ padding: 16 }}>
      <Text style={s.titulo}>Probador</Text>
      <Text style={s.sub}>Sube una foto tuya de cuerpo entero, de frente y con buena luz.</Text>

      <View style={s.fila}>
        <Boton titulo="📷 Mi foto" onPress={() => cambiarFoto("camara")} />
        <Boton titulo="🖼️ Galería" sec onPress={() => cambiarFoto("galeria")} />
      </View>

      <View style={{ flexDirection: "row", gap: 12, marginTop: 16 }}>
        <View style={{ flex: 1 }}>
          <Text style={s.h2}>Tú</Text>
          {persona ? (
            <Image source={{ uri: dataUri(persona) }} style={{ width: "100%", aspectRatio: 3 / 4, borderRadius: 12 }} resizeMode="cover" />
          ) : (
            <View style={[s.tarjeta, { aspectRatio: 3 / 4, justifyContent: "center", alignItems: "center" }]}>
              <Text style={{ color: C.suave }}>Sin foto</Text>
            </View>
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.h2}>Resultado</Text>
          {resultado ? (
            <Image source={{ uri: resultado }} style={{ width: "100%", aspectRatio: 3 / 4, borderRadius: 12 }} resizeMode="cover" />
          ) : (
            <View style={[s.tarjeta, { aspectRatio: 3 / 4, justifyContent: "center", alignItems: "center" }]}>
              <Text style={{ color: C.suave, textAlign: "center" }}>{cargando ? "Vistiéndote… (puede tardar 1 min)" : "—"}</Text>
            </View>
          )}
        </View>
      </View>

      <Text style={s.h2}>Conjunto seleccionado</Text>
      {conjunto.length === 0 ? (
        <Text style={s.sub}>Elige un conjunto en la pestaña Combinaciones y pulsa “Probármelo”.</Text>
      ) : (
        <ScrollView horizontal contentContainerStyle={{ gap: 8 }}>
          {conjunto.map((p) => (
            <Image key={p.id} source={{ uri: dataUri(p.imagen) }} style={{ width: 80, height: 80, borderRadius: 8 }} />
          ))}
        </ScrollView>
      )}

      <View style={[s.fila, { marginTop: 16 }]}>
        <Boton titulo="✨ Probar conjunto" onPress={probar} cargando={cargando} deshabilitado={!persona || conjunto.length === 0} />
      </View>
      {!!aviso && <Text style={[s.sub, { marginTop: 8 }]}>{aviso}</Text>}
      {!!error && <Text style={s.error}>{error}</Text>}
    </ScrollView>
  );
}
