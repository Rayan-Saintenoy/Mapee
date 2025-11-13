import React, { useState } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  Text,
  Alert,
  ScrollView,
  Image,
  TouchableOpacity,
} from "react-native";
import ButtonSwitchComponent from "@/src/components/Buttons/ButtonSwitchComponent";
import InputComponent from "@/src/components/InputComponent";
import ButtonFunctionComponent from "@/src/components/Buttons/ButtonFunctionComponent";
import { AxiosInstance } from "@/src/configs/axios_config";

type EditToiletContentProps = {
  photos: {
    ID: string;
    data: string;
    mimeType: string;
    username: string;
  }[];
  toilet: {
    title: string;
    isPublic: boolean;
    isFree: boolean;
    isDry: boolean;
    isHandicap: boolean;
    babyCabin: boolean;
    price: number;
    isUsable: boolean;
  };
  address: string;
  toiletId: string;
  onCancel: () => void;
  onSaved: () => void;
};

const EditToiletContent = ({
  photos,
  toilet,
  address,
  toiletId,
  onCancel,
  onSaved,
}: EditToiletContentProps) => {
  const [title, setTitle] = useState(toilet.title);
  const [isPublic, setIsPublic] = useState(toilet.isPublic);
  const [isFree, setIsFree] = useState(toilet.isFree);
  const [isDry, setIsDry] = useState(toilet.isDry);
  const [isHandicap, setIsHandicap] = useState(toilet.isHandicap);
  const [babyCabin, setBabyCabin] = useState(toilet.babyCabin);
  const [price, setPrice] = useState(toilet.price);
  const [isUsable, setIsUsable] = useState(toilet.isUsable);
  const [selectedPhotos, setSelectedPhoto] = useState<string[]>([]);

  const handleConfirm = async () => {
    try {
      await AxiosInstance.put(`api/toilets/${toiletId}`, {
        title,
        isPublic,
        isFree,
        isHandicap,
        babyCabin,
        isDry: isDry,
        price: isFree ? 0 : price,
        isUsable,
      });
      onSaved();
    } catch (error) {
      Alert.alert("Erreur", "Impossible de sauvegarder les modifications.");
    }
  };

  const deletePhoto = async () => {
    if (!selectedPhotos) {
      Alert.alert("Erreur", "Vous n'avez pas sélectionné de photo.");
      return;
    }

    for (const IDPhoto of selectedPhotos) {
      try {
        await AxiosInstance.delete(`api/photos/${IDPhoto}`);
      } catch (error) {
        console.error("Erreur lors de la suppression de la photo:", error);
        Alert.alert("Erreur", "Impossible de supprimer cette photo");
      }
    }
    setSelectedPhoto([]);
  };

  return (
    <View style={modal.content}>
      <ScrollView>
        <Text style={modal.address}>{address}</Text>
        <View style={modal.input}>
          <InputComponent
            placeholder="Nom des toilettes"
            value={title}
            type="text"
            onChangeText={setTitle}
          />
        </View>
        <View style={modal.containerSwitch}>
          <ButtonSwitchComponent
            text="Public"
            buttonActive={isPublic}
            onPress={() => setIsPublic(!isPublic)}
          />
          <ButtonSwitchComponent
            text="Gratuit"
            buttonActive={isFree}
            onPress={() => setIsFree(!isFree)}
          />
          <ButtonSwitchComponent
            text="Accès à l'eau"
            buttonActive={isDry}
            onPress={() => setIsDry(!isDry)}
          />
          <ButtonSwitchComponent
            text="Utilisable"
            buttonActive={isUsable}
            onPress={() => setIsUsable(!isUsable)}
          />
          <ButtonSwitchComponent
            text="Handicapé"
            buttonActive={isHandicap}
            onPress={() => setIsHandicap(!isHandicap)}
          />
          <ButtonSwitchComponent
            text="Table à langer"
            buttonActive={babyCabin}
            onPress={() => setBabyCabin(!babyCabin)}
          />
        </View>
        {!isFree && (
          <View style={modal.input}>
            <InputComponent
              placeholder="Prix (€)"
              value={price.toString()}
              type="number"
              onChangeText={(text) => setPrice(Number(text))}
            />
          </View>
        )}
        {/* Ligne séparatrice */}
        <View
          style={{
            borderBottomColor: "#E0E0E0",
            borderBottomWidth: 1,
            marginVertical: 20,
          }}
        />
        <Text style={modal.title}>Vos photos</Text>
        <Text style={{ paddingBottom: 10 }}>
          Sélectionnez les photos à supprimer :
        </Text>
        {photos.length > 0 ? (
          <FlatList
            data={photos}
            keyExtractor={(_, index) => index.toString()}
            numColumns={2}
            scrollEnabled={false}
            renderItem={({ item }) => {
              const isSelected = selectedPhotos.includes(item.ID);

              return (
                <TouchableOpacity
                  style={{ flex: 1, padding: 1 }}
                  onPress={() => {
                    if (!selectedPhotos.includes(item.ID)) {
                      setSelectedPhoto([...selectedPhotos, item.ID]);
                    } else {
                      setSelectedPhoto(
                        selectedPhotos.filter((photoId) => photoId !== item.ID),
                      );
                    }
                  }}
                >
                  <Image
                    source={{
                      uri: `data:${item.mimeType};base64,${item.data}`,
                    }}
                    style={[
                      modal.photo,
                      isSelected ? modal.photoSelected : modal.photoDefault,
                    ]}
                  />
                </TouchableOpacity>
              );
            }}
          />
        ) : (
          <Text>Vous n'avez pas encore ajouté de photo pour l’instant.</Text>
        )}
      </ScrollView>

      <View style={modal.containerButton}>
        <ButtonFunctionComponent
          text="Annuler"
          color="red"
          functionAction={() => {
            Alert.alert(
              "Annuler les modifications",
              "Si vous quittez, vos modifications seront perdues. Continuer ?",
              [
                {
                  text: "Rester",
                  style: "cancel",
                },
                {
                  text: "Quitter",
                  style: "destructive",
                  onPress: () => {
                    onCancel();
                    setSelectedPhoto([]);
                  },
                },
              ],
            );
          }}
        />
        <ButtonFunctionComponent
          text="Enregistrer"
          color="green"
          functionAction={() => {
            if (selectedPhotos.length > 0) {
              Alert.alert(
                "Confirmer la suppression",
                "Vous êtes sur le point de modifier les informations des toilettes et de supprimer des photos, êtes-vous sûr de vouloir continuer ?",
                [
                  {
                    text: "Annuler",
                    style: "cancel",
                  },
                  {
                    text: "Oui, supprimer",
                    style: "destructive",
                    onPress: () => {
                      deletePhoto();
                      handleConfirm();
                    },
                  },
                ],
              );
            } else {
              Alert.alert(
                "Confirmer les modifications",
                "Vous êtes sur le point de modifier les informations de ces toilettes, voulez-vous continuer ?",
                [
                  {
                    text: "Annuler",
                    style: "cancel",
                  },
                  {
                    text: "Oui, enregistrer",
                    style: "destructive",
                    onPress: () => {
                      handleConfirm();
                    },
                  },
                ],
              );
            }
          }}
        />
      </View>
    </View>
  );
};

const modal = StyleSheet.create({
  content: {
    flex: 1,
    padding: 20,
  },
  address: {
    fontSize: 16,
    color: "gray",
    marginBottom: 10,
    textAlign: "left",
  },
  title: {
    fontSize: 22,
    color: "black",
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    marginBottom: 20,
  },
  containerSwitch: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 20,
    marginBottom: 20,
  },
  containerButton: {
    borderTopColor: "#E0E0E0",
    borderTopWidth: 1,
    paddingTop: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  photo: {
    width: "100%",
    height: 150,
  },
  photoSelected: {
    borderWidth: 3,
    borderColor: "red",
  },
  photoDefault: {
    borderWidth: 1,
    borderColor: "gray",
  },
});

export default EditToiletContent;
