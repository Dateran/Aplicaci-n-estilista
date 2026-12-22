import React, { useState } from "react";
import { Image, ScrollView, Text, TextInput, View } from "react-native";
import { pedirOutfits } from "../servicios/api";
import { OCASIONES, dataUri, type Outfit, type Prenda } from "../tipos";
import { Boton } from "../componentes/Boton";
import { Chip } from "../componentes/Chip";
import { Muestras } from "../componentes/Muestras";
import { C, s } from "../estilos/tema";

export function Outfits({ prendas, onProbar }: { prendas: Prenda[]; onProbar: (p: Prenda[]) => void }) {
  const [ocasion, setOcasion] = useState(OCASIONES[0]);
  const [notas, setNotas] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [consejo, setConsejo] = useState("");

  const porId = new Map(prendas.map((p) => [p.id, p]));

  async function generar() {
    setError("");
    setCargando(true);
    try {
      const r = await pedirOutfits(prendas, ocasion, notas.trim() || undefined);
      setOutfits(r.outfits);
      setConsejo(r.faltaEnArmario);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setCargando(false);
    }
  }

  return (
    <ScrollView style={s.pantalla} contentContainerStyle={{ padding: 16 }}>
      <Text style={s.titulo}>Combinaciones</Text>
      <Text style={s.sub}>La IA combina tus prendas según sus colores y la ocasión.</Text>

      <Text style={s.h2}>¿Para qué ocasión?</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {OCASIONES.map((o) => (
          <Chip key={o} texto={o} activo={o === ocasion} onPress={() => setOcasion(o)} />
        ))}
      </View>

      <Text style={s.h2}>Detalles (opcional)</Text>
      <TextInput
        style={s.input}
        value={notas}
        onChangeText={setNotas}
        placeholder="Ej.: hace frío, cena en un restaurante elegante, quiero ir cómodo…"
        placeholderTextColor={C.suave}
        multiline
      />

      <View style={[s.fila, { marginTop: 16 }]}>
        <Boton
          titulo="✨ Crear conjuntos"
          onPress={generar}
          cargando={cargando}
          deshabilitado={prendas.length < 2}
        />
      </View>
      {prendas.length < 2 && <Text style={[s.sub, { marginTop: 8 }]}>Añade al menos 2 prendas al armario.</Text>}
      {!!error && <Text style={s.error}>{error}</Text>}

      {outfits.map((o, i) => {
        const items = o.prendaIds.map((id) => porId.get(id)).filter((p): p is Prenda => !!p);
        return (
          <View key={i} style={[s.tarjeta, { marginTop: i === 0 ? 20 : 0 }]}>
            <Text style={{ fontSize: 17, fontWeight: "700", color: C.texto }}>{o.nombre}</Text>
            <ScrollView horizontal contentContainerStyle={{ gap: 8, paddingVertical: 10 }}>
              {items.map((p) => (
                <View key={p.id} style={{ width: 90 }}>
                  <Image source={{ uri: dataUri(p.imagen) }} style={{ width: 90, height: 90, borderRadius: 8 }} />
                  <Text style={{ fontSize: 11, color: C.suave }} numberOfLines={2}>{p.descripcion}</Text>
                  <Muestras colores={p.colores} />
                </View>
              ))}
            </ScrollView>
            <Text style={{ color: C.texto }}>{o.explicacion}</Text>
            <Text style={{ color: C.suave, fontStyle: "italic", marginTop: 4 }}>🎨 {o.armoniaColor}</Text>
            <View style={[s.fila, { marginTop: 10 }]}>
              <Boton titulo="👤 Probármelo" sec onPress={() => onProbar(items)} />
            </View>
          </View>
        );
      })}
      {!!consejo && outfits.length > 0 && (
        <Text style={[s.sub, { marginTop: 4 }]}>💡 Te vendría bien: {consejo}</Text>
      )}
    </ScrollView>
  );
}
