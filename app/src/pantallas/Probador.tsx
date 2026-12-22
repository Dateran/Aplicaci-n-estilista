import React, { useEffect, useRef, useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { Boton, Enlace } from "../componentes/Boton";
import { Cargando, Fallo } from "../componentes/Estado";
import { Foto } from "../componentes/Foto";
import { Pantalla } from "../componentes/Pantalla";
import { C, F, RADIO, s } from "../estilos/tema";
import { probarConjunto } from "../servicios/api";
import { elegirFoto } from "../servicios/foto";
import { useAtras } from "../servicios/useAtras";
import { dataUri, type Prenda } from "../tipos";

export function Probador({ persona, setPersona, conjunto, onCombinar, activa }: {
  persona: string | null;
  setPersona: (b64: string) => void;
  conjunto: Prenda[];
  onCombinar: () => void;
  activa: boolean;
}) {
  const [cambiando, setCambiando] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState<string | null>(null);
  const [verAntes, setVerAntes] = useState(false);
  const intento = useRef(0); // descarta respuestas de un conjunto o foto anteriores

  function reiniciar() {
    intento.current++;
    setResultado(null);
    setVerAntes(false);
    setError("");
    setCargando(false);
  }
  useEffect(reiniciar, [conjunto]);
  useAtras(activa && cambiando, () => setCambiando(false));

  async function subir(origen: "camara" | "galeria") {
    const b64 = await elegirFoto(origen);
    if (!b64) return;
    setPersona(b64);
    reiniciar();
    setCambiando(false);
  }

  async function probar() {
    if (!persona) return;
    const este = ++intento.current;
    setError("");
    setCargando(true);
    try {
      const r = await probarConjunto(persona, conjunto);
      if (este !== intento.current) return;
      setResultado(r.imageUrl);
      setVerAntes(false);
    } catch (e) {
      if (este === intento.current) setError(e instanceof Error ? e.message : String(e));
    } finally {
      if (este === intento.current) setCargando(false);
    }
  }

  if (!persona || cambiando) {
    return (
      <Pantalla key="foto" titulo="Tu foto" onAtras={cambiando ? () => setCambiando(false) : undefined}>
        <Text style={[s.suave, { marginBottom: 24 }]}>De cuerpo entero, de frente y con buena luz. Solo tienes que subirla una vez.</Text>
        <View style={{ gap: 12 }}>
          <Boton titulo="Hacer foto" icono="camara" onPress={() => subir("camara")} />
          <Boton titulo="Elegir de la galería" icono="galeria" tipo="suave" onPress={() => subir("galeria")} />
        </View>
      </Pantalla>
    );
  }

  const conRopa = conjunto.length > 0;
  return (
    <Pantalla key="probador" titulo="Probador">
      <View>
        <Image
          source={{ uri: resultado && !verAntes ? resultado : dataUri(persona) }}
          accessibilityLabel={resultado && !verAntes ? "Tú con el conjunto puesto" : "Tu foto"}
          resizeMode="cover"
          style={{ width: "100%", aspectRatio: 4 / 5, borderRadius: RADIO, backgroundColor: C.hielo }}
        />
        {cargando && (
          <View style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, borderRadius: RADIO, backgroundColor: "rgba(255,255,255,0.88)", justifyContent: "center" }}>
            <Cargando titulo="Cambiándote de ropa" texto="Puede tardar un minuto" />
          </View>
        )}
      </View>

      {resultado && (
        <View style={{ flexDirection: "row", marginTop: 8 }}>
          {[true, false].map((antes) => {
            const activo = verAntes === antes;
            return (
              <Pressable key={String(antes)} onPress={() => setVerAntes(antes)} accessibilityRole="button" accessibilityState={{ selected: activo }} style={{ flex: 1, minHeight: 48, alignItems: "center", justifyContent: "center", borderBottomWidth: 2, borderColor: activo ? C.cereza : C.linea }}>
                <Text style={{ fontFamily: F.titulo, fontSize: 17, color: activo ? C.cereza : C.gris }}>{antes ? "Antes" : "Después"}</Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {conRopa && !resultado && (
        <View style={{ flexDirection: "row", gap: 6, marginTop: 12 }}>
          {conjunto.map((p) => <View key={p.id} style={{ flex: 1, maxWidth: 72 }}><Foto prenda={p} /></View>)}
        </View>
      )}

      <View style={{ marginTop: 16 }}>
        <Fallo texto={error} />
        {!conRopa || resultado ? (
          <>
            {!conRopa && <Text style={[s.suave, { marginBottom: 14 }]}>Tu foto está lista. Ahora elige qué ponerte.</Text>}
            <Boton titulo={resultado ? "Ver más conjuntos" : "Elegir un conjunto"} onPress={onCombinar} />
          </>
        ) : (
          <Boton titulo="Ponérmelo" onPress={probar} deshabilitado={cargando} />
        )}
        {resultado && !cargando && <Enlace titulo="Repetir la prueba" onPress={probar} />}
        {!cargando && <Enlace titulo="Cambiar mi foto" onPress={() => setCambiando(true)} />}
      </View>
    </Pantalla>
  );
}
