import ButtonFunctionComponent from "@/src/components/Buttons/ButtonFunctionComponent";
import ButtonSwitchComponent from "@/src/components/Buttons/ButtonSwitchComponent";
import InputComponent from "@/src/components/InputComponent";
import { AxiosInstance } from "@/src/configs/axios_config";
import { FontAwesome5 } from "@expo/vector-icons";
import * as Location from "expo-location";
import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import StarRating from "react-native-star-rating-widget";

export default function Mytoilets(): React.JSX.Element {
  type Toilet = {
    ID: string;
    title: string;
    location: [number, number];
    moyenne: number;
    isPublic: boolean;
    isFree: boolean;
    isHandicap: boolean;
    isDry: boolean;
    babyCabin: boolean;
    washbasin: boolean;
    automaticDoor: boolean;
    isUsable: boolean;
    price: number;
    incidents?: {
      UP: boolean;
      MID: boolean;
      DOWN: boolean;
      ReportCount: number;
      EndReportCount: number;
      IDUsers: string[];
    };
  };
  const [toilets, setToilets] = useState<Toilet[]>([]);
  const [IDUser, setIDUser] = useState("");
  const [editingToiletId, setEditingToiletId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [isFree, setIsFree] = useState(false);
  const [isHandicap, setIsHandicap] = useState(false);
  const [isDry, setIsDry] = useState(false);
  const [babyCabin, setBabyCabin] = useState(false);
  const [washBasin, setWashBasin] = useState(false);
  const [automaticDoor, setAutomaticDoor] = useState(false);
  const [isUsable, setIsUsable] = useState(false);
  const [price, setPrice] = useState<number>(0);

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

  useEffect(() => {
    const fetchToilets = async () => {
      if (!IDUser) return;

      try {
        const response = await AxiosInstance.get(
          `api/toilets/byuser/${IDUser}`,
        );
        if (response.data && response.data.length > 0) {
          setToilets(
            response.data.map((item: any) => ({
              ID: item.ID,
              title: item.title,
              location:
                item.location && Array.isArray(item.location.coordinates)
                  ? item.location.coordinates
                  : [0, 0],
              moyenne: item.moyenne,
              isPublic: item.isPublic,
              isFree: item.isFree,
              isHandicap: item.isHandicap,
              isDry: item.isDry,
              babyCabin: item.babyCabin,
              washbasin: item.washbasin,
              automaticDoor: item.automaticDoor,
              isUsable: item.isUsable,
              price: item.price,
            })),
          );
        }
      } catch (error) {
        console.error("Erreur lors de la récupération des toilettes :", error);
        Alert.alert(
          "Erreur",
          "Une erreur s'est produite lors de la récupération des toilettes.",
        );
      }
    };
    fetchToilets();
  }, [IDUser]);

  const [formattedAddresses, setFormattedAddresses] = useState<string[]>([]);

  useEffect(() => {
    async function fetchAddresses() {
      if (toilets.length === 0) {
        setFormattedAddresses([]);
        return;
      }

      const addressPromises = toilets.map(async (toilet, index) => {
        const location = toilet.location;

        if (
          Array.isArray(location) &&
          location.length === 2 &&
          typeof location[0] === "number" &&
          typeof location[1] === "number" &&
          !isNaN(location[0]) &&
          !isNaN(location[1])
        ) {
          const [latitude, longitude] = location;

          try {
            const address = await Location.reverseGeocodeAsync({
              latitude,
              longitude,
            });

            if (address.length > 0) {
              const addr = address[0];
              const formatted = `${addr.name ?? ""} ${addr.street ?? ""},\n${
                addr.postalCode ?? ""
              } ${addr.city ?? ""}`.trim();
              return formatted || "Adresse non trouvée";
            } else {
              console.warn(
                `Aucune adresse trouvée pour : [${latitude}, ${longitude}]`,
              );
              return "Adresse non trouvée";
            }
          } catch (err) {
            console.error(`Erreur de géocodage à l'index ${index} :`, err);
            return "Erreur lors du géocodage";
          }
        } else {
          console.warn(`Coordonnées invalides à l'index ${index} :`, location);
          return "Coordonnées invalides";
        }
      });

      const results = await Promise.all(addressPromises);
      setFormattedAddresses(results);
    }

    fetchAddresses();
  }, [toilets]);

  const roundToHalfStar = (value: number) => {
    return Math.round(value * 2) / 2;
  };

  const handleUpdateToiletData = async () => {
    if (!editingToiletId) return;

    const currentToilet = toilets.find((t) => t.ID === editingToiletId);
    if (!currentToilet) return;

    const payload = {
      title: title,
      isPublic: isPublic,
      isFree: isFree,
      isHandicap: isHandicap,
      isDry: isDry,
      babyCabin: babyCabin,
      washBasin: washBasin,
      automaticDoor: automaticDoor,
      price: price,
      isUsable: isUsable,
    };

    try {
      const response = await AxiosInstance.patch(
        `api/toilets/${editingToiletId}`,
        payload,
      );
      setEditingToiletId(null);
    } catch (error) {
      console.error("Erreur lors de la mise a jour des toilettes :", error);
      Alert.alert(
        "Erreur",
        "Une Erreur c'est produide lors de la mise a jour des toilettes.",
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={80}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.container}>
          <View>
            {toilets && (
              <View style={styles.toiletSection}>
                {toilets.length > 0 ? (
                  toilets.map((toilet, index) => (
                    <View key={index} style={styles.toiletBox}>
                      {editingToiletId !== toilet.ID ? (
                        <View>
                          <View style={styles.headerToiletBox}>
                            <View>
                              <Text style={styles.toiletTitle}>
                                {toilet.title}
                              </Text>
                              <Text style={styles.address}>
                                {formattedAddresses[index] ??
                                  "Chargement de l'adresse..."}
                              </Text>
                              {toilet.moyenne > 0 ? (
                                <View style={styles.ratingLine}>
                                  <StarRating
                                    rating={roundToHalfStar(toilet.moyenne)}
                                    onChange={() => {}}
                                    starSize={16}
                                    enableHalfStar={true}
                                    starStyle={{ marginHorizontal: 1 }}
                                  />
                                  <Text style={styles.ratingText}>
                                    ({toilet.moyenne.toFixed(1)})
                                  </Text>
                                </View>
                              ) : (
                                <Text style={styles.noRatingText}>
                                  Pas encore de note
                                </Text>
                              )}
                            </View>

                            <View>
                              <TouchableOpacity
                                onPress={() => {
                                  setEditingToiletId(toilet.ID);
                                  setTitle(toilet.title);
                                  setIsPublic(toilet.isPublic);
                                  setIsFree(toilet.isFree);
                                  setIsHandicap(toilet.isHandicap);
                                  setIsDry(toilet.isDry);
                                  setBabyCabin(toilet.babyCabin);
                                  setWashBasin(toilet.washbasin);
                                  setAutomaticDoor(toilet.automaticDoor);
                                  setIsUsable(toilet.isUsable);
                                  setPrice(toilet.price);
                                }}
                              >
                                <FontAwesome5
                                  name="edit"
                                  size={24}
                                  color="#152F97"
                                />
                              </TouchableOpacity>
                            </View>
                          </View>
                          <Text style={styles.toiletLabelBold}>
                            Note :{" "}
                            <Text style={styles.toiletLabel}>
                              {toilet.moyenne}
                            </Text>
                          </Text>
                          <Text style={styles.toiletLabelBold}>
                            Public :{" "}
                            <Text style={styles.toiletLabel}>
                              {toilet.isPublic ? "Oui" : "Non"}
                            </Text>
                          </Text>
                          <Text style={styles.toiletLabelBold}>
                            Gratuit :{" "}
                            <Text style={styles.toiletLabel}>
                              {toilet.isFree ? "Oui" : "Non"}
                            </Text>
                          </Text>
                          <Text style={styles.toiletLabelBold}>
                            Handicap :{" "}
                            <Text style={styles.toiletLabel}>
                              {toilet.isHandicap ? "Oui" : "Non"}
                            </Text>
                          </Text>
                          <Text style={styles.toiletLabelBold}>
                            Sèche :{" "}
                            <Text style={styles.toiletLabel}>
                              {toilet.isDry ? "Oui" : "Non"}
                            </Text>
                          </Text>
                          <Text style={styles.toiletLabelBold}>
                            Cabine bébé :{" "}
                            <Text style={styles.toiletLabel}>
                              {toilet.babyCabin ? "Oui" : "Non"}
                            </Text>
                          </Text>
                          <Text style={styles.toiletLabelBold}>
                            Lavabo :{" "}
                            <Text style={styles.toiletLabel}>
                              {toilet.washbasin ? "Oui" : "Non"}
                            </Text>
                          </Text>
                          <Text style={styles.toiletLabelBold}>
                            Porte automatique :{" "}
                            <Text style={styles.toiletLabel}>
                              {toilet.automaticDoor ? "Oui" : "Non"}
                            </Text>
                          </Text>
                          <Text style={styles.toiletLabelBold}>
                            Utilisable :{" "}
                            <Text style={styles.toiletLabel}>
                              {toilet.isUsable ? "Oui" : "Non"}
                            </Text>
                          </Text>
                          <Text style={styles.toiletLabelBold}>
                            Prix :{" "}
                            <Text style={styles.toiletLabel}>
                              {toilet.price} €
                            </Text>
                          </Text>
                        </View>
                      ) : (
                        <View>
                          <View style={styles.inputContainer}>
                            <View>
                              <Text>Nom :</Text>
                              <InputComponent
                                placeholder="Nom d'utilisateur"
                                value={title}
                                onChangeText={setTitle}
                              />
                            </View>

                            {!isFree && (
                              <View>
                                <Text>Prix :</Text>
                                <InputComponent
                                  placeholder="Prix (€)"
                                  value={price === 0 ? "" : price?.toString()}
                                  type="number"
                                  onChangeText={(newPrice) =>
                                    setPrice(Number(newPrice))
                                  }
                                />
                              </View>
                            )}
                          </View>
                          <View style={styles.swtchContainer}>
                            <ButtonSwitchComponent
                              text="Publique"
                              buttonActive={toilet.isPublic}
                              onPress={() => setIsPublic(!isPublic)}
                            />
                            <ButtonSwitchComponent
                              text="Gratuite"
                              buttonActive={toilet.isFree}
                              onPress={() => setIsFree(!isFree)}
                            />
                            <ButtonSwitchComponent
                              text="Handicapé"
                              buttonActive={toilet.isHandicap}
                              onPress={() => setIsHandicap(!isHandicap)}
                            />
                            <ButtonSwitchComponent
                              text="Accès à l'eau"
                              buttonActive={toilet.isDry}
                              onPress={() => setIsDry(!isDry)}
                            />

                            <ButtonSwitchComponent
                              text="Table à langer"
                              buttonActive={toilet.babyCabin}
                              onPress={() => setBabyCabin(!babyCabin)}
                            />

                            <ButtonSwitchComponent
                              text="Lavabo"
                              buttonActive={toilet.washbasin}
                              onPress={() => setWashBasin(!washBasin)}
                            />

                            <ButtonSwitchComponent
                              text="Porte automatique"
                              buttonActive={toilet.automaticDoor}
                              onPress={() => setAutomaticDoor(!automaticDoor)}
                            />

                            <ButtonSwitchComponent
                              text="Utilisable"
                              buttonActive={toilet.isUsable}
                              onPress={() => setIsUsable(!isUsable)}
                            />
                          </View>

                          <View style={styles.buttonContainer}>
                            <ButtonFunctionComponent
                              text="Annuler"
                              color="red"
                              textColor="white"
                              functionAction={() => setEditingToiletId(null)}
                            />
                            <ButtonFunctionComponent
                              text="Sauvegarder"
                              color="green"
                              textColor="white"
                              functionAction={handleUpdateToiletData}
                            />
                          </View>
                        </View>
                      )}
                    </View>
                  ))
                ) : (
                  <Text>Vous n'avez pas encore enregistré de toilettes.</Text>
                )}
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  toiletSection: {
    display: "flex",
    flexDirection: "column",
    marginTop: 0,
    marginBottom: 30,
    gap: 10,
  },

  toiletBox: {
    backgroundColor: "#f2f2f2",
    padding: 15,
    marginVertical: 10,
  },

  headerToiletBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  ratingLine: {
    flexDirection: "row",
    alignItems: "center",
  },

  ratingText: {
    fontSize: 14,
    fontWeight: "bold",
    marginLeft: 8,
    color: "#333",
  },

  noRatingText: {
    color: "red",
    fontSize: 14,
  },

  toiletTitle: {
    fontWeight: "bold",
    fontSize: 18,
    color: "#333",
  },

  address: {
    fontSize: 16,
    color: "gray",
  },

  toiletLabelBold: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#333",
    marginBottom: 7,
  },

  toiletLabel: {
    fontSize: 14,
    color: "#666",
  },

  // edition style

  inputContainer: {
    gap: 10,
    marginVertical: 5,
  },

  swtchContainer: {
    marginVertical: 5,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-around",
    gap: 12,
  },

  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 20,
    marginTop: 20,
  },
});
