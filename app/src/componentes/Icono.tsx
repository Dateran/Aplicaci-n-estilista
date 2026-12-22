import React from "react";
import Svg, { Circle, Ellipse, Path } from "react-native-svg";

const DIBUJOS = {
  inicio: <Path d="M4 11 12 4l8 7v9h-5.5v-6h-5v6H4v-9Z" />,
  percha: <Path d="M9 6a3 3 0 1 1 4.2 2.75c-.8.35-1.2.850-1.2 1.75L3 17c-1 .8-.5 2 .7 2h16.6c1.2 0 1.7-1.2.7-2l-9-6.5" />,
  combinar: <Path d="M9 3 3 6l1.5 4L7 9v5h10V9l2.5 1L21 6l-6-3c-.5 2-5.5 2-6 0ZM7 14l-1 7h4.5L12 17l1.5 4H18l-1-7" />,
  espejo: (
    <>
      <Ellipse cx={12} cy={9.5} rx={6} ry={7.5} />
      <Path d="M12 17v4M8 21h8M10 9l3-3" />
    </>
  ),
  camara: (
    <>
      <Path d="M3 8a1 1 0 0 1 1-1h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8Z" />
      <Circle cx={12} cy={13} r={3.5} />
    </>
  ),
  galeria: <Path d="M4 4h16v16H4V4Zm0 12 5-5 4 4 3-3 4 4M15.5 8.5h.01" />,
  atras: <Path d="M15 5l-7 7 7 7" />,
  siguiente: <Path d="M9 5l7 7-7 7" />,
  mas: <Path d="M12 5v14M5 12h14" />,
};
export type NombreIcono = keyof typeof DIBUJOS;

export function Icono({ nombre, color, tam = 24, trazo = 1.7 }: { nombre: NombreIcono; color: string; tam?: number; trazo?: number }) {
  return (
    <Svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={trazo} strokeLinecap="round" strokeLinejoin="round">
      {DIBUJOS[nombre]}
    </Svg>
  );
}
