import RankItem from "@/src/components/RankItem";
import { AxiosInstance } from "@/src/configs/axios_config";
import * as Location from "expo-location";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";

export default function RankPage() {
  const data = [
    { label: "500m", value: 500 },
    { label: "750m", value: 750 },
    { label: "1km", value: 1000 },
    { label: "2km", value: 2000 },
    { label: "5km", value: 5000 },
    { label: "∞ m", value: 9999999 },
  ];

  type LatLng = {
    latitude: number;
    longitude: number;
  };

  type Toilet = {
    toiletId: string;
    title: string;
    latitude: number;
    longitude: number;
    moyenne: number;
    distance: number;
    address: string;
  };

  type ToiletResponse = {
    ID: string;
    title: string;
    moyenne: string;
    longitude: number;
    latitude: number;
    distance: number;
  };

  const [value, setValue] = useState(data[0]);
  const [isFocus, setIsFocus] = useState(false);
  const [location, setLocation] = useState<LatLng | null>(null);
  const [toilets, setToilets] = useState<Toilet[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [selectedToiletId, setSelectedToiletId] = useState<string>("");

  async function getAddressFromCoordinates(
    latitude: number,
    longitude: number,
  ): Promise<string> {
    try {
      const address = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (address.length > 0) {
        const addr = address[0];
        const formatted = `${addr.name ?? ""} ${addr.street ?? ""}${
          addr.name || addr.street ? "," : ""
        } ${addr.postalCode ?? ""} ${addr.city ?? ""}`;
        return formatted.trim();
      }
      return "Adresse inconnue";
    } catch (error) {
      console.error("Erreur de géocodage :", error);
      return "Adresse non disponible";
    }
  }

  async function getToilets() {
    try {
      if (!location) return;

      const response = await AxiosInstance.get("api/toilets/nearby/rank", {
        params: {
          lat: location.latitude,
          lng: location.longitude,
          radius: value.value, // 1 km
        },
      });

      const toiletsWithAddresses = await Promise.all(
        response.data.map(async (toilet: ToiletResponse) => {
          const address = await getAddressFromCoordinates(
            toilet.latitude,
            toilet.longitude,
          );
          return {
            toiletId: toilet.ID,
            title: toilet.title,
            moyenne: parseFloat(toilet.moyenne),
            longitude: toilet.longitude,
            latitude: toilet.latitude,
            distance: Math.round(toilet.distance),
            address: address,
          };
        }),
      );

      setToilets(toiletsWithAddresses);
    } catch (error) {
      console.error("Error fetching toilets:", error);
    }
  }

  useEffect(() => {
    async function getCurrentLocation(): Promise<void> {
      const loc = await Location.getCurrentPositionAsync({});
      setLocation({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
    }

    getCurrentLocation();
  }, []);

  useEffect(() => {
    if (location) {
      getToilets();

      setIsLoading(false);
    }
  }, [location]);

  useEffect(() => {
    if (location) {
      getToilets();
    }
  }, [location, value]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>
          Classement des toillettes dans les
        </Text>
        <View style={styles.dropdownContainer}>
          <Dropdown
            style={[styles.dropdown, isFocus && { borderColor: "blue" }]}
            selectedTextStyle={styles.selectedTextStyle}
            containerStyle={styles.dropdownList}
            data={data}
            maxHeight={200}
            labelField="label"
            valueField="value"
            value={value}
            onFocus={() => setIsFocus(true)}
            onBlur={() => setIsFocus(false)}
            onChange={(item) => {
              setValue(item);
              setIsFocus(false);
            }}
          />
        </View>
      </View>

      {isLoading && (
        <ActivityIndicator
          size="large"
          color="#0000ff"
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
          }}
        />
      )}

      {!isLoading && toilets.length > 0 && (
        <ScrollView style={styles.detailContainer}>
          {toilets.map((toilet: Toilet, index) => (
            <RankItem
              index={index}
              name={toilet.title}
              address={toilet.address}
              moyenne={toilet.moyenne}
              distance={toilet.distance}
              latitude={toilet.latitude}
              longitude={toilet.longitude}
              toiletId={toilet.toiletId}
              key={index}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "stretch",
    justifyContent: "flex-start",
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#D5D5D5",
    padding: 20,
    justifyContent: "center",
  },
  headerText: {
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
    flexShrink: 1,
    marginRight: 5,
  },
  dropdownContainer: {
    width: 100,
    zIndex: 1000,
    flexShrink: 0,
  },
  dropdown: {
    paddingHorizontal: 8,
    backgroundColor: "transparent",
  },
  dropdownList: {
    backgroundColor: "white",
    borderWidth: 1,
    borderRadius: 8,
  },
  selectedTextStyle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "blue",
    textDecorationLine: "underline",
    textDecorationColor: "blue",
    textDecorationStyle: "solid",
    paddingRight: 7,
  },
  detailContainer: {
    flex: 1,
    backgroundColor: "#eee",
  },
});
