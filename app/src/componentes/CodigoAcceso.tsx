import React, { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Text, TextInput, View } from "react-native";
import { C, F, RADIO, s } from "../estilos/tema";
import { alPedirCodigo } from "../servicios/api";
import { Boton, Enlace } from "./Boton";

/** Ventana que aparece cuando el servidor pide el código de acceso. */
export function CodigoAcceso() {
  const [pide, setPide] = useState<{ incorrecto: boolean } | null>(null);
  const [codigo, setCodigo] = useState("");
  const responder = useRef<(c: string | null) => void>(() => {});

  useEffect(() => alPedirCodigo((incorrecto) => new Promise((resolver) => {
    responder.current = resolver;
    setCodigo("");
    setPide({ incorrecto });
  })), []);

  const cerrar = (c: string | null) => {
    setPide(null);
    responder.current(c);
  };
  const enviar = () => { if (codigo.trim()) cerrar(codigo.trim()); };

  return (
    <Modal visible={!!pide} transparent animationType="fade" onRequestClose={() => cerrar(null)}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, justifyContent: "center", padding: 20, backgroundColor: "rgba(30,13,19,0.6)" }}>
        <View style={{ width: "100%", maxWidth: 420, alignSelf: "center", backgroundColor: C.blanco, borderRadius: RADIO, padding: 24 }}>
          <Text accessibilityRole="header" style={s.h2}>Código de acceso</Text>
          <Text style={[s.suave, { marginTop: 6, marginBottom: 16 }]}>Hace falta para usar la IA. Solo tienes que ponerlo una vez.</Text>
          <TextInput
            style={{ fontFamily: F.texto, fontSize: 17, color: C.tinta, backgroundColor: C.hielo, borderRadius: RADIO, paddingHorizontal: 16, minHeight: 54, marginBottom: 12 }}
            value={codigo}
            onChangeText={setCodigo}
            onSubmitEditing={enviar}
            accessibilityLabel="Código de acceso"
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
            autoFocus
          />
          {pide?.incorrecto && <Text accessibilityRole="alert" style={[s.texto, { color: C.cereza, marginBottom: 12 }]}>Ese código no es correcto.</Text>}
          <Boton titulo="Entrar" onPress={enviar} deshabilitado={!codigo.trim()} />
          <Enlace titulo="Ahora no" onPress={() => cerrar(null)} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
