import ButtonFunctionComponent from "@/src/components/Buttons/ButtonFunctionComponent";
import ButtonSwitchComponent from "@/src/components/Buttons/ButtonSwitchComponent";
import InputComponent from "@/src/components/InputComponent";
import { AxiosInstance } from "@/src/configs/axios_config";
import AntDesign from "@expo/vector-icons/AntDesign";
import React, { useEffect, useState } from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { LatLng, Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";

type CreateToiletModalProps = {
  creationModalVisible: boolean;
  setCreationModalVisible: (visible: boolean) => void;
  currentLocation: {
    latitude: number;
    longitude: number;
  };
  title: string;
  isPublic: boolean;
  isFree: boolean;
  hasWaterAccess: boolean;
  isUsable: boolean;
  isHandicappedAccessible: boolean;
  hasBabyChangingTable: boolean;
  moyenne: number;
  IDUser: string;
  getToilets: () => Promise<void>;
};

const CreateToiletModal = ({
  creationModalVisible,
  setCreationModalVisible,
  currentLocation,
}: CreateToiletModalProps) => {
  const [title, setTitle] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [isFree, setIsFree] = useState(true);
  const [isDry, setIsDry] = useState(false);
  const [isUsable, setIsUsable] = useState(false);
  const [isHandicappedAccessible, setIsHandicappedAccessible] = useState(false);
  const [hasBabyChangingTable, setHasBabyChangingTable] = useState(false);
  const [IDUser, setIDUser] = useState("");
  const [price, setPrice] = useState<number>(0);

  const handleModalClose = () => setCreationModalVisible(false);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await AxiosInstance.get("api/users/me");
        setIDUser(response.data.ID);
      } catch (error) {
        console.error(
          "Erreur lors de la récupération des données utilisateur :",
          error,
        );
      }
    };
    fetchUserData();
  }, []);

  const handleConfirm = async () => {
    if (!title) {
      alert("Veuillez entrer un nom pour les toilettes.");
      return;
    }

    if (price === undefined || price < 0) {
      alert("Veuillez entrer un prix valide.");
      return;
    }

    const newToilet = {
      title,
      location: {
        type: "Point",
        coordinates: [
          selectedCoordinates.latitude,
          selectedCoordinates.longitude,
        ],
      },
      isPublic,
      isFree,
      isHandicap: isHandicappedAccessible,
      isDry: isDry,
      babyCabin: hasBabyChangingTable,
      washbasin: false,
      automaticDoor: false,
      price: isFree ? 0 : price,
      isUsable: isUsable,
      moyenne: 0,
      incidents: {
        UP: true,
        MID: false,
        DOWN: false,
        ReportCount: 0,
        EndReportCount: 0,
        IDUsers: [],
        EndIDUsers: [],
      },
      IDUser: IDUser,
    };

    try {
      const response = await AxiosInstance.post("api/toilets", newToilet);
      handleModalClose();
    } catch (error) {
      console.error("Erreur lors de l'ajout des toilettes :", error);
      alert(
        "Une erreur s'est produite. Veuillez vérifier les données et réessayer.",
      );
    }
  };

  const [selectedCoordinates, setSelectedCoordinates] = useState<LatLng>({
    latitude: currentLocation.latitude,
    longitude: currentLocation.longitude,
  });

  return (
    <Modal
      animationType="slide"
      visible={creationModalVisible}
      onRequestClose={handleModalClose}
      presentationStyle="pageSheet"
      hardwareAccelerated={true}
    >
      <SafeAreaView style={modal.safeArea}>
        <View style={modal.container}>
          <View style={modal.header}>
            <Text style={modal.title}>Ajouter des toilettes</Text>
            <TouchableOpacity onPress={() => handleModalClose()}>
              <AntDesign name="closecircle" size={28} color="black" />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={modal.content}
            contentContainerStyle={{ paddingBottom: 20 }}
          >
            {currentLocation && (
              <MapView
                style={modal.miniMap}
                initialRegion={{
                  latitude: currentLocation.latitude,
                  longitude: currentLocation.longitude,
                  latitudeDelta: 0.000922,
                  longitudeDelta: 0.000421,
                }}
                provider={PROVIDER_GOOGLE}
                onPress={(event) => {
                  setSelectedCoordinates(event.nativeEvent.coordinate);
                }}
              >
                {selectedCoordinates && (
                  <Marker coordinate={selectedCoordinates} />
                )}
              </MapView>
            )}
            <View style={modal.input}>
              <InputComponent
                placeholder="Nom des toilettes"
                value={title}
                type="text"
                onChangeText={(text) => setTitle(text)}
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
                buttonActive={isHandicappedAccessible}
                onPress={() =>
                  setIsHandicappedAccessible(!isHandicappedAccessible)
                }
              />
              <ButtonSwitchComponent
                text="Table à langer"
                buttonActive={hasBabyChangingTable}
                onPress={() => setHasBabyChangingTable(!hasBabyChangingTable)}
              />
            </View>
            {!isFree && (
              <View style={modal.input}>
                <InputComponent
                  placeholder="Prix (€)"
                  value={price === 0 ? "" : price?.toString()}
                  type="number"
                  onChangeText={(text) => setPrice(Number(text))}
                />
              </View>
            )}
            <View style={{ flex: 1 }} />
            <View style={modal.containerButton}>
              <ButtonFunctionComponent
                text="Annuler"
                color="red"
                functionAction={() => handleModalClose()}
              />
              <ButtonFunctionComponent
                text="Confirmer"
                color="green"
                functionAction={() => handleConfirm()}
              />
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const modal = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderColor: "#E0E0E0",
  },
  title: {
    fontSize: 24,
    color: "black",
    fontWeight: "bold",
  },
  content: {
    flex: 1,
    padding: 10,
  },
  miniMap: {
    width: "100%",
    height: 300,
    backgroundColor: "#D7E3FF",
    marginBottom: 50,
  },
  input: {
    marginBottom: 30,
  },
  containerSwitch: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 20,
    marginBottom: 30,
  },
  containerButton: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

export default CreateToiletModal;
