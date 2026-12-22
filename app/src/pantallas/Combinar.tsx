import React, { useRef, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Boton, Enlace } from "../componentes/Boton";
import { Cargando, Fallo } from "../componentes/Estado";
import { Fila } from "../componentes/Fila";
import { Foto } from "../componentes/Foto";
import { Icono } from "../componentes/Icono";
import { Pantalla } from "../componentes/Pantalla";
import { C, F, RADIO, s } from "../estilos/tema";
import { pedirOutfits } from "../servicios/api";
import { useAtras } from "../servicios/useAtras";
import { OCASIONES, type Outfit, type Prenda } from "../tipos";

type Paso = "plan" | "detalles" | "resultado";

function Flecha({ hacia, onPress, off }: { hacia: "atras" | "siguiente"; onPress: () => void; off: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={off} accessibilityRole="button" accessibilityLabel={hacia === "atras" ? "Conjunto anterior" : "Conjunto siguiente"} accessibilityState={{ disabled: off }} style={{ width: 48, height: 48, borderRadius: RADIO, alignItems: "center", justifyContent: "center", backgroundColor: C.hielo, opacity: off ? 0.4 : 1 }}>
      <Icono nombre={hacia} color={C.tinta} tam={22} />
    </Pressable>
  );
}

/** Con número impar, una prenda en grande y dos al lado; el resto, de dos en dos. */
function Collage({ items }: { items: Prenda[] }) {
  if (items.length === 1) return <Foto prenda={items[0]} />;
  const impar = items.length % 2 === 1;
  const resto = impar ? items.slice(3) : items;
  return (
    <View style={{ gap: 6 }}>
      {impar && (
        <View style={{ flexDirection: "row", gap: 6 }}>
          <View style={{ flex: 1.6 }}><Foto prenda={items[0]} llenar /></View>
          <View style={{ flex: 1, gap: 6 }}>
            <Foto prenda={items[1]} />
            <Foto prenda={items[2]} />
          </View>
        </View>
      )}
      {resto.map((p, i) => i % 2 === 0 && (
        <View key={p.id} style={{ flexDirection: "row", gap: 6 }}>
          <View style={{ flex: 1 }}><Foto prenda={p} proporcion={1.1} /></View>
          <View style={{ flex: 1 }}><Foto prenda={resto[i + 1]} proporcion={1.1} /></View>
        </View>
      ))}
    </View>
  );
}

export function Combinar({ prendas, onProbar, onNueva, activa }: {
  prendas: Prenda[];
  onProbar: (p: Prenda[]) => void;
  onNueva: () => void;
  activa: boolean;
}) {
  const [paso, setPaso] = useState<Paso>("plan");
  const [ocasion, setOcasion] = useState("");
  const [notas, setNotas] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [consejo, setConsejo] = useState("");
  const [indice, setIndice] = useState(0);
  const [porque, setPorque] = useState(false);
  const intento = useRef(0); // si vuelves atrás, se ignora la respuesta pendiente

  function volver() {
    intento.current++;
    setCargando(false);
    setError("");
    setPaso(paso === "resultado" ? "detalles" : "plan");
  }
  useAtras(activa && paso !== "plan", volver);

  async function generar() {
    const este = ++intento.current;
    setError("");
    setCargando(true);
    try {
      const r = await pedirOutfits(prendas, ocasion, notas.trim() || undefined);
      if (este !== intento.current) return;
      if (r.outfits.length === 0) throw new Error("No ha salido ningún conjunto con esta ropa. Añade más prendas o cambia el plan.");
      setOutfits(r.outfits);
      setConsejo(r.faltaEnArmario);
      setIndice(0);
      setPorque(false);
      setPaso("resultado");
    } catch (e) {
      if (este === intento.current) setError(e instanceof Error ? e.message : String(e));
    } finally {
      if (este === intento.current) setCargando(false);
    }
  }

  if (prendas.length < 2) {
    return (
      <Pantalla titulo="Combinar">
        <Text style={[s.suave, { marginBottom: 24 }]}>Necesitas al menos dos prendas en tu armario para crear un conjunto.</Text>
        <Boton titulo="Añadir una prenda" onPress={onNueva} />
      </Pantalla>
    );
  }

  if (paso === "plan") {
    return (
      <Pantalla key="plan" titulo="¿Qué plan tienes?">
        {OCASIONES.map((o) => (
          <Fila key={o} titulo={o} onPress={() => { setOcasion(o); setPaso("detalles"); }} />
        ))}
      </Pantalla>
    );
  }

  if (paso === "detalles") {
    return (
      <Pantalla key="detalles" titulo={cargando ? ocasion : `${ocasion}, ¿algún detalle?`} onAtras={volver}>
        {cargando ? (
          <View style={{ flex: 1, justifyContent: "center", minHeight: 320 }}>
            <Cargando titulo="Buscando en tu armario" texto="Tarda unos segundos" />
          </View>
        ) : (
          <>
            <Text style={[s.suave, { marginBottom: 16 }]}>Cuéntanos qué tiempo hace o cómo quieres ir. También puedes dejarlo en blanco.</Text>
            <TextInput
              style={{ fontFamily: F.texto, fontSize: 17, lineHeight: 25, color: C.tinta, backgroundColor: C.hielo, borderRadius: RADIO, padding: 16, minHeight: 120, textAlignVertical: "top", marginBottom: 16 }}
              value={notas}
              onChangeText={setNotas}
              accessibilityLabel="Detalles del plan, opcional"
              placeholder="Hace frío y quiero ir cómodo"
              placeholderTextColor={C.gris}
              multiline
            />
            <Fallo texto={error} />
            <Boton titulo="Crear conjuntos" onPress={generar} />
          </>
        )}
      </Pantalla>
    );
  }

  const o = outfits[indice];
  const porId = new Map(prendas.map((p) => [p.id, p]));
  const items = o.prendaIds.map((id) => porId.get(id)).filter((p): p is Prenda => !!p);
  const ir = (i: number) => { setIndice(i); setPorque(false); };
  return (
    <Pantalla key={`resultado-${indice}`} titulo={o.nombre} onAtras={volver}>
      <Collage items={items} />
      <Text style={[s.texto, { marginTop: 18 }]}>{o.explicacion}</Text>
      {porque && <Text style={[s.suave, { marginTop: 10 }]}>{o.armoniaColor}</Text>}
      {!porque && !!o.armoniaColor && (
        <View style={{ alignItems: "flex-start" }}><Enlace titulo="Por qué combinan los colores" onPress={() => setPorque(true)} /></View>
      )}
      <View style={{ marginTop: 14 }}>
        <Boton titulo="Probármelo" onPress={() => onProbar(items)} deshabilitado={items.length === 0} />
      </View>
      {outfits.length > 1 && (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 14 }}>
          <Flecha hacia="atras" onPress={() => ir(indice - 1)} off={indice === 0} />
          <Text style={s.suave}>{indice + 1} de {outfits.length}</Text>
          <Flecha hacia="siguiente" onPress={() => ir(indice + 1)} off={indice === outfits.length - 1} />
        </View>
      )}
      {!!consejo && indice === outfits.length - 1 && (
        <View style={{ marginTop: 28, paddingTop: 20, borderTopWidth: 1, borderColor: C.linea }}>
          <Text style={s.h2}>Te vendría bien</Text>
          <Text style={[s.suave, { marginTop: 4 }]}>{consejo}</Text>
        </View>
      )}
    </Pantalla>
  );
}
