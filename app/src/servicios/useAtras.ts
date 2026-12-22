import { useEffect, useRef } from "react";
import { BackHandler } from "react-native";

type Entrada = { nivel: number; volver: () => void };
const entradas = new Set<Entrada>();

// Un único oyente: primero se vuelve un paso dentro de la pantalla (nivel 1)
// y, si no hay pasos, se cambia de pestaña (nivel 0). Sin entradas, Android cierra la app.
export function irAtras(): boolean {
  const [primera] = [...entradas].sort((a, b) => b.nivel - a.nivel);
  primera?.volver();
  return !!primera;
}
BackHandler.addEventListener("hardwareBackPress", irAtras);

/** Conecta el botón "atrás" de Android mientras `activo` sea verdadero. */
export function useAtras(activo: boolean, volver: () => void, nivel = 1) {
  const actual = useRef(volver);
  useEffect(() => { actual.current = volver; });
  useEffect(() => {
    if (!activo) return;
    const entrada = { nivel, volver: () => actual.current() };
    entradas.add(entrada);
    return () => { entradas.delete(entrada); };
  }, [activo, nivel]);
}
