import CreateToiletModal from "@/src/components/CreateToiletModal";
import Map from "@/src/components/Map";
import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import DetailsToiletModal from "../../components/DetailsToiletModal";
import { router, useLocalSearchParams } from "expo-router";

export default function TabOneScreen() {
  const [creationModalVisible, setCreationModalVisible] = useState(false);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [selectedToiletId, setSelectedToiletId] = useState<string | null>(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [destination, setDestination] = useState<{
    latitude: number;
    longitude: number;
  }>({ latitude: 50.6317874, longitude: 3.0535439 });
  const [shouldStartNavigation, setShouldStartNavigation] = useState(false);

  const params = useLocalSearchParams();

  useEffect(() => {
    if (params.showDetails === "true" && params.toiletId) {
      setSelectedToiletId(params.toiletId as string);
      setDetailsModalVisible(true);

      if (params.latitude && params.longitude) {
        const newDestination = {
          latitude: parseFloat(params.latitude as string),
          longitude: parseFloat(params.longitude as string),
        };
        setDestination(newDestination);
      }

      // Nettoyer les paramètres pour éviter la boucle
      router.replace("/(tabs)");
    }
  }, [params]);

  const handleSelectToilet = (id: string) => {
    setSelectedToiletId(id);
  };

  return (
    <View style={styles.container}>
      <Map
        creationModalVisible={creationModalVisible}
        setCreationModalVisible={setCreationModalVisible}
        detailsModalVisible={detailsModalVisible}
        setDetailsModalVisible={setDetailsModalVisible}
        onSelectToilet={handleSelectToilet}
        destination={destination}
        setDestination={setDestination}
        currentLocation={setCurrentLocation}
        shouldStartNavigation={shouldStartNavigation}
        setShouldStartNavigation={setShouldStartNavigation}
      />
      {creationModalVisible && (
        <CreateToiletModal
          creationModalVisible={creationModalVisible}
          setCreationModalVisible={setCreationModalVisible}
          currentLocation={currentLocation}
        />
      )}
      {detailsModalVisible && (
        <DetailsToiletModal
          detailsModalVisible={detailsModalVisible}
          setDetailsModalVisible={setDetailsModalVisible}
          toiletId={selectedToiletId || ""}
          setDestination={setDestination}
          shouldStartNavigation={shouldStartNavigation}
          setShouldStartNavigation={setShouldStartNavigation}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
