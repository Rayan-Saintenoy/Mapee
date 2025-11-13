import * as MediaLibrary from "expo-media-library";
import { Alert } from "react-native";

export const requestMediaLibraryPermission = async (): Promise<boolean> => {
  const { status, canAskAgain } = await MediaLibrary.getPermissionsAsync();

  if (status === "granted") return true;

  if (canAskAgain) {
    const { status: newStatus } = await MediaLibrary.requestPermissionsAsync();
    if (newStatus === "granted") return true;
  }

  Alert.alert(
    "Permission requise",
    "L'application a besoin d'accéder à la galerie pour sélectionner des photos.",
  );
  return false;
};
