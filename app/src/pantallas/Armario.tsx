import React, { useState } from "react";
import { Alert, Image, Platform, Pressable, Text, View } from "react-native";
import { Boton, Enlace } from "../componentes/Boton";
import { Cargando, Fallo } from "../componentes/Estado";
import { Fila } from "../componentes/Fila";
import { Foto } from "../componentes/Foto";
import { Pantalla } from "../componentes/Pantalla";
import { C, F, RADIO, colorSeguro, s } from "../estilos/tema";
import { clasificar } from "../servicios/api";
import { elegirFoto } from "../servicios/foto";
import { useAtras } from "../servicios/useAtras";
import { ETIQUETA_FORMALIDAD, ETIQUETA_ZONA, dataUri, nombreCategoria, type Prenda } from "../tipos";

export type VistaArmario =
  | { tipo: "apartados" }
  | { tipo: "zona"; zona: Prenda["zona"] }
  | { tipo: "prenda"; id: string }
  | { tipo: "nueva" };

const ZONAS = Object.keys(ETIQUETA_ZONA) as Prenda["zona"][];
const mayus = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const cuantas = (n: number) => (n === 1 ? "1 prenda" : `${n} prendas`);

function confirmar(msg: string, si: () => void) {
  if (Platform.OS === "web") {
    if (window.confirm(msg)) si();
  } else {
    Alert.alert("Quitar prenda", msg, [{ text: "Cancelar", style: "cancel" }, { text: "Quitar", style: "destructive", onPress: si }]);
  }
}

function Dato({ nombre, valor, colores }: { nombre: string; valor: string; colores?: string[] }) {
  if (!valor) return null;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderColor: C.linea }}>
      <Text style={[s.suave, { width: 96 }]}>{nombre}</Text>
      <Text style={[s.texto, { flex: 1 }]}>{mayus(valor)}</Text>
      {colores?.map((c, i) => <View key={i} style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: c, borderWidth: 1, borderColor: C.linea }} />)}
    </View>
  );
}

export function Armario({ prendas, anadir, quitar, vista, setVista, activa }: {
  prendas: Prenda[];
  anadir: (p: Prenda) => void;
  quitar: (id: string) => void;
  vista: VistaArmario;
  setVista: (v: VistaArmario | ((v: VistaArmario) => VistaArmario)) => void;
  activa: boolean;
}) {
  const [analizando, setAnalizando] = useState<string | null>(null);
  const [error, setError] = useState("");

  const abierta = vista.tipo === "prenda" ? prendas.find((p) => p.id === vista.id) : undefined;
  const enRaiz = vista.tipo === "apartados";
  function volver() {
    setError("");
    setVista(abierta ? { tipo: "zona", zona: abierta.zona } : { tipo: "apartados" });
  }
  useAtras(activa && !enRaiz, volver);

  async function nueva(origen: "camara" | "galeria") {
    setError("");
    const b64 = await elegirFoto(origen);
    if (!b64) return;
    setAnalizando(b64);
    try {
      const info = await clasificar(b64);
      const prenda: Prenda = { ...info, id: Date.now().toString(36), imagen: b64, creada: Date.now() };
      anadir(prenda);
      // Solo salta a la ficha si sigue esperando en esta pantalla.
      setVista((v) => (v.tipo === "nueva" ? { tipo: "prenda", id: prenda.id } : v));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setAnalizando(null);
    }
  }

  if (vista.tipo === "nueva") {
    return (
      <Pantalla key="nueva" titulo={analizando ? "Un momento" : "Nueva prenda"} onAtras={volver}>
        {analizando ? (
          <>
            <Image source={{ uri: dataUri(analizando) }} accessibilityLabel="Foto de la prenda" resizeMode="cover" style={{ width: "100%", aspectRatio: 1, borderRadius: RADIO, backgroundColor: C.hielo }} />
            <Cargando titulo="Mirando qué es" texto="Tipo, color y estilo" />
          </>
        ) : (
          <View style={{ gap: 12 }}>
            <Text style={[s.suave, { marginBottom: 12 }]}>Ponla sobre un fondo liso y con buena luz. Se guardará sola en su apartado.</Text>
            <Fallo texto={error} />
            <Boton titulo="Hacer foto" icono="camara" onPress={() => nueva("camara")} />
            <Boton titulo="Elegir de la galería" icono="galeria" tipo="suave" onPress={() => nueva("galeria")} />
          </View>
        )}
      </Pantalla>
    );
  }

  if (abierta) {
    return (
      <Pantalla key={abierta.id} titulo={nombreCategoria(abierta.categoria)} onAtras={volver}>
        <Foto prenda={abierta} />
        <Text style={[s.texto, { marginTop: 16, marginBottom: 8 }]}>{mayus(abierta.descripcion)}</Text>
        <Dato nombre="Color" valor={abierta.colores.map((c) => c.nombre).join(", ")} colores={abierta.colores.map((c) => colorSeguro(c.hex))} />
        <Dato nombre="Estilo" valor={abierta.estilo} />
        <Dato nombre="Ocasión" valor={ETIQUETA_FORMALIDAD[abierta.formalidad - 1] ?? ""} />
        <Dato nombre="Temporada" valor={abierta.temporada} />
        <View style={{ marginTop: 16 }}>
          <Enlace
            titulo="Quitar del armario"
            color={C.cereza}
            onPress={() =>
              confirmar(`¿Quitar "${abierta.descripcion}" de tu armario?`, () => {
                const quedan = prendas.some((p) => p.zona === abierta.zona && p.id !== abierta.id);
                setVista(quedan ? { tipo: "zona", zona: abierta.zona } : { tipo: "apartados" });
                quitar(abierta.id);
              })
            }
          />
        </View>
      </Pantalla>
    );
  }

  const accion = { icono: "mas" as const, etiqueta: "Añadir prenda", onPress: () => setVista({ tipo: "nueva" }) };

  if (vista.tipo === "zona") {
    return (
      <Pantalla key={vista.zona} titulo={ETIQUETA_ZONA[vista.zona]} onAtras={volver} accion={accion}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: -6 }}>
          {prendas.filter((p) => p.zona === vista.zona).map((p) => (
            <Pressable key={p.id} onPress={() => setVista({ tipo: "prenda", id: p.id })} accessibilityRole="button" accessibilityLabel={p.descripcion} style={{ width: "50%", paddingHorizontal: 6, paddingBottom: 22 }}>
              <Foto prenda={p} proporcion={4 / 5} />
              <Text style={{ fontFamily: F.titulo, fontSize: 17, lineHeight: 23, color: C.tinta, marginTop: 8 }}>{nombreCategoria(p.categoria)}</Text>
              <Text numberOfLines={1} style={[s.suave, { fontSize: 15, lineHeight: 21 }]}>{mayus(p.colores[0]?.nombre ?? "")}</Text>
            </Pressable>
          ))}
        </View>
      </Pantalla>
    );
  }

  const conRopa = ZONAS.filter((z) => prendas.some((p) => p.zona === z));
  return (
    <Pantalla key="apartados" titulo="Armario" accion={prendas.length ? accion : undefined}>
      {prendas.length === 0 ? (
        <>
          <Text style={[s.suave, { marginBottom: 24 }]}>Haz una foto a tu ropa y se ordena sola por apartados: camisetas, pantalones, zapatillas…</Text>
          <Boton titulo="Añadir mi primera prenda" onPress={accion.onPress} />
        </>
      ) : (
        conRopa.map((z) => {
          const suyas = prendas.filter((p) => p.zona === z);
          return <Fila key={z} titulo={ETIQUETA_ZONA[z]} detalle={cuantas(suyas.length)} fotos={suyas.slice(0, 3)} onPress={() => setVista({ tipo: "zona", zona: z })} />;
        })
      )}
    </Pantalla>
  );
}
