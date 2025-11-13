import NavigationDirections from "@/src/components/NavigationsDirections";
import { AxiosInstance } from "@/src/configs/axios_config";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { BlurView } from "expo-blur";
import * as Location from "expo-location";
import { LocationAccuracy } from "expo-location";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE, Region } from "react-native-maps";
import { useAuth } from "@/src/context/auth_context";
import { useLocalSearchParams } from "expo-router";

type MapProps = {
  creationModalVisible: boolean;
  setCreationModalVisible: (visible: boolean) => void;

  detailsModalVisible: boolean;
  setDetailsModalVisible: (visible: boolean) => void;

  onSelectToilet: (id: string) => void;

  destination: {
    latitude: number;
    longitude: number;
  };
  setDestination: (coords: { latitude: number; longitude: number }) => void;

  currentLocation: (location: LatLng) => void;
  shouldStartNavigation: boolean;
  setShouldStartNavigation: React.Dispatch<React.SetStateAction<boolean>>;
};

type LatLng = {
  latitude: number;
  longitude: number;
};

type ToiletMarker = {
  id: string;
  title: string;
  latitude: number;
  longitude: number;
  isUsable: boolean;
};

const Map = ({
  creationModalVisible,
  setCreationModalVisible,
  detailsModalVisible,
  setDetailsModalVisible,
  destination,
  setDestination,
  currentLocation,
  onSelectToilet,
  shouldStartNavigation,
  setShouldStartNavigation,
}: MapProps) => {
  const [location, setLocation] = useState<LatLng | null>(null);
  const [mapIsReady, setMapIsReady] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const mapRef = useRef<MapView>(null);
  const [navigationStarted, setNavigationStarted] = useState(false);
  const [routeCoords, setRouteCoords] = useState<
    { latitude: number; longitude: number }[]
  >([]);
  const [staticLocation, setStaticLocation] = useState<LatLng | null>(null);
  const GOOGLE_MAPS_API_KEY =
    process.env.EXPO_PUBLIC_GOOGLE_NAVIGATION_API_KEY || "";

  const [region, setRegion] = useState({
    latitude: 50.628,
    longitude: 3.08,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });
  const [toilets, setToilets] = useState<ToiletMarker[]>([]);
  const [selectedToiletId, setSelectedToiletId] = useState<string | null>(null);
  const params = useLocalSearchParams();
  const auth = useAuth();

  async function getToilets() {
    try {
      if (!location) return;

      const response = await AxiosInstance.get("api/toilets/nearby", {
        params: {
          lat: location.latitude,
          lng: location.longitude,
          radius: 1000, // 1 km
        },
      });

      const data: ToiletMarker[] = response.data.map((toilet: any) => ({
        id: toilet.ID,
        title: toilet.title,
        latitude: toilet.latitude,
        longitude: toilet.longitude,
        isUsable: toilet.isUsable,
      }));

      setToilets(data);
    } catch (error) {
      console.error("Error fetching toilets:", error);
    }
  }

  useEffect(() => {
    if (shouldStartNavigation) {
      toggleNavigation();
      setShouldStartNavigation(false);
    }
  }, [shouldStartNavigation]);

  useEffect(() => {
    let watcher: Location.LocationSubscription | null = null;

    async function getCurrentLocation(): Promise<void> {
      const { status, canAskAgain } =
        await Location.getForegroundPermissionsAsync();

      if (status !== "granted") {
        if (canAskAgain) {
          const { status: newStatus } =
            await Location.requestForegroundPermissionsAsync();
          if (newStatus !== "granted") {
            setErrorMsg("Localisation refusée.");
            return;
          }
        } else {
          Alert.alert(
            "Permission requise",
            "Vous devez activer la localisation dans les paramètres.",
            [
              {
                text: "Ouvrir les réglages",
                onPress: () => Linking.openSettings(),
              },
              { text: "Annuler", style: "cancel" },
            ],
          );
          setErrorMsg("Localisation désactivée.");
          return;
        }
      }

      // Position initiale
      const loc = await Location.getCurrentPositionAsync({});
      setLocation({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      watcher = await Location.watchPositionAsync(
        {
          accuracy: LocationAccuracy.Highest,
          timeInterval: 250,
          distanceInterval: 1,
        },
        (location_update) => {
          setLocation({
            latitude: location_update.coords.latitude,
            longitude: location_update.coords.longitude,
          });
          setMapIsReady(true);
        },
      );
    }

    getCurrentLocation();

    return () => {
      if (watcher) watcher.remove();
    };
  }, []);

  useEffect(() => {
    if (location) {
      currentLocation(location);
    }
  }, [location]);

  useEffect(() => {
    if (routeCoords.length > 0) {
      const lats = routeCoords.map((p) => p.latitude);
      const lngs = routeCoords.map((p) => p.longitude);

      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);
      const minLng = Math.min(...lngs);
      const maxLng = Math.max(...lngs);

      setRegion({
        latitude: (minLat + maxLat) / 2,
        longitude: (minLng + maxLng) / 2,
        latitudeDelta: Math.max(maxLat - minLat, 0.01) * 1.5,
        longitudeDelta: Math.max(maxLng - minLng, 0.01) * 1.5,
      });
    }
  }, [routeCoords]);

  useEffect(() => {
    if (location) {
      getToilets();
    }
  }, [location]);

  const toggleNavigation = async () => {
    if (!staticLocation) {
      const loc = await Location.getCurrentPositionAsync({});
      setStaticLocation({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
    }
    if (navigationStarted) setRouteCoords([]);
    setNavigationStarted((prev) => !prev);
  };

  if (errorMsg) {
    return (
      <View style={styles.container}>
        <Text>{errorMsg}</Text>
      </View>
    );
  }

  if (!mapIsReady || !location) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size={"large"} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        onMapReady={() => setMapIsReady(true)}
        showsUserLocation={true}
        showsMyLocationButton={false}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        }}
        onPress={() => {
          setSelectedToiletId(null);
        }}
      >
        {toilets.map((toilet) => (
          <Marker
            key={toilet.id}
            coordinate={{
              latitude: toilet.latitude,
              longitude: toilet.longitude,
            }}
            title={toilet.title}
            onPress={(event) => {
              event.stopPropagation();
              setSelectedToiletId(toilet.id);
              onSelectToilet(toilet.id);
            }}
            pinColor={toilet.isUsable ? "#007AFF" : "#FF0000"}
          />
        ))}

        {navigationStarted && location && (
          <NavigationDirections
            origin={staticLocation}
            destination={destination}
            apiKey={GOOGLE_MAPS_API_KEY}
            onRouteReady={(
              coords: React.SetStateAction<
                { latitude: number; longitude: number }[]
              >,
            ) => setRouteCoords(coords)}
          />
        )}
      </MapView>

      <View style={styles.buttonContainer}>
        <BlurView intensity={80} tint={"light"} style={styles.button}>
          <TouchableOpacity
            onPress={() => {
              if (location && mapRef.current) {
                const region: Region = {
                  latitude: location.latitude,
                  longitude: location.longitude,
                  latitudeDelta: 0.002,
                  longitudeDelta: 0.002,
                };
                mapRef.current.animateToRegion(region, 1700);
              }
            }}
          >
            <MaterialIcons name="my-location" size={42} color="black" />
          </TouchableOpacity>
        </BlurView>

        <BlurView intensity={80} tint={"light"} style={styles.button}>
          <TouchableOpacity onPress={() => toggleNavigation()}>
            <MaterialIcons
              name="directions"
              size={32}
              color={navigationStarted ? "#007AFF" : "black"}
            />
          </TouchableOpacity>
        </BlurView>

        {auth.isAuthenticated && (
          <BlurView intensity={80} tint={"light"} style={styles.button}>
            <TouchableOpacity
              onPress={() => {
                setCreationModalVisible(true);
                setSelectedToiletId(null);
              }}
            >
              <MaterialIcons name="add-location" size={32} color="black" />
            </TouchableOpacity>
          </BlurView>
        )}
      </View>

      {selectedToiletId && !detailsModalVisible && (
        <View style={styles.detailsButtonContainer}>
          <TouchableOpacity
            style={styles.detailsButton}
            onPress={() => setDetailsModalVisible(true)}
          >
            <Text style={styles.detailsButtonText}>Afficher les détails</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  map: {
    width: "100%",
    height: "100%",
  },
  buttonContainer: {
    position: "absolute",
    right: 10,
    bottom: 30,
    flexDirection: "column",
    alignItems: "center",
    gap: 12,
  },
  button: {
    padding: 10,
    justifyContent: "center",
    borderStyle: "solid",
    borderWidth: 1,
    borderColor: "#000",
    borderRadius: 100,
    overflow: "hidden",
  },
  detailsButtonContainer: {
    position: "absolute",
    bottom: 10,
    left: 20,
    right: 20,
    alignItems: "center",
    zIndex: 100,
  },

  detailsButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 14,
    borderRadius: 25,
    width: "65%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },

  detailsButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});

export default Map;
