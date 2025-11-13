import Icon from "@expo/vector-icons/MaterialIcons";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import {
  Alert,
  Image,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { AxiosInstance } from "../configs/axios_config";

interface AddPhotoModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  IDToilet: number;
  IDUser: number;
}

const getMimeType = (uri: string): string => {
  const extension = uri.split(".").pop()?.toLowerCase();
  switch (extension) {
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "png":
      return "image/png";
    case "gif":
      return "image/gif";
    case "webp":
      return "image/webp";
    default:
      return "image/jpeg";
  }
};

const AddPhotoModal: React.FC<AddPhotoModalProps> = ({
  visible,
  onClose,
  title,
  IDToilet,
  IDUser,
}) => {
  const [selectedPhoto, setSelectedPhoto] = useState<{
    base64: string;
    mimeType: string;
    fileName: string;
  } | null>(null);

  const [filename, setFilename] = useState("");
  const [loading, setLoading] = useState(false);

  const openImagePicker = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission refusée",
        "Impossible d'accéder à la galerie sans permission.",
      );
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        base64: true,
        quality: 0.8,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      const asset = result.assets[0];

      if (!asset.base64 || !asset.uri) {
        Alert.alert("Erreur", "Impossible de récupérer la photo sélectionnée.");
        return;
      }

      const mimeType = getMimeType(asset.uri);

      setSelectedPhoto({
        base64: asset.base64,
        mimeType,
        fileName: asset.fileName || "",
      });
      setFilename(asset.fileName || "");
    } catch (error) {
      console.error("Erreur ouverture image :", error);
      Alert.alert("Erreur", "Impossible d'ouvrir la galerie.");
    }
  };

  const uploadPhoto = async () => {
    if (!selectedPhoto) return;

    setLoading(true);
    try {
      await AxiosInstance.post("api/photos", {
        title: "Toilette: " + title,
        data: selectedPhoto.base64,
        mimeType: selectedPhoto.mimeType,
        fileName: selectedPhoto.fileName,
        IDToilet,
        IDUser,
        createdAt: new Date(),
      });

      Alert.alert("Succès", "Photo ajoutée avec succès !");
      resetAndClose();
    } catch (error) {
      console.error("Erreur ajout photo :", error);
      Alert.alert("Erreur", "Impossible d'ajouter la photo.");
    } finally {
      setLoading(false);
    }
  };

  const resetAndClose = () => {
    setSelectedPhoto(null);
    setFilename("");
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          {!selectedPhoto ? (
            <>
              <Text style={styles.header}>Ajouter une photo</Text>
              <TouchableOpacity
                style={styles.button}
                onPress={openImagePicker}
                disabled={loading}
              >
                <Icon name="photo-library" size={40} color="#fff" />
                <Text style={styles.buttonText}>Choisir une photo</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={onClose}
                disabled={loading}
              >
                <Text style={styles.buttonText}>Annuler</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.header}>Confirmer l'ajout</Text>
              <Image
                source={{
                  uri: `data:${selectedPhoto.mimeType};base64,${selectedPhoto.base64}`,
                }}
                style={styles.previewImage}
                resizeMode="cover"
              />
              <TextInput
                style={styles.input}
                value={filename}
                onChangeText={setFilename}
                placeholder="Titre de la photo"
              />

              <TouchableOpacity
                style={[styles.button, loading && { opacity: 0.7 }]}
                onPress={uploadPhoto}
                disabled={loading}
              >
                <Text style={styles.buttonText}>
                  {loading ? "Envoi en cours..." : "Confirmer"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => {
                  setSelectedPhoto(null);
                  setFilename("");
                }}
                disabled={loading}
              >
                <Text style={styles.buttonText}>Annuler</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    backgroundColor: "#fff",
    width: "85%",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
  },
  header: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#2b48ba",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginVertical: 10,
    width: "100%",
  },
  cancelButton: {
    backgroundColor: "#d9534f",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
    marginLeft: 10,
  },
  previewImage: {
    width: "100%",
    height: 200,
    borderRadius: 8,
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    width: "100%",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 15,
  },
});

export default AddPhotoModal;
