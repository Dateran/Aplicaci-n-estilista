import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { Platform } from "react-native";

/**
 * Abre la cámara o la galería y devuelve la foto reducida (máx. 1024 px) en JPEG base64.
 * Reducirla ahorra espacio en el móvil y hace las llamadas a la IA más rápidas y baratas.
 */
export async function elegirFoto(origen: "camara" | "galeria"): Promise<string | null> {
  const usarCamara = origen === "camara" && Platform.OS !== "web";
  if (usarCamara) {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return null;
  }
  const opciones: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], quality: 1 };
  const r = usarCamara
    ? await ImagePicker.launchCameraAsync(opciones)
    : await ImagePicker.launchImageLibraryAsync(opciones);
  if (r.canceled || !r.assets?.[0]) return null;

  const asset = r.assets[0];
  const ctx = ImageManipulator.manipulate(asset.uri);
  if ((asset.width ?? 0) >= (asset.height ?? 0)) ctx.resize({ width: Math.min(asset.width || 1024, 1024) });
  else ctx.resize({ height: Math.min(asset.height || 1024, 1024) });
  const img = await ctx.renderAsync();
  const out = await img.saveAsync({ format: SaveFormat.JPEG, compress: 0.75, base64: true });
  return out.base64 ?? null;
}
