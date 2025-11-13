// NavigationDirections.tsx
import React from "react";
import { Marker } from "react-native-maps";
import MapViewDirections from "react-native-maps-directions";

type Props = {
  origin: { latitude: number; longitude: number } | null;
  destination: { latitude: number; longitude: number };
  apiKey: string;
  onRouteReady: (coords: { latitude: number; longitude: number }[]) => void;
};

const NavigationDirections = ({
  origin,
  destination,
  apiKey,
  onRouteReady,
}: Props) => {
  return (
    <>
      <Marker coordinate={destination} title="Destination" />
      {origin && (
        <MapViewDirections
          origin={origin}
          destination={destination}
          apikey={apiKey}
          mode="WALKING"
          strokeWidth={4}
          strokeColor="blue"
          onReady={(result) => {
            onRouteReady(result.coordinates);
          }}
          onError={(err) => {
            console.error("Erreur MapViewDirections :", err);
          }}
        />
      )}
    </>
  );
};

export default NavigationDirections;
