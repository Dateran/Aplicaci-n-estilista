import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Prenda } from "../tipos";

const K_ARMARIO = "armario.v1";
const K_PERSONA = "persona.v1";
const K_CODIGO = "codigo.v1";

export async function cargarArmario(): Promise<Prenda[]> {
  const raw = await AsyncStorage.getItem(K_ARMARIO);
  return raw ? JSON.parse(raw) : [];
}
export const guardarArmario = (p: Prenda[]) => AsyncStorage.setItem(K_ARMARIO, JSON.stringify(p));

export const cargarPersona = () => AsyncStorage.getItem(K_PERSONA);
export const guardarPersona = (b64: string) => AsyncStorage.setItem(K_PERSONA, b64);

export const cargarCodigo = () => AsyncStorage.getItem(K_CODIGO);
export const guardarCodigo = (c: string) => AsyncStorage.setItem(K_CODIGO, c);
